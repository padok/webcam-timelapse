"""Capture scheduling and archive state for Webcam Timelapse."""

from __future__ import annotations

import asyncio
import contextlib
import logging
import zlib
from collections.abc import Callable, Mapping
from datetime import datetime
from functools import partial
from pathlib import Path
from typing import Any

import aiohttp
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import (
    CONF_NAME,
    CONF_PASSWORD,
    CONF_URL,
    CONF_USERNAME,
    CONF_VERIFY_SSL,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.event import async_track_time_change
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed
from homeassistant.util import dt as dt_util

from . import frame_store
from .capture import CacheValidators, FetchOutcome, fetch_frame
from .const import (
    CAMERA_STALE_TICKS,
    CAPTURE_SECOND_MAX,
    CAPTURE_SECOND_MIN,
    CONF_CAPTURE_INTERVAL,
    CONF_CAPTURE_LIGHTS,
    CONF_FRAMES_PATH,
    CONF_HEADERS,
    CONF_LIGHT_SETTLE,
    CONF_MAX_SIZE_GB,
    CONF_MAX_WIDTH,
    CONF_QUALITY,
    CONF_RETENTION_DAYS,
    DEFAULT_CAPTURE_INTERVAL,
    DEFAULT_LIGHT_SETTLE,
    DEFAULT_MAX_SIZE_GB,
    DEFAULT_MAX_WIDTH,
    DEFAULT_QUALITY,
    DEFAULT_RETENTION_DAYS,
    DOMAIN,
    FRAME_SIZES,
    STORAGE_SUBDIR,
)
from .disk_guard import disk_usage, get_guard
from .disk_policy import gb_to_bytes, prune_to_size
from .encode import ImageDecodeError, encode_webp, frame_size, measure_luma
from .lights import CaptureLights, lights_mode, lights_window
from .schedule import active_hours, is_active

_LOGGER = logging.getLogger(__name__)

_ISSUE_CAMERA_OFFLINE = "camera_offline"
_ISSUE_FRAMES_PUBLIC = "frames_public"

type WebcamTimelapseConfigEntry = ConfigEntry["WebcamTimelapseCoordinator"]


def _free_percent(path: Path) -> float | None:
    """Free share of the disk holding ``path``, or None if unreadable."""
    try:
        free, total = disk_usage(path)
    except OSError:
        return None
    return round(free * 100 / total, 1) if total else None


def entry_frames_dir(
    hass: HomeAssistant, entry_id: str, config: Mapping[str, Any]
) -> Path:
    """Where an entry keeps its frames: its storage folder, else its own."""
    custom = config.get(CONF_FRAMES_PATH)
    return Path(custom) if custom else Path(hass.config.path(STORAGE_SUBDIR)) / entry_id


def capture_second_for(entry_id: str) -> int:
    """Return the second past the minute on which this entry captures.

    Derived from the entry id, so an entry keeps its second across restarts
    and reloads while two installs watching the same camera almost always
    get different ones. ``zlib.crc32`` rather than ``hash()``: Python salts
    string hashes per process, so ``hash()`` would move every entry to a
    new second on each start.
    """
    span = CAPTURE_SECOND_MAX - CAPTURE_SECOND_MIN + 1
    return CAPTURE_SECOND_MIN + zlib.crc32(entry_id.encode()) % span


class WebcamTimelapseCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Owns the capture schedule and the archive's derived state.

    Deliberately has **no** ``update_interval``. Captures are driven by
    ``async_track_time_change`` on the wall-clock grid instead, because a
    drifting interval would put frames at arbitrary timestamps and destroy
    the "slot = deterministic timestamp" invariant that the on-disk layout
    and the card's index both depend on. The tick sets a flag and asks for
    a refresh, so the actual capture still runs inside
    ``_async_update_data`` — that way HA's own machinery handles
    ``ConfigEntryAuthFailed`` (triggering reauth) and ``UpdateFailed``
    (marking entities unavailable) without this class reimplementing it.
    """

    config_entry: WebcamTimelapseConfigEntry

    def __init__(self, hass: HomeAssistant, entry: WebcamTimelapseConfigEntry) -> None:
        """Initialise the coordinator."""
        config = {**entry.data, **entry.options}
        self._entry = entry
        self._session = async_get_clientsession(hass)

        self.image_url: str = config[CONF_URL]
        self.camera_name: str = config.get(CONF_NAME, entry.title)
        self.interval_minutes: int = config.get(
            CONF_CAPTURE_INTERVAL, DEFAULT_CAPTURE_INTERVAL
        )
        self.retention_days: int = config.get(
            CONF_RETENTION_DAYS, DEFAULT_RETENTION_DAYS
        )
        self.max_size_gb: float = float(
            config.get(CONF_MAX_SIZE_GB, DEFAULT_MAX_SIZE_GB) or 0
        )
        self.max_width: int = config.get(CONF_MAX_WIDTH, DEFAULT_MAX_WIDTH)
        self.quality: int = config.get(CONF_QUALITY, DEFAULT_QUALITY)
        self.verify_ssl: bool = config.get(CONF_VERIFY_SSL, True)
        self._extra_headers: dict[str, str] = config.get(CONF_HEADERS) or {}

        username = config.get(CONF_USERNAME)
        password = config.get(CONF_PASSWORD)
        self._auth_header: str | None = (
            aiohttp.encode_basic_auth(username, password or "") if username else None
        )

        self.frames_dir: Path = entry_frames_dir(hass, entry.entry_id, config)

        self.active_hours = active_hours(config)

        self.step: int = self.interval_minutes * 60
        self.capture_second: int = capture_second_for(entry.entry_id)

        self.capture_lights = CaptureLights(
            hass,
            entry.title,
            list(config.get(CONF_CAPTURE_LIGHTS) or []),
            settle_seconds=float(config.get(CONF_LIGHT_SETTLE, DEFAULT_LIGHT_SETTLE)),
            mode=lights_mode(config),
            window=lights_window(config),
        )

        # Live-capture state
        self.last_frame: bytes | None = None
        self.last_frame_slot: int | None = None
        #: Width and height of the newest stored frame, for the card's export
        #: panel and its choice of sizes: the card itself may only ever see
        #: the smaller copies. Read from the newest frame once, then kept up
        #: to date by every capture.
        self.frame_size: tuple[int, int] | None = None
        self._validators = CacheValidators()
        self._last_digest: str | None = None
        self._frozen_ticks = 0

        self.paused = False
        self._capture_pending = False
        # Serialises captures. A slow camera plus a short interval can put
        # two ticks in flight at once, and two concurrent encodes on a Pi
        # is exactly the wrong thing to allow.
        self._capture_lock = asyncio.Lock()
        # Seeded from the registry, not False: a reload (every options
        # save is one) builds a new coordinator, and a flag that started
        # False would skip the delete on recovery and leave the Repairs
        # banner up for a camera that is back.
        self._issue_raised = (
            ir.async_get(hass).async_get_issue(
                DOMAIN, f"{_ISSUE_CAMERA_OFFLINE}_{entry.entry_id}"
            )
            is not None
        )
        self._unsub: list[Callable[[], None]] = []

        super().__init__(
            hass,
            _LOGGER,
            config_entry=entry,
            name=f"{DOMAIN} {entry.title}",
            update_interval=None,
        )

    # ------------------------------------------------------------------
    # Lifecycle
    # ------------------------------------------------------------------

    async def _async_setup(self) -> None:
        """Create the archive directory and arm the capture grid."""
        await self.hass.async_add_executor_job(
            lambda: self.frames_dir.mkdir(parents=True, exist_ok=True)
        )

        # The setup and options forms refuse a storage folder inside www;
        # an entry saved before they did is flagged here instead.
        issue_id = f"{_ISSUE_FRAMES_PUBLIC}_{self._entry.entry_id}"
        if await self.hass.async_add_executor_job(
            frame_store.in_public_www,
            self.frames_dir,
            Path(self.hass.config.path("www")),
        ):
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                issue_id,
                is_fixable=False,
                severity=ir.IssueSeverity.ERROR,
                translation_key=_ISSUE_FRAMES_PUBLIC,
                translation_placeholders={
                    "entry_title": self._entry.title,
                    "path": str(self.frames_dir),
                },
            )
        else:
            ir.async_delete_issue(self.hass, DOMAIN, issue_id)

        # Every allowed interval divides 60, so this lands on a clean
        # wall-clock grid. The second is this entry's own: late enough for
        # the camera to finish writing the frame it publishes on the minute
        # boundary, and different from the second most other installs of
        # the same camera fetch on.
        minutes = list(range(0, 60, self.interval_minutes))
        self._unsub.append(
            async_track_time_change(
                self.hass,
                self._async_tick,
                minute=minutes,
                second=self.capture_second,
            )
        )

        # Frames captured before luminance was recorded have none, so the
        # flicker correction would do nothing for them — for a full
        # retention window, on an archive the user already has. Backfill
        # once, in the background, so enabling the feature applies to
        # existing footage rather than only to the next fortnight.
        self.config_entry.async_create_background_task(
            self.hass, self._async_backfill_luma(), f"{DOMAIN}_luma_backfill"
        )

    @callback
    def async_teardown(self) -> None:
        """Cancel the capture schedule on unload."""
        for unsub in self._unsub:
            unsub()
        self._unsub.clear()

    # ------------------------------------------------------------------
    # Capture
    # ------------------------------------------------------------------

    async def _async_tick(self, now: datetime) -> None:
        """Grid tick — request a refresh that performs a capture."""
        if self.paused:
            return
        # Outside the active hours the slot is simply left empty. Not a
        # pause: the camera stays online, and the grid keeps its phase so
        # the first frame of the morning lands on the usual boundary.
        if not is_active(self.hass, self.active_hours, now):
            return
        # The disk-space rule is holding captures (stop_capture): the slot
        # stays empty until there is room again.
        if (guard := get_guard(self.hass)) is not None and guard.capture_blocked:
            return
        self._capture_pending = True
        await self.async_refresh()

    @callback
    def async_set_paused(self, paused: bool) -> None:
        """Pause or resume capturing.

        The schedule stays armed; the tick just returns early. That keeps
        the grid phase intact, so resuming mid-hour lands on the same slot
        boundaries as before rather than starting a fresh, offset series.
        """
        self.paused = paused
        # Patch the cached snapshot too. Listeners are notified immediately,
        # but `data` is only rebuilt on a refresh — without this a consumer
        # that reads `coordinator.data["paused"]` right after pausing gets
        # the previous value, which is exactly when it matters.
        if self.data is not None:
            self.data["paused"] = paused
        self.async_update_listeners()

    async def _async_backfill_luma(self) -> None:
        """Measure luminance for frames that predate the luma log.

        Decoding is the expensive path — the capture path gets luminance
        free because the image is already decoded — so this runs in
        bounded chunks with a yield between them. A fortnight at one
        minute is 20,000 frames; done in one executor call that is a
        minute of a blocked worker on a Raspberry Pi.
        """
        chunk = 200
        total = 0

        while True:

            def _work() -> int:
                slots = frame_store.scan_slots(self.frames_dir)
                missing = frame_store.slots_missing_luma(self.frames_dir, slots)[:chunk]
                for slot in missing:
                    data = frame_store.read_frame(self.frames_dir, slot)
                    if data is None:
                        continue
                    try:
                        frame_store.append_luma(
                            self.frames_dir, slot, measure_luma(data)
                        )
                    except ImageDecodeError:
                        # A frame we cannot read is one the card cannot
                        # show either; skip it rather than retry forever.
                        frame_store.append_luma(self.frames_dir, slot, 0)
                return len(missing)

            done = await self.hass.async_add_executor_job(_work)
            total += done
            if done < chunk:
                break
            # Yield between chunks so a long backfill cannot monopolise
            # the executor during startup.
            await asyncio.sleep(0)

        if total:
            _LOGGER.info(
                "%s: measured brightness for %d existing frame(s) so the "
                "flicker correction applies to footage captured before it "
                "was enabled",
                self._entry.title,
                total,
            )

    async def async_luma_map(self) -> dict[int, int]:
        """Per-frame luminance, for the card's flicker correction."""
        return await self.hass.async_add_executor_job(
            frame_store.read_luma, self.frames_dir
        )

    async def async_purge_frames(self) -> int:
        """Delete every archived frame for this entry."""
        removed = await self.hass.async_add_executor_job(
            frame_store.purge_all, self.frames_dir
        )
        await self.async_refresh()
        return removed

    @property
    def live_frame(self) -> bytes | None:
        """Most recent image bytes, for the camera entity."""
        return self.last_frame

    async def async_refresh_live_frame(self) -> None:
        """Fetch a fresh image for the live view without archiving it.

        Deliberately isolated from the capture path: it passes no
        validators and no previous digest, and it never touches
        ``_frozen_ticks`` or ``_last_digest``. Those track the *capture*
        cadence, and letting an out-of-band live refresh move them would
        make the camera-offline signal depend on how many dashboards
        happen to be open.
        """
        result = await fetch_frame(
            self._session,
            self.image_url,
            extra_headers=self._extra_headers,
            auth_header=self._auth_header,
            verify_ssl=self.verify_ssl,
        )
        if result.raw is None:
            return

        frame = await self.hass.async_add_executor_job(
            encode_webp, result.raw, self.max_width, self.quality
        )
        self.last_frame = frame.data

    async def async_capture_now(self, *, allow_overwrite: bool = False) -> int:
        """Capture immediately, snapping to the nearest grid slot.

        Raises:
            UpdateFailed: the fetch or encode failed.
            FileExistsError: the target slot already holds a frame and
                ``allow_overwrite`` is False.
        """
        slot = frame_store.slot_for(dt_util.utcnow().timestamp(), self.step)
        if not allow_overwrite:
            exists = await self.hass.async_add_executor_job(
                frame_store.frame_path(self.frames_dir, slot).exists
            )
            if exists:
                raise FileExistsError(str(slot))

        await self._async_capture(slot, force=True)
        await self.async_refresh()
        return slot

    async def _async_capture(self, slot: int, *, force: bool = False) -> bool:
        """Fetch, encode and store one frame. Returns True if stored."""
        async with self._capture_lock:
            # Lit for the fetch only. The encode below can take a quarter
            # of a second on a slow core, and there is no reason to leave
            # a room lit while a CPU compresses a picture already taken.
            # The live-view refresh never comes through here, so it never
            # switches a light: at a 30-second refresh that would be a
            # strobe.
            async with self.capture_lights.lit():
                result = await fetch_frame(
                    self._session,
                    self.image_url,
                    validators=None if force else self._validators,
                    previous_digest=None if force else self._last_digest,
                    extra_headers=self._extra_headers,
                    auth_header=self._auth_header,
                    verify_ssl=self.verify_ssl,
                )
            self._validators = result.validators

            if result.outcome is FetchOutcome.UNCHANGED or result.raw is None:
                # Camera is serving the same bytes it served last tick.
                # Leave the slot empty: a gap is honest, a duplicate frame
                # would silently pad the timelapse with dead time.
                self._frozen_ticks += 1
                self._maybe_raise_offline_issue()
                return False

            self._frozen_ticks = 0
            self._last_digest = result.digest
            self._clear_offline_issue()

            small = FRAME_SIZES[0]
            try:
                # The smallest copy is what a drag on the card's scrubber
                # shows. Made now, from the image already decoded, it is
                # there before anyone scrubs; the frame view would otherwise
                # make it on the first request, which on a small board takes
                # longer than the card's whole budget for a frame. Larger
                # copies stay on request: they are asked for one at a time.
                frame = await self.hass.async_add_executor_job(
                    partial(
                        encode_webp,
                        result.raw,
                        self.max_width,
                        self.quality,
                        copy_width=small,
                    )
                )
            except ImageDecodeError as err:
                raise UpdateFailed(
                    translation_domain=DOMAIN,
                    translation_key="decode_error",
                    translation_placeholders={"error": str(err)},
                ) from err

            def _persist() -> None:
                frame_store.write_frame(self.frames_dir, slot, frame.data)
                frame_store.append_luma(self.frames_dir, slot, frame.luma)
                if frame.copy is None:
                    return
                try:
                    sized = frame_store.write_sized(
                        self.frames_dir, slot, small, frame.copy
                    )
                except OSError as err:
                    _LOGGER.debug("No %s px copy of slot %s: %s", small, slot, err)
                    return
                # The disk-space rule runs on other threads: a frame pruned
                # while its copy was written takes the copy with it, as the
                # frame view's copies do.
                if not frame_store.frame_path(self.frames_dir, slot).is_file():
                    sized.unlink(missing_ok=True)

            await self.hass.async_add_executor_job(_persist)

            self.last_frame = frame.data
            self.last_frame_slot = slot
            self.frame_size = (frame.width, frame.height)
            return True

    # ------------------------------------------------------------------
    # State
    # ------------------------------------------------------------------

    async def _async_update_data(self) -> dict[str, Any]:
        """Capture if a tick asked for it, then rebuild the archive state."""
        if self._capture_pending:
            self._capture_pending = False
            # Take this entry's share of the capture second back out before
            # snapping to the grid, so every entry rounds from
            # CAPTURE_SECOND_MIN as it did when that was the only second.
            # The clock is read here, not at the tick, and a busy event
            # loop or a refresh already in flight makes that later. Left
            # in, an entry on second 29 would sit half a second from the
            # next slot on the one-minute grid.
            now = dt_util.utcnow().timestamp()
            slot = frame_store.slot_for(
                now - (self.capture_second - CAPTURE_SECOND_MIN), self.step
            )
            await self._async_capture(slot)

        return await self._async_scan_and_prune()

    async def _async_scan_and_prune(self) -> dict[str, Any]:
        """Scan the archive, drop expired frames, and derive the index.

        Runs the whole filesystem interaction in a single executor job so
        the scan result is reused by the prune and the usage tally rather
        than walking the directory three times.
        """

        now = int(dt_util.utcnow().timestamp())

        def _work() -> dict[str, Any]:
            slots = frame_store.scan_slots(self.frames_dir)
            if slots and self.retention_days > 0:
                # Counted back from the newest frame, so a camera that went
                # quiet keeps its last days of footage, but never from later
                # than now: one frame named in the future (a clock that ran
                # ahead, a stray file) would otherwise expire the whole
                # archive in one tick.
                cutoff = min(slots[-1], now) - self.retention_days * 86400
                removed = frame_store.prune(self.frames_dir, slots, cutoff)
                if removed:
                    slots = slots[len(removed) :]
                    frame_store.compact_luma(self.frames_dir, set(slots))

            # The size cap, next to the retention: whichever is reached
            # first decides, and the oldest frames go first either way.
            if slots and self.max_size_gb > 0:
                sized = frame_store.frame_sizes(self.frames_dir, slots)
                frames_bytes = sum(size for _, size in sized)
                extra = max(0, frame_store.disk_usage(self.frames_dir) - frames_bytes)
                doomed = prune_to_size(sized, extra, gb_to_bytes(self.max_size_gb))
                if doomed:
                    gone = frame_store.prune(self.frames_dir, slots, doomed[-1] + 1)
                    slots = slots[len(gone) :]
                    frame_store.compact_luma(self.frames_dir, set(slots))

            # Frames left behind by a change of capture interval. Only a
            # coarser interval strands them (600 is a multiple of 60, so
            # going finer keeps old frames addressable); they have no
            # position on the current grid, so the timeline cannot show
            # them.
            #
            # They are deliberately NOT deleted. Switching a fortnight of
            # one-minute captures to five minutes would orphan ~16,000
            # frames at once, and deleting that much history because a
            # dropdown changed is not a trade the user agreed to. Left in
            # place they cost only disk that retention reclaims on the
            # normal schedule, and the decision stays reversible — going
            # back to the finer interval makes them addressable again.
            slots, off_grid = frame_store.partition_grid(slots, self.step)
            if off_grid:
                _LOGGER.info(
                    "%s: %d stored frame(s) sit off the %d-minute capture "
                    "grid and are hidden from the timeline. They were taken "
                    "at a different interval; they stay on disk and expire "
                    "with the retention window.",
                    self._entry.title,
                    len(off_grid),
                    self.interval_minutes,
                )

            if self.frame_size is None and slots:
                raw = frame_store.read_frame(self.frames_dir, slots[-1])
                if raw is not None:
                    with contextlib.suppress(ImageDecodeError):
                        self.frame_size = frame_size(raw)

            return {
                "index": frame_store.build_index(slots, self.step),
                "frame_count": len(slots),
                "bytes_used": frame_store.disk_usage(self.frames_dir),
                "disk_free_percent": _free_percent(self.frames_dir),
                "newest_slot": slots[-1] if slots else None,
                "oldest_slot": slots[0] if slots else None,
                "off_grid_hidden": len(off_grid),
            }

        state = await self.hass.async_add_executor_job(_work)
        state["step"] = self.step
        state["retention_days"] = self.retention_days
        state["online"] = self._frozen_ticks < CAMERA_STALE_TICKS
        state["frozen_ticks"] = self._frozen_ticks
        state["paused"] = self.paused
        return state

    # ------------------------------------------------------------------
    # Repairs
    # ------------------------------------------------------------------

    def _maybe_raise_offline_issue(self) -> None:
        """Flag a camera that has stopped producing new images."""
        if self._issue_raised or self._frozen_ticks < CAMERA_STALE_TICKS:
            return
        self._issue_raised = True
        ir.async_create_issue(
            self.hass,
            DOMAIN,
            f"{_ISSUE_CAMERA_OFFLINE}_{self._entry.entry_id}",
            is_fixable=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key=_ISSUE_CAMERA_OFFLINE,
            translation_placeholders={
                "entry_title": self._entry.title,
                "ticks": str(self._frozen_ticks),
            },
        )

    def _clear_offline_issue(self) -> None:
        """Clear the offline issue once fresh images arrive again."""
        if not self._issue_raised:
            return
        self._issue_raised = False
        ir.async_delete_issue(
            self.hass, DOMAIN, f"{_ISSUE_CAMERA_OFFLINE}_{self._entry.entry_id}"
        )
