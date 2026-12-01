"""The disk-space rule across all cameras: keep room free, or stop capturing.

One guard per Home Assistant, not per camera: the disk is shared, and so
is the decision of which footage gives way. Its settings are stored once
for the integration (``.storage/webcam_timelapse.disk_guard``) and edited
from the *Disk space (all cameras)* section of any camera's options; the
values are the same whichever camera they are opened from.

While both limits are 0 (the default) the rule is off and nothing is
measured. Otherwise, every ``CHECK_INTERVAL`` and right after the settings
change, the guard measures every loaded camera's archive and the disk under
it, asks ``disk_policy.plan_low_disk`` what has to go, and then either
deletes those days (``delete_oldest``) or holds every capture until there
is room again (``stop_capture``). Either way a
Repairs issue says so, because footage that disappears or stops arriving
without a word looks like a bug.
"""

from __future__ import annotations

import logging
import shutil
from collections.abc import Callable
from datetime import datetime, timedelta
from pathlib import Path
from typing import TYPE_CHECKING, Any

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from . import frame_store
from .const import (
    CONF_LOW_DISK_ACTION,
    CONF_MIN_FREE_PERCENT,
    CONF_TOTAL_CAP_GB,
    DEFAULT_LOW_DISK_ACTION,
    DEFAULT_MIN_FREE_PERCENT,
    DEFAULT_TOTAL_CAP_GB,
    DOMAIN,
    LOW_DISK_ACTIONS,
    LOW_DISK_STOP,
)
from .disk_policy import DiskPlan, gb_to_bytes, plan_low_disk

if TYPE_CHECKING:
    from .coordinator import WebcamTimelapseCoordinator

_LOGGER = logging.getLogger(__name__)

CHECK_INTERVAL = timedelta(minutes=15)
STORAGE_KEY = f"{DOMAIN}.disk_guard"
STORAGE_VERSION = 1
ISSUE_STOPPED = "low_disk_stopped"
ISSUE_PRUNED = "low_disk_pruned"

DEFAULTS: dict[str, Any] = {
    CONF_MIN_FREE_PERCENT: DEFAULT_MIN_FREE_PERCENT,
    CONF_TOTAL_CAP_GB: DEFAULT_TOTAL_CAP_GB,
    CONF_LOW_DISK_ACTION: DEFAULT_LOW_DISK_ACTION,
}


def disk_usage(path: Path) -> tuple[int, int]:
    """``(free, total)`` bytes of the filesystem holding ``path``.

    A module-level function so the tests can hand in a made-up disk.
    """
    usage = shutil.disk_usage(path)
    return usage.free, usage.total


def _archive(frames_dir: Path) -> list[tuple[int, int]]:
    """``(slot, size)`` for every frame of one archive, oldest first."""
    return frame_store.frame_sizes(frames_dir, frame_store.scan_slots(frames_dir))


def _filesystem(path: Path) -> int:
    """An id for the filesystem ``path`` is on, to group archives by disk."""
    try:
        return path.stat().st_dev
    except OSError:
        return -1


def get_guard(hass: HomeAssistant) -> DiskGuard | None:
    """The guard, once the integration has set it up."""
    guard: DiskGuard | None = hass.data.get(DOMAIN, {}).get("disk_guard")
    return guard


class DiskGuard:
    """Measures, decides, and deletes or holds captures."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialise with the defaults until the stored settings load."""
        self.hass = hass
        self._store: Store[dict[str, Any]] = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self.settings: dict[str, Any] = dict(DEFAULTS)
        #: True while ``stop_capture`` holds every camera's captures.
        self.capture_blocked = False
        self.last_plan: DiskPlan | None = None
        self._unsub: Callable[[], None] | None = None
        self._entries: set[str] = set()

    async def async_setup(self) -> None:
        """Load the stored settings."""
        stored = await self._store.async_load()
        if stored:
            self.settings = self._clean({**DEFAULTS, **stored})

    @callback
    def async_attach(self, entry_id: str) -> Callable[[], None]:
        """Run the periodic check while at least one camera is loaded.

        Returns the detach callback for the entry's unload, so the timer
        stops with the last camera rather than outliving every archive.
        """
        self._entries.add(entry_id)
        if self._unsub is None:
            self._unsub = async_track_time_interval(
                self.hass, self._async_tick, CHECK_INTERVAL
            )

        @callback
        def _detach() -> None:
            self._entries.discard(entry_id)
            if not self._entries and self._unsub is not None:
                self._unsub()
                self._unsub = None

        return _detach

    @staticmethod
    def _clean(settings: dict[str, Any]) -> dict[str, Any]:
        action = settings.get(CONF_LOW_DISK_ACTION)
        return {
            CONF_MIN_FREE_PERCENT: max(
                0.0, min(90.0, float(settings[CONF_MIN_FREE_PERCENT]))
            ),
            CONF_TOTAL_CAP_GB: max(0.0, float(settings[CONF_TOTAL_CAP_GB])),
            CONF_LOW_DISK_ACTION: action
            if action in LOW_DISK_ACTIONS
            else DEFAULT_LOW_DISK_ACTION,
        }

    async def async_update_settings(self, settings: dict[str, Any]) -> None:
        """Store new settings and apply them straight away."""
        self.settings = self._clean({**self.settings, **settings})
        await self._store.async_save(self.settings)
        await self.async_check()

    async def _async_tick(self, _now: datetime) -> None:
        await self.async_check()

    def _cameras(self) -> list[WebcamTimelapseCoordinator]:
        return [
            entry.runtime_data
            for entry in self.hass.config_entries.async_entries(DOMAIN)
            if entry.state is ConfigEntryState.LOADED
        ]

    async def async_check(self) -> DiskPlan | None:
        """Run the rule once.

        Returns the plan of the first disk over a limit (an empty plan if
        none is), or None when the rule is off or no camera is loaded.
        """
        cameras = self._cameras()
        if not cameras:
            return None
        settings = self.settings
        if settings[CONF_MIN_FREE_PERCENT] <= 0 and settings[CONF_TOTAL_CAP_GB] <= 0:
            # The rule is off (the default): no archive is measured, and a
            # hold left from before it was turned off is lifted.
            self.last_plan = None
            if self.capture_blocked:
                self._set_blocked(False)
                for camera in cameras:
                    camera.async_update_listeners()
            return None
        keep_from = int(dt_util.start_of_local_day().timestamp())
        tz = dt_util.get_default_time_zone()

        def day_of(slot: int) -> str:
            return datetime.fromtimestamp(slot, tz).date().isoformat()

        def _work() -> tuple[DiskPlan, dict[str, list[int]], DiskPlan]:
            # Archives grouped by the disk they are on: the free share is a
            # property of a disk, and a camera stored on a USB drive must
            # not lose frames because the system disk is full. That holds
            # for deleting only: stop_capture holds every camera, whichever
            # disk is full, because capture_blocked is one flag.
            groups: dict[int, dict[str, Any]] = {}
            for camera in cameras:
                group = groups.setdefault(
                    _filesystem(camera.frames_dir),
                    {"path": camera.frames_dir, "archives": {}},
                )
                group["archives"][camera.config_entry.entry_id] = _archive(
                    camera.frames_dir
                )
            worst = DiskPlan()
            deleted: dict[str, list[int]] = {}
            # What went, summed over every disk that lost frames.
            pruned = DiskPlan()
            for group in groups.values():
                free, total = disk_usage(group["path"])
                plan = plan_low_disk(
                    group["archives"],
                    free=free,
                    total=total,
                    min_free_percent=settings[CONF_MIN_FREE_PERCENT],
                    cap_bytes=gb_to_bytes(settings[CONF_TOTAL_CAP_GB]),
                    keep_from=keep_from,
                    day_of=day_of,
                )
                if plan.needed and not worst.needed:
                    worst = plan
                if plan.needed and settings[CONF_LOW_DISK_ACTION] != LOW_DISK_STOP:
                    for entry_id, slots in plan.deletions.items():
                        camera = next(
                            c for c in cameras if c.config_entry.entry_id == entry_id
                        )
                        gone = frame_store.prune(
                            camera.frames_dir, slots, max(slots) + 1
                        )
                        deleted.setdefault(entry_id, []).extend(gone)
                    pruned.days = sorted({*pruned.days, *plan.days})
                    pruned.freed += plan.freed
            return worst, deleted, pruned

        plan, deleted, pruned = await self.hass.async_add_executor_job(_work)
        self.last_plan = plan

        stop = settings[CONF_LOW_DISK_ACTION] == LOW_DISK_STOP
        self._set_blocked(plan.needed and stop)
        if deleted:
            self._report_pruned(pruned)
            for camera in cameras:
                if camera.config_entry.entry_id in deleted:
                    await camera.async_request_refresh()
        if not plan.needed:
            # Room again: the camera sensors' "capture stopped" flips back.
            for camera in cameras:
                camera.async_update_listeners()
        return plan

    def _set_blocked(self, blocked: bool) -> None:
        if blocked == self.capture_blocked:
            return
        self.capture_blocked = blocked
        if blocked:
            _LOGGER.warning(
                "Low disk space: captures are held until there is room again"
            )
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                ISSUE_STOPPED,
                is_fixable=False,
                severity=ir.IssueSeverity.ERROR,
                translation_key=ISSUE_STOPPED,
            )
        else:
            _LOGGER.info("Disk space is back: captures resume")
            ir.async_delete_issue(self.hass, DOMAIN, ISSUE_STOPPED)

    def _report_pruned(self, plan: DiskPlan) -> None:
        days = ", ".join(plan.days)
        _LOGGER.warning(
            "Low disk space: deleted the frames of %s (%d MB)",
            days,
            plan.freed // 1_000_000,
        )
        # Fixable only in the sense of "acknowledge": the repair flow just
        # closes it. A plain warning would stay up for good after the
        # rule has done its job.
        ir.async_create_issue(
            self.hass,
            DOMAIN,
            ISSUE_PRUNED,
            is_fixable=True,
            is_persistent=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key=ISSUE_PRUNED,
            translation_placeholders={
                "days": days,
                "freed_mb": str(plan.freed // 1_000_000),
            },
        )
