"""Config flow for Webcam Timelapse."""

from __future__ import annotations

import hashlib
import logging
from collections.abc import Mapping
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

import aiohttp
import voluptuous as vol
from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.const import (
    CONF_NAME,
    CONF_PASSWORD,
    CONF_URL,
    CONF_USERNAME,
    CONF_VERIFY_SSL,
)
from homeassistant.core import HomeAssistant, callback, split_entity_id
from homeassistant.data_entry_flow import section
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import (
    BooleanSelector,
    EntitySelector,
    EntitySelectorConfig,
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
    TextSelectorConfig,
    TextSelectorType,
    TimeSelector,
)

from .capture import request_headers
from .const import (
    ALLOWED_CAPTURE_INTERVALS,
    ALLOWED_MAX_WIDTHS,
    CAPTURE_LIGHT_DOMAINS,
    CONF_ACTIVE_END,
    CONF_ACTIVE_HOURS,
    CONF_ACTIVE_START,
    CONF_ACTIVE_SUN,
    CONF_CAPTURE_INTERVAL,
    CONF_CAPTURE_LIGHTS,
    CONF_FRAMES_PATH,
    CONF_LIGHT_SETTLE,
    CONF_LIGHTS_MODE,
    CONF_LIGHTS_WINDOW_END,
    CONF_LIGHTS_WINDOW_START,
    CONF_LIVE_REFRESH,
    CONF_LOW_DISK_ACTION,
    CONF_MAX_SIZE_GB,
    CONF_MAX_WIDTH,
    CONF_MIN_FREE_PERCENT,
    CONF_QUALITY,
    CONF_RETENTION_DAYS,
    CONF_TOTAL_CAP_GB,
    CONNECTION_KEYS,
    DEFAULT_ACTIVE_END,
    DEFAULT_ACTIVE_START,
    DEFAULT_CAPTURE_INTERVAL,
    DEFAULT_LIGHT_SETTLE,
    DEFAULT_LIGHTS_WINDOW_END,
    DEFAULT_LIGHTS_WINDOW_START,
    DEFAULT_LIVE_REFRESH,
    DEFAULT_MAX_SIZE_GB,
    DEFAULT_MAX_WIDTH,
    DEFAULT_NAME,
    DEFAULT_QUALITY,
    DEFAULT_RETENTION_DAYS,
    DOMAIN,
    FETCH_TIMEOUT_SECONDS,
    GUARD_KEYS,
    LIGHTS_MODE_WINDOW,
    LIGHTS_MODES,
    LOW_DISK_ACTIONS,
    MAX_LIGHT_SETTLE,
    MAX_LIVE_REFRESH,
    MAX_QUALITY,
    MAX_RETENTION_DAYS,
    MAX_SIZE_GB,
    MIN_LIGHT_SETTLE,
    MIN_LIVE_REFRESH,
    MIN_QUALITY,
    MIN_RETENTION_DAYS,
    USER_AGENT,
)
from .coordinator import entry_frames_dir
from .disk_guard import get_guard
from .frame_store import in_public_www, same_folder
from .lights import lights_mode, lights_window
from .schedule import active_hours

_LOGGER = logging.getLogger(__name__)

# Expert options live in a collapsed section rather than behind
# `show_advanced_options` — that toggle is deprecated as of HA 2026.6.
_ADVANCED = "advanced"
_LIGHTING = "lighting"
_SCHEDULE = "schedule"
_DISK = "disk_space"
_SECTIONS = (_ADVANCED, _SCHEDULE, _LIGHTING, _DISK)

_ADVANCED_KEYS = (
    CONF_MAX_WIDTH,
    CONF_QUALITY,
    CONF_LIVE_REFRESH,
    CONF_FRAMES_PATH,
    CONF_VERIFY_SSL,
    CONF_USERNAME,
    CONF_PASSWORD,
)


async def async_probe_url(
    hass: HomeAssistant,
    url: str,
    *,
    username: str | None = None,
    password: str | None = None,
    verify_ssl: bool = True,
) -> str | None:
    """Try the URL once. Returns an error key, or None on success.

    Satisfies the `test-before-configure` rule, and catches the two
    mistakes users actually make: a typo'd host, and a URL that returns a
    login page or an HTML error with a 200.
    """
    session = async_get_clientsession(hass)
    headers = request_headers(USER_AGENT)
    if username:
        headers["Authorization"] = aiohttp.encode_basic_auth(username, password or "")
    timeout = aiohttp.ClientTimeout(total=FETCH_TIMEOUT_SECONDS)

    try:
        response = await session.get(
            url, headers=headers, timeout=timeout, ssl=verify_ssl
        )
        async with response:
            if response.status in (401, 403):
                return "invalid_auth"
            response.raise_for_status()
            content_type = (
                response.headers.get("Content-Type", "").split(";")[0].strip()
            )
            if content_type and not content_type.startswith("image/"):
                return "not_an_image"
    except TimeoutError:
        return "timeout"
    except (aiohttp.ClientError, OSError):
        return "cannot_connect"

    return None


def validate_url(raw: str) -> str | None:
    """Return an error key if the URL is unusable, else None."""
    parsed = urlparse(raw.strip())
    if parsed.scheme not in ("http", "https"):
        # Anything else (file://, ftp://) would either fail later in an
        # obscure way or, worse, read from the HA host's filesystem.
        return "invalid_scheme"
    if not parsed.netloc:
        return "invalid_url"
    return None


def compute_unique_id(url: str) -> str:
    """Stable unique_id. NEVER CHANGE after v0.1.0 — installs are keyed by it.

    Keyed on the image URL rather than the name (renameable) or the
    entry_id (not stable across a remove/re-add), so configuring the same
    camera twice aborts instead of silently interleaving two archives.

    SHA-256, not Python's ``hash()``: per PEP 456 str hashes are
    randomised per process, so a built-in hash would change on every HA
    restart and never match.
    """
    return hashlib.sha256(url.encode("utf-8")).hexdigest()[:16]


def flatten(user_input: dict[str, Any]) -> dict[str, Any]:
    """Merge the collapsed sections back up to the top level."""
    flat = dict(user_input)
    for name in _SECTIONS:
        flat.update(flat.pop(name, {}) or {})
    return flat


def submitted(user_input: dict[str, Any]) -> dict[str, Any]:
    """Flatten a submitted form, making an emptied light picker explicit.

    The frontend drops an optional field from the payload once the user
    clears it. The options flow layers the submission over the stored
    values, so a missing key would read as "unchanged" and the last light
    could never be removed. Absent therefore has to mean empty here.
    """
    flat = flatten(user_input)
    flat.setdefault(CONF_CAPTURE_LIGHTS, [])
    return flat


def _build_schema(
    defaults: dict[str, Any],
    *,
    include_connection: bool = True,
    guard: dict[str, Any] | None = None,
) -> vol.Schema:
    """Build the shared config / reconfigure / options schema.

    `include_connection=False` is the options form: it leaves out the URL,
    SSL switch and credentials, which belong to reconfigure and reauth.
    `guard` is the disk-space rule's current settings; when given (the
    options form only), the shared *Disk space* section is added with them
    as defaults.
    """
    fields: dict[Any, Any] = {
        vol.Required(CONF_NAME, default=defaults.get(CONF_NAME, DEFAULT_NAME)): (
            TextSelector()
        )
    }

    if include_connection:
        fields[vol.Required(CONF_URL, default=defaults.get(CONF_URL, ""))] = (
            TextSelector(TextSelectorConfig(type=TextSelectorType.URL))
        )

    fields[
        vol.Required(
            CONF_CAPTURE_INTERVAL,
            default=str(defaults.get(CONF_CAPTURE_INTERVAL, DEFAULT_CAPTURE_INTERVAL)),
        )
    ] = SelectSelector(
        # A select, not a free number. Every option divides 60 exactly,
        # which is what keeps captures on a clean wall-clock grid — the
        # invariant the on-disk slot naming and the card's index both rest
        # on. Making it structural beats a validator someone can relax.
        SelectSelectorConfig(
            options=[str(minutes) for minutes in ALLOWED_CAPTURE_INTERVALS],
            mode=SelectSelectorMode.DROPDOWN,
            translation_key="capture_interval",
        )
    )

    fields[
        vol.Required(
            CONF_RETENTION_DAYS,
            default=defaults.get(CONF_RETENTION_DAYS, DEFAULT_RETENTION_DAYS),
        )
    ] = NumberSelector(
        NumberSelectorConfig(
            min=MIN_RETENTION_DAYS,
            max=MAX_RETENTION_DAYS,
            step=1,
            unit_of_measurement="d",
            mode=NumberSelectorMode.BOX,
        )
    )

    fields[
        vol.Required(
            CONF_MAX_SIZE_GB,
            default=float(defaults.get(CONF_MAX_SIZE_GB, DEFAULT_MAX_SIZE_GB) or 0),
        )
    ] = NumberSelector(
        NumberSelectorConfig(
            min=0,
            max=MAX_SIZE_GB,
            step=0.1,
            unit_of_measurement="GB",
            mode=NumberSelectorMode.BOX,
        )
    )

    advanced_schema = vol.Schema(
        {
            vol.Required(
                CONF_MAX_WIDTH,
                default=str(defaults.get(CONF_MAX_WIDTH, DEFAULT_MAX_WIDTH)),
            ): SelectSelector(
                SelectSelectorConfig(
                    options=[str(width) for width in ALLOWED_MAX_WIDTHS],
                    mode=SelectSelectorMode.DROPDOWN,
                    translation_key="max_width",
                )
            ),
            vol.Required(
                CONF_QUALITY, default=defaults.get(CONF_QUALITY, DEFAULT_QUALITY)
            ): NumberSelector(
                NumberSelectorConfig(
                    min=MIN_QUALITY,
                    max=MAX_QUALITY,
                    step=1,
                    mode=NumberSelectorMode.SLIDER,
                )
            ),
            vol.Required(
                CONF_LIVE_REFRESH,
                default=defaults.get(CONF_LIVE_REFRESH, DEFAULT_LIVE_REFRESH),
            ): NumberSelector(
                NumberSelectorConfig(
                    min=MIN_LIVE_REFRESH,
                    max=MAX_LIVE_REFRESH,
                    step=5,
                    unit_of_measurement="s",
                    mode=NumberSelectorMode.BOX,
                )
            ),
            vol.Optional(
                CONF_FRAMES_PATH, default=defaults.get(CONF_FRAMES_PATH, "")
            ): TextSelector(),
        }
    )
    if include_connection:
        advanced_schema = advanced_schema.extend(
            {
                vol.Required(
                    CONF_VERIFY_SSL, default=defaults.get(CONF_VERIFY_SSL, True)
                ): BooleanSelector(),
                vol.Optional(
                    CONF_USERNAME, default=defaults.get(CONF_USERNAME, "")
                ): TextSelector(),
                vol.Optional(
                    CONF_PASSWORD, default=defaults.get(CONF_PASSWORD, "")
                ): TextSelector(TextSelectorConfig(type=TextSelectorType.PASSWORD)),
            }
        )
    fields[vol.Required(_ADVANCED)] = section(advanced_schema, {"collapsed": True})

    # Before the lights: when a camera captures at all comes before what
    # it switches on while it does.
    active = bool(defaults.get(CONF_ACTIVE_HOURS, False))
    schedule_schema = vol.Schema(
        {
            vol.Required(CONF_ACTIVE_HOURS, default=active): BooleanSelector(),
            vol.Required(
                CONF_ACTIVE_SUN, default=bool(defaults.get(CONF_ACTIVE_SUN, False))
            ): BooleanSelector(),
            vol.Required(
                CONF_ACTIVE_START,
                default=defaults.get(CONF_ACTIVE_START, DEFAULT_ACTIVE_START),
            ): TimeSelector(),
            vol.Required(
                CONF_ACTIVE_END,
                default=defaults.get(CONF_ACTIVE_END, DEFAULT_ACTIVE_END),
            ): TimeSelector(),
        }
    )
    fields[vol.Required(_SCHEDULE)] = section(
        schedule_schema, {"collapsed": not active}
    )

    lights: list[str] = list(defaults.get(CONF_CAPTURE_LIGHTS) or [])
    lighting_schema = vol.Schema(
        {
            # `suggested_value`, not `default`: a default is put back by
            # voluptuous whenever the key is missing, which is exactly what
            # the frontend sends for a picker the user has just emptied.
            vol.Optional(
                CONF_CAPTURE_LIGHTS, description={"suggested_value": lights}
            ): EntitySelector(
                # The filter is a plain dict on purpose. HA renamed the
                # filter's TypedDict in 2026 (it gained a `device` key), so
                # naming either class pins this file to one side of that
                # rename; the literal satisfies both.
                EntitySelectorConfig(
                    filter={"domain": list(CAPTURE_LIGHT_DOMAINS)},
                    multiple=True,
                )
            ),
            vol.Required(
                CONF_LIGHT_SETTLE,
                default=defaults.get(CONF_LIGHT_SETTLE, DEFAULT_LIGHT_SETTLE),
            ): NumberSelector(
                NumberSelectorConfig(
                    min=MIN_LIGHT_SETTLE,
                    max=MAX_LIGHT_SETTLE,
                    step=0.5,
                    unit_of_measurement="s",
                    mode=NumberSelectorMode.BOX,
                )
            ),
            # A list of three rather than a switch per case, because they
            # exclude each other: a time window and "at night" cannot both
            # decide.
            vol.Required(
                CONF_LIGHTS_MODE, default=lights_mode(defaults)
            ): SelectSelector(
                SelectSelectorConfig(
                    options=list(LIGHTS_MODES),
                    mode=SelectSelectorMode.LIST,
                    translation_key=CONF_LIGHTS_MODE,
                )
            ),
            vol.Required(
                CONF_LIGHTS_WINDOW_START,
                default=defaults.get(
                    CONF_LIGHTS_WINDOW_START, DEFAULT_LIGHTS_WINDOW_START
                ),
            ): TimeSelector(),
            vol.Required(
                CONF_LIGHTS_WINDOW_END,
                default=defaults.get(CONF_LIGHTS_WINDOW_END, DEFAULT_LIGHTS_WINDOW_END),
            ): TimeSelector(),
        }
    )
    # Open when the feature is in use, so the lights a camera is switching
    # are visible without knowing which section to expand.
    fields[vol.Required(_LIGHTING)] = section(
        lighting_schema, {"collapsed": not lights}
    )

    if guard is not None:
        # Not this camera's: one rule for every camera, stored once. Shown
        # in every camera's options so it is found where people look.
        # A default, so a submission without the section (an older
        # frontend, a script) leaves the rule as it is.
        fields[vol.Required(_DISK, default={})] = section(
            vol.Schema(
                {
                    vol.Required(
                        CONF_MIN_FREE_PERCENT, default=guard[CONF_MIN_FREE_PERCENT]
                    ): NumberSelector(
                        NumberSelectorConfig(
                            min=0,
                            max=90,
                            step=1,
                            unit_of_measurement="%",
                            mode=NumberSelectorMode.BOX,
                        )
                    ),
                    vol.Required(
                        CONF_TOTAL_CAP_GB, default=guard[CONF_TOTAL_CAP_GB]
                    ): NumberSelector(
                        NumberSelectorConfig(
                            min=0,
                            max=MAX_SIZE_GB,
                            step=1,
                            unit_of_measurement="GB",
                            mode=NumberSelectorMode.BOX,
                        )
                    ),
                    vol.Required(
                        CONF_LOW_DISK_ACTION, default=guard[CONF_LOW_DISK_ACTION]
                    ): SelectSelector(
                        SelectSelectorConfig(
                            options=list(LOW_DISK_ACTIONS),
                            mode=SelectSelectorMode.LIST,
                            translation_key=CONF_LOW_DISK_ACTION,
                        )
                    ),
                }
            ),
            {"collapsed": True},
        )

    return vol.Schema(fields)


def _build_entry_data(flat: dict[str, Any]) -> dict[str, Any]:
    """Pack validated, flattened input into ConfigEntry.data shape."""
    data: dict[str, Any] = {
        CONF_NAME: flat[CONF_NAME].strip(),
        CONF_URL: flat[CONF_URL].strip(),
        CONF_CAPTURE_INTERVAL: int(flat[CONF_CAPTURE_INTERVAL]),
        CONF_RETENTION_DAYS: int(flat[CONF_RETENTION_DAYS]),
        CONF_MAX_SIZE_GB: float(flat.get(CONF_MAX_SIZE_GB) or 0),
        CONF_MAX_WIDTH: int(flat.get(CONF_MAX_WIDTH, DEFAULT_MAX_WIDTH)),
        CONF_QUALITY: int(flat.get(CONF_QUALITY, DEFAULT_QUALITY)),
        CONF_LIVE_REFRESH: int(flat.get(CONF_LIVE_REFRESH, DEFAULT_LIVE_REFRESH)),
        CONF_VERIFY_SSL: bool(flat.get(CONF_VERIFY_SSL, True)),
        CONF_CAPTURE_LIGHTS: list(flat.get(CONF_CAPTURE_LIGHTS) or []),
        CONF_LIGHT_SETTLE: float(flat.get(CONF_LIGHT_SETTLE, DEFAULT_LIGHT_SETTLE)),
        CONF_LIGHTS_MODE: lights_mode(flat),
        CONF_LIGHTS_WINDOW_START: str(
            flat.get(CONF_LIGHTS_WINDOW_START) or DEFAULT_LIGHTS_WINDOW_START
        ),
        CONF_LIGHTS_WINDOW_END: str(
            flat.get(CONF_LIGHTS_WINDOW_END) or DEFAULT_LIGHTS_WINDOW_END
        ),
        CONF_ACTIVE_HOURS: bool(flat.get(CONF_ACTIVE_HOURS, False)),
        CONF_ACTIVE_SUN: bool(flat.get(CONF_ACTIVE_SUN, False)),
        CONF_ACTIVE_START: str(flat.get(CONF_ACTIVE_START) or DEFAULT_ACTIVE_START),
        CONF_ACTIVE_END: str(flat.get(CONF_ACTIVE_END) or DEFAULT_ACTIVE_END),
    }
    # Optional strings are omitted entirely when blank rather than stored
    # as "", so `config.get(...)` truthiness checks downstream stay simple.
    for key in (CONF_FRAMES_PATH, CONF_USERNAME, CONF_PASSWORD):
        if value := str(flat.get(key, "") or "").strip():
            data[key] = value
    return data


async def _validate(
    hass: HomeAssistant, flat: dict[str, Any], entry_id: str | None = None
) -> tuple[dict[str, Any], dict[str, str]]:
    """Validate the flattened input; returns (entry_data, errors).

    `entry_id` is the entry being changed (reconfigure, options), so its
    own storage folder doesn't count as taken.
    """
    errors: dict[str, str] = {}

    url = str(flat.get(CONF_URL, "")).strip()
    if error := validate_url(url):
        errors[CONF_URL] = error
        return {}, errors

    if int(flat[CONF_CAPTURE_INTERVAL]) not in ALLOWED_CAPTURE_INTERVALS:
        errors[CONF_CAPTURE_INTERVAL] = "invalid_interval"
        return {}, errors

    # The picker only offers lights and switches, but its filter is a
    # frontend hint: the selector accepts any entity id that reaches it
    # through the API. The capture path calls `<domain>.turn_on`, so this
    # is the one place that keeps it to domains where that means "light".
    if any(
        split_entity_id(entity_id)[0] not in CAPTURE_LIGHT_DOMAINS
        for entity_id in flat.get(CONF_CAPTURE_LIGHTS) or []
    ):
        errors["base"] = "invalid_light"
        return {}, errors

    if lights_mode(flat) == LIGHTS_MODE_WINDOW:
        start, end = lights_window(flat)
        if start == end:
            errors["base"] = "invalid_light_window"
            return {}, errors

    # A window that starts and ends at the same time is either nothing or
    # everything; refuse it rather than guess.
    if isinstance(window := active_hours(flat), tuple) and window[0] == window[1]:
        errors["base"] = "invalid_active_window"
        return {}, errors

    if folder := str(flat.get(CONF_FRAMES_PATH) or "").strip():
        www = Path(hass.config.path("www"))
        if await hass.async_add_executor_job(in_public_www, Path(folder), www):
            errors["base"] = "frames_path_public"
            return {}, errors
        # Two cameras in one folder overwrite each other's frames (the same
        # slot names) and prune each other's archive.
        for other in hass.config_entries.async_entries(DOMAIN):
            if other.entry_id == entry_id:
                continue
            theirs = entry_frames_dir(
                hass, other.entry_id, {**other.data, **other.options}
            )
            if await hass.async_add_executor_job(same_folder, Path(folder), theirs):
                errors["base"] = "frames_path_shared"
                return {}, errors

    probe_error = await async_probe_url(
        hass,
        url,
        username=flat.get(CONF_USERNAME) or None,
        password=flat.get(CONF_PASSWORD) or None,
        verify_ssl=bool(flat.get(CONF_VERIFY_SSL, True)),
    )
    if probe_error:
        errors["base"] = probe_error
        return {}, errors

    return _build_entry_data(flat), errors


def _defaults_from(entry: ConfigEntry) -> dict[str, Any]:
    """Current values, flattened, for pre-filling a form.

    Options win for the settings they may hold; the connection keys are
    taken from `entry.data` regardless, so a stale copy left in options
    by a release before minor version 2 can never prefill a form or feed
    a probe.
    """
    return {**entry.data, **entry.options, **_connection_from(entry)}


def _connection_from(entry: ConfigEntry) -> dict[str, Any]:
    """The connection keys as stored in `entry.data`."""
    return {key: entry.data[key] for key in CONNECTION_KEYS if key in entry.data}


class WebcamTimelapseConfigFlow(ConfigFlow, domain=DOMAIN):
    """Handle a config flow for Webcam Timelapse."""

    VERSION = 1
    # Minor 2 (2026-11): the options flow stopped writing the connection
    # keys, and `async_migrate_entry` strips them from older entries.
    MINOR_VERSION = 2

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> WebcamTimelapseOptionsFlow:
        """Return the options flow handler."""
        return WebcamTimelapseOptionsFlow()

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Handle the initial step."""
        errors: dict[str, str] = {}
        defaults: dict[str, Any] = {}

        if user_input is not None:
            defaults = submitted(user_input)
            data, errors = await _validate(self.hass, defaults)
            if not errors:
                await self.async_set_unique_id(compute_unique_id(data[CONF_URL]))
                # reload_on_update=False — the entry.add_update_listener in
                # __init__.py is the SOLE reload owner. Pairing a reloading
                # config-flow method with that listener is deprecated in HA
                # 2026.6, a hard error in 2026.12, and double-reloads today.
                self._abort_if_unique_id_configured(reload_on_update=False)
                return self.async_create_entry(title=data[CONF_NAME], data=data)

        return self.async_show_form(
            step_id="user",
            data_schema=_build_schema(defaults),
            errors=errors,
        )

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Change any setting on an existing entry, keeping its entities."""
        entry = self._get_reconfigure_entry()
        errors: dict[str, str] = {}
        defaults = _defaults_from(entry)

        if user_input is not None:
            defaults = submitted(user_input)
            data, errors = await _validate(self.hass, defaults, entry.entry_id)
            if not errors:
                await self.async_set_unique_id(compute_unique_id(data[CONF_URL]))
                self._abort_if_unique_id_mismatch()
                # async_update_and_abort, NOT async_update_reload_and_abort:
                # __init__.py's update listener already reloads on this
                # data change. One reload owner only.
                #
                # options={}: the form showed every setting merged, so what
                # was submitted is the whole truth. Leaving options in place
                # would let an earlier options save outrank this write.
                return self.async_update_and_abort(
                    entry, data=data, options={}, title=data[CONF_NAME]
                )

        return self.async_show_form(
            step_id="reconfigure",
            data_schema=_build_schema(defaults),
            errors=errors,
        )

    # ------------------------------------------------------------------
    # Reauth — triggered when capture.py raises ConfigEntryAuthFailed on a
    # 401/403. Only relevant for cameras behind basic auth, but those are
    # squarely in scope for a generic still-image poller.
    # ------------------------------------------------------------------

    async def async_step_reauth(
        self, entry_data: Mapping[str, Any]
    ) -> ConfigFlowResult:
        """Perform reauth upon an authentication error."""
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Prompt for fresh camera credentials."""
        entry = self._get_reauth_entry()
        errors: dict[str, str] = {}
        current = entry.data

        if user_input is not None:
            probe_error = await async_probe_url(
                self.hass,
                current[CONF_URL],
                username=user_input.get(CONF_USERNAME) or None,
                password=user_input.get(CONF_PASSWORD) or None,
                verify_ssl=bool(current.get(CONF_VERIFY_SSL, True)),
            )
            if probe_error:
                errors["base"] = probe_error
            else:
                return self.async_update_and_abort(
                    entry,
                    data={
                        **entry.data,
                        CONF_USERNAME: user_input.get(CONF_USERNAME, ""),
                        CONF_PASSWORD: user_input.get(CONF_PASSWORD, ""),
                    },
                )

        return self.async_show_form(
            step_id="reauth_confirm",
            data_schema=vol.Schema(
                {
                    vol.Optional(
                        CONF_USERNAME, default=current.get(CONF_USERNAME, "")
                    ): TextSelector(),
                    vol.Optional(CONF_PASSWORD): TextSelector(
                        TextSelectorConfig(type=TextSelectorType.PASSWORD)
                    ),
                }
            ),
            description_placeholders={"url": current.get(CONF_URL, "")},
            errors=errors,
        )


class WebcamTimelapseOptionsFlow(OptionsFlow):
    """Handle options for Webcam Timelapse."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Adjust cadence, retention, encoding and lighting for a camera.

        The URL, SSL switch and credentials are not on this form and are
        never written to `entry.options`: readers merge options over data,
        so a copy here would shadow the next reauth or reconfigure.
        """
        entry = self.config_entry
        errors: dict[str, str] = {}
        defaults = _defaults_from(entry)

        guard = get_guard(self.hass)

        if user_input is not None:
            flat = submitted(user_input)
            # The disk-space rule is the integration's, not this camera's:
            # it goes to the guard's own store and never into the options.
            disk = {key: flat.pop(key) for key in GUARD_KEYS if key in flat}
            # The probe needs the connection; it comes from entry.data only.
            merged = {**defaults, **flat, **_connection_from(entry)}
            data, errors = await _validate(self.hass, merged, entry.entry_id)
            if not errors:
                if guard is not None and any(
                    guard.settings.get(key) != value for key, value in disk.items()
                ):
                    await guard.async_update_settings(disk)
                options = {
                    key: value
                    for key, value in data.items()
                    if key not in CONNECTION_KEYS
                }
                return self.async_create_entry(data=options)

        return self.async_show_form(
            step_id="init",
            data_schema=_build_schema(
                defaults,
                include_connection=False,
                guard=guard.settings if guard is not None else None,
            ),
            errors=errors,
        )
