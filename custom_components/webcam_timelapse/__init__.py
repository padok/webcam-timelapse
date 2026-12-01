"""Webcam Timelapse integration."""

from __future__ import annotations

import logging
import shutil
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

from homeassistant.const import EVENT_HOMEASSISTANT_STARTED, Platform
from homeassistant.core import CoreState, Event, HomeAssistant
from homeassistant.exceptions import ConfigEntryError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import issue_registry as ir

from .card_registration import JSModuleRegistration
from .const import CONNECTION_KEYS, DOMAIN, INTEGRATION_VERSION, STORAGE_SUBDIR
from .coordinator import (
    WebcamTimelapseConfigEntry,
    WebcamTimelapseCoordinator,
    entry_frames_dir,
)
from .disk_guard import DiskGuard, get_guard
from .export import async_forget_exporter
from .frame_store import same_folder
from .services import async_setup_services
from .views import async_register_frame_view
from .websocket import async_register_websocket_commands

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

_LOGGER = logging.getLogger(__name__)

PLATFORMS: list[Platform] = [
    Platform.BINARY_SENSOR,
    Platform.CAMERA,
    Platform.SENSOR,
]


def frames_root(hass: HomeAssistant) -> Path:
    """Parent directory holding every entry's frame archive."""
    return Path(hass.config.path(STORAGE_SUBDIR))


async def async_setup(hass: HomeAssistant, config: dict[str, Any]) -> bool:
    """Set up the Webcam Timelapse component."""
    hass.data.setdefault(DOMAIN, {})

    # The disk-space rule is one for all cameras; see disk_guard.py.
    guard = DiskGuard(hass)
    await guard.async_setup()
    hass.data[DOMAIN]["disk_guard"] = guard

    async_register_websocket_commands(hass)
    async_setup_services(hass)

    # The frame view and the card mount are process-wide and registered
    # exactly once. Registering the card per entry would re-push a `?v=`
    # resource to every open browser session on each reload, which users
    # experience as an infinite reload loop.
    async_register_frame_view(hass)

    registration = JSModuleRegistration(hass)

    async def _register_card(_event: Event | None = None) -> None:
        await registration.async_register()

    if hass.state == CoreState.running:
        await _register_card()
    else:
        hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STARTED, _register_card)

    return True


async def async_migrate_entry(
    hass: HomeAssistant, entry: WebcamTimelapseConfigEntry
) -> bool:
    """Bring an entry's stored shape up to the current minor version.

    1.1 → 1.2: the options flow used to write the whole validated record,
    connection keys included, into `entry.options`. Readers merge options
    over data, so the copy outranked every later reauth or reconfigure —
    a rotated password was accepted and then ignored. Dropping those keys
    from options is enough: `entry.data` has always held the current
    values. Nothing else changed, so an older release can still read the
    entry (that is what a minor bump promises).
    """
    if entry.version > 1:
        # A newer major version: refuse rather than guess at its shape.
        return False
    if entry.minor_version < 2:
        options = {
            key: value
            for key, value in entry.options.items()
            if key not in CONNECTION_KEYS
        }
        hass.config_entries.async_update_entry(entry, options=options, minor_version=2)
    return True


async def async_setup_entry(
    hass: HomeAssistant, entry: WebcamTimelapseConfigEntry
) -> bool:
    """Set up Webcam Timelapse from a config entry."""
    # Two cameras in one folder overwrite each other's frames and prune each
    # other's archive. The forms refuse that; for entries saved before they
    # did, the older entry (ULIDs sort by creation) keeps the folder and the
    # newer one doesn't start.
    mine = entry_frames_dir(hass, entry.entry_id, {**entry.data, **entry.options})
    for other in hass.config_entries.async_entries(DOMAIN):
        if other.entry_id >= entry.entry_id:
            continue
        theirs = entry_frames_dir(hass, other.entry_id, {**other.data, **other.options})
        if await hass.async_add_executor_job(same_folder, mine, theirs):
            raise ConfigEntryError(
                translation_domain=DOMAIN,
                translation_key="frames_path_shared",
                translation_placeholders={"path": str(mine), "other": other.title},
            )

    coordinator = WebcamTimelapseCoordinator(hass, entry)
    # Invokes coordinator._async_setup() (mkdir + arm the capture grid)
    # before the first fetch, and raises ConfigEntryNotReady on failure.
    await coordinator.async_config_entry_first_refresh()

    # Registered only after first_refresh succeeded, so teardown never
    # runs against a half-initialised coordinator.
    entry.async_on_unload(coordinator.async_teardown)

    entry.runtime_data = coordinator
    if (guard := get_guard(hass)) is not None:
        entry.async_on_unload(guard.async_attach(entry.entry_id))

    # Register the device explicitly so the Devices panel shows the camera
    # before any entity has reported state.
    parsed = urlparse(coordinator.image_url)
    dr.async_get(hass).async_get_or_create(
        config_entry_id=entry.entry_id,
        identifiers={(DOMAIN, entry.entry_id)},
        name=entry.title,
        manufacturer="Webcam Timelapse",
        model="Still-image camera",
        sw_version=INTEGRATION_VERSION,
        configuration_url=f"{parsed.scheme}://{parsed.netloc}"
        if parsed.netloc
        else None,
    )

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    # Single reload owner: this listener reloads on ANY update — options
    # changes AND the data writes from reconfigure/reauth. The config flow
    # therefore uses async_update_and_abort (not the *_reload_* variant)
    # plus _abort_if_unique_id_configured(reload_on_update=False), because
    # pairing this listener with a reloading config-flow method is
    # deprecated in HA 2026.6 and a hard error in 2026.12.
    entry.async_on_unload(entry.add_update_listener(_async_reload_entry))
    return True


async def _async_reload_entry(
    hass: HomeAssistant, entry: WebcamTimelapseConfigEntry
) -> None:
    """Reload the entry on any update. The SOLE reload owner."""
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(
    hass: HomeAssistant, entry: WebcamTimelapseConfigEntry
) -> bool:
    """Unload a config entry."""
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)


async def async_remove_entry(
    hass: HomeAssistant, entry: WebcamTimelapseConfigEntry
) -> None:
    """Delete this entry's frames, and the card resource on the last entry.

    Exported videos are left where they are. They sit in the media folder
    precisely because they are meant to outlast the archive they were cut
    from, and removing a camera is not a request to delete them.

    The entry's own Repairs issue goes every time, before the last-entry
    guard: nothing else clears it once the coordinator is gone, and it would
    keep warning about a camera nobody records any more.
    """
    ir.async_delete_issue(hass, DOMAIN, f"camera_offline_{entry.entry_id}")
    ir.async_delete_issue(hass, DOMAIN, f"frames_public_{entry.entry_id}")
    async_forget_exporter(hass, entry.entry_id)
    entry_frames = frames_root(hass) / entry.entry_id
    await hass.async_add_executor_job(
        lambda: shutil.rmtree(entry_frames, ignore_errors=True)
    )

    remaining = [
        other
        for other in hass.config_entries.async_entries(DOMAIN)
        if other.entry_id != entry.entry_id
    ]
    if remaining:
        # The Lovelace resource is registered once for the integration, so
        # a surviving sibling entry still needs the card. Note this hook is
        # async_remove_entry, not async_unload_entry — the latter would
        # tear the resource down on every reload.
        return

    await JSModuleRegistration(hass).async_unregister()
