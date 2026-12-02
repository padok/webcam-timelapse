"""Coordinator tests: the capture grid, freeze detection, pruning, teardown."""

from __future__ import annotations

import datetime as dt
from pathlib import Path
from unittest.mock import AsyncMock, patch

import pytest
from freezegun.api import FrozenDateTimeFactory
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.update_coordinator import UpdateFailed
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from custom_components.webcam_timelapse import frame_store
from custom_components.webcam_timelapse.const import (
    ALLOWED_CAPTURE_INTERVALS,
    CAMERA_STALE_TICKS,
    CAPTURE_SECOND_MAX,
    CAPTURE_SECOND_MIN,
    CONF_CAPTURE_INTERVAL,
    CONF_FRAMES_PATH,
    CONF_RETENTION_DAYS,
    DOMAIN,
)
from custom_components.webcam_timelapse.coordinator import capture_second_for
from custom_components.webcam_timelapse.encode import ImageDecodeError

from .conftest import fresh_result, make_entry, make_jpeg, setup_entry, unchanged_result

# These tests drive the capture schedule themselves, on a frozen clock.
pytestmark = pytest.mark.real_capture_schedule

# A fixed point on the capture grid. Tests freeze the clock here BEFORE
# setting the entry up, because async_track_time_change computes its next
# fire time at registration — leaving the clock at the real "now" and then
# jumping backwards silently schedules nothing.
BASE = dt.datetime(2026, 8, 1, 12, 0, 0, tzinfo=dt.UTC)

# The second the default test entry captures on.
TICK_SECOND = capture_second_for(make_entry().entry_id)

# Entry ids picked for where they land: the first and the last allowed second.
EARLY_ENTRY_ID = "01TESTENTRYID0000000000009"
LATE_ENTRY_ID = "01TESTENTRYID0000000000059"


async def fire_tick(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    minutes: int,
    *,
    second: int = TICK_SECOND,
    late: float = 0.0,
) -> None:
    """Advance to `minutes` past BASE, on an entry's capture second, and fire.

    `second` is the capture second of the entry whose tick should fire, and
    `late` is how many seconds after it the tick actually runs.

    Two non-obvious requirements, both paid for in debugging:

    1. Move the freezer AND pass the target explicitly. `async_fire_time_changed`
       decides whether to fire a handle from `timestamp - time.time()`; with the
       freezer already moved and no explicit datetime that difference is ~0, so
       nothing fires. With only the explicit datetime the handle fires but
       `dt_util.utcnow()` stays at BASE, so every capture lands in the same slot
       and overwrites the previous frame.
    2. `wait_background_tasks=True`. The timer dispatches the coroutine as a
       BACKGROUND task, which the default `async_block_till_done()` does not
       await — the capture is still mid-executor when assertions run, and the
       archive looks empty for no visible reason.
    """
    target = BASE + dt.timedelta(minutes=minutes, seconds=second + late)
    freezer.move_to(target)
    async_fire_time_changed(hass, target)
    await hass.async_block_till_done(wait_background_tasks=True)


async def test_setup_creates_the_archive_directory(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    entry = make_entry()
    assert await setup_entry(hass, entry)

    coordinator = entry.runtime_data
    assert coordinator.frames_dir.is_dir()
    # First refresh scans only — it must not capture, because a startup
    # capture would land off the wall-clock grid.
    mock_fetch.assert_not_called()
    assert coordinator.data["frame_count"] == 0
    assert coordinator.data["index"] == {"t0": None, "count": 0, "gaps": []}


async def test_grid_tick_captures_and_stores_a_frame(
    hass: HomeAssistant, mock_fetch: AsyncMock, freezer: FrozenDateTimeFactory
) -> None:
    freezer.move_to(BASE)
    entry = make_entry()
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    await fire_tick(hass, freezer, 10)

    assert mock_fetch.call_count == 1
    assert coordinator.data["frame_count"] == 1

    slot = frame_store.slot_for(dt_util.utcnow().timestamp(), coordinator.step)
    stored = frame_store.frame_path(coordinator.frames_dir, slot)
    assert stored.is_file()
    # Written as WebP, not passed through as the source JPEG.
    assert stored.read_bytes()[:4] == b"RIFF"


async def test_paused_coordinator_skips_the_tick(
    hass: HomeAssistant, mock_fetch: AsyncMock, freezer: FrozenDateTimeFactory
) -> None:
    freezer.move_to(BASE)
    entry = make_entry()
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    coordinator.async_set_paused(True)
    await fire_tick(hass, freezer, 10)

    mock_fetch.assert_not_called()
    assert coordinator.data["paused"] is True

    # Resuming keeps the original grid phase — the schedule was never torn
    # down, so the next tick lands on a normal boundary.
    coordinator.async_set_paused(False)
    await fire_tick(hass, freezer, 20)

    assert mock_fetch.call_count == 1


# --- capture second -------------------------------------------------------


def test_two_entries_get_different_capture_seconds() -> None:
    """Pinned values: a salted `hash()` would fail this in most processes."""
    assert capture_second_for(EARLY_ENTRY_ID) == CAPTURE_SECOND_MIN
    assert capture_second_for(LATE_ENTRY_ID) == CAPTURE_SECOND_MAX


def test_capture_seconds_cover_the_allowed_range_and_nothing_else() -> None:
    seconds = {capture_second_for(f"01TESTENTRYID{n:013d}") for n in range(500)}

    assert seconds == set(range(CAPTURE_SECOND_MIN, CAPTURE_SECOND_MAX + 1))


async def test_two_entries_fetch_the_same_camera_on_their_own_seconds(
    hass: HomeAssistant, mock_fetch: AsyncMock, freezer: FrozenDateTimeFactory
) -> None:
    """Two installs of one public webcam must not ask in the same second."""
    # Armed just before the grid minute, so the next tick of both entries
    # is the one for 12:10 and not a 12:00 tick still waiting to run.
    freezer.move_to(BASE + dt.timedelta(minutes=10, seconds=-1))
    early = make_entry(entry_id=EARLY_ENTRY_ID, unique_id="early")
    late = make_entry(entry_id=LATE_ENTRY_ID, unique_id="late")
    assert await setup_entry(hass, early)
    assert await setup_entry(hass, late)

    await fire_tick(hass, freezer, 10, second=CAPTURE_SECOND_MIN)

    assert early.runtime_data.data["frame_count"] == 1
    assert late.runtime_data.data["frame_count"] == 0

    await fire_tick(hass, freezer, 10, second=CAPTURE_SECOND_MAX)

    assert late.runtime_data.data["frame_count"] == 1
    # Fetched 24 seconds apart, filed under the same grid minute.
    slot = int((BASE + dt.timedelta(minutes=10)).timestamp())
    assert early.runtime_data.data["newest_slot"] == slot
    assert late.runtime_data.data["newest_slot"] == slot


@pytest.mark.parametrize("interval", ALLOWED_CAPTURE_INTERVALS)
@pytest.mark.parametrize(
    ("time_zone", "minutes"),
    [
        # The next top of the local hour, which is on every interval's grid.
        ("UTC", 60),
        # UTC+05:45 puts the 2-, 10- and 30-minute ticks exactly halfway
        # between two slots, where rounding is at its most sensitive.
        ("Asia/Kathmandu", 15),
    ],
)
async def test_latest_capture_second_lands_in_the_slot_the_earliest_does(
    hass: HomeAssistant,
    mock_fetch: AsyncMock,
    freezer: FrozenDateTimeFactory,
    interval: int,
    time_zone: str,
    minutes: int,
) -> None:
    """Spreading the capture second must not move a frame to another slot."""
    await hass.config.async_set_time_zone(time_zone)
    freezer.move_to(BASE + dt.timedelta(minutes=minutes, seconds=-1))
    entry = make_entry(entry_id=LATE_ENTRY_ID, **{CONF_CAPTURE_INTERVAL: interval})
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    # Half a second late is the most Home Assistant staggers a time listener.
    await fire_tick(hass, freezer, minutes, second=CAPTURE_SECOND_MAX, late=0.5)

    # Where the single capture second every entry used to share filed it.
    grid = (BASE + dt.timedelta(minutes=minutes)).timestamp()
    expected = frame_store.slot_for(grid + CAPTURE_SECOND_MIN, coordinator.step)
    assert frame_store.scan_slots(coordinator.frames_dir) == [expected]


async def test_a_tick_that_runs_late_still_lands_in_its_own_minute(
    hass: HomeAssistant, mock_fetch: AsyncMock, freezer: FrozenDateTimeFactory
) -> None:
    """On the one-minute grid, second 29 is one second from the next slot."""
    freezer.move_to(BASE + dt.timedelta(minutes=10, seconds=-1))
    entry = make_entry(entry_id=LATE_ENTRY_ID, **{CONF_CAPTURE_INTERVAL: 1})
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    await fire_tick(hass, freezer, 10, second=CAPTURE_SECOND_MAX, late=5)

    slot = int((BASE + dt.timedelta(minutes=10)).timestamp())
    assert frame_store.scan_slots(coordinator.frames_dir) == [slot]


# --- freeze detection -----------------------------------------------------


async def test_unchanged_response_leaves_a_gap_rather_than_a_duplicate(
    hass: HomeAssistant, mock_fetch: AsyncMock, freezer: FrozenDateTimeFactory
) -> None:
    """The headline bug in the prior art: duplicates padding the timelapse."""
    freezer.move_to(BASE)
    entry = make_entry()
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data
    mock_fetch.return_value = unchanged_result()

    await fire_tick(hass, freezer, 10)

    assert coordinator.data["frame_count"] == 0
    assert coordinator.data["frozen_ticks"] == 1
    assert coordinator.data["online"] is True  # not yet past the threshold


async def test_repeated_freeze_marks_offline_and_raises_one_issue(
    hass: HomeAssistant, mock_fetch: AsyncMock, freezer: FrozenDateTimeFactory
) -> None:
    freezer.move_to(BASE)
    entry = make_entry()
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data
    mock_fetch.return_value = unchanged_result()

    issue_id = f"camera_offline_{entry.entry_id}"
    registry = ir.async_get(hass)

    ticks = CAMERA_STALE_TICKS + 1
    for n in range(1, ticks + 1):
        await fire_tick(hass, freezer, 10 * n)

    assert coordinator.data["online"] is False
    assert registry.async_get_issue(DOMAIN, issue_id) is not None

    # Recovery clears it.
    mock_fetch.return_value = fresh_result()
    await fire_tick(hass, freezer, 10 * (ticks + 1))

    assert coordinator.data["online"] is True
    assert registry.async_get_issue(DOMAIN, issue_id) is None


async def test_offline_issue_survives_a_reload_and_still_clears(
    hass: HomeAssistant, mock_fetch: AsyncMock, freezer: FrozenDateTimeFactory
) -> None:
    """A reload builds a new coordinator; it must adopt the open issue.

    Every options save is a reload. A flag that started False would skip
    the delete on recovery and leave the banner up for a camera that is
    back.
    """
    freezer.move_to(BASE)
    entry = make_entry()
    assert await setup_entry(hass, entry)
    mock_fetch.return_value = unchanged_result()
    issue_id = f"camera_offline_{entry.entry_id}"
    registry = ir.async_get(hass)

    ticks = CAMERA_STALE_TICKS + 1
    for n in range(1, ticks + 1):
        await fire_tick(hass, freezer, 10 * n)
    assert registry.async_get_issue(DOMAIN, issue_id) is not None

    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert registry.async_get_issue(DOMAIN, issue_id) is not None

    mock_fetch.return_value = fresh_result()
    await fire_tick(hass, freezer, 10 * (ticks + 1))

    assert entry.runtime_data.data["online"] is True
    assert registry.async_get_issue(DOMAIN, issue_id) is None


async def test_capture_failure_marks_the_coordinator_unsuccessful(
    hass: HomeAssistant, mock_fetch: AsyncMock, freezer: FrozenDateTimeFactory
) -> None:
    freezer.move_to(BASE)
    entry = make_entry()
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data
    mock_fetch.side_effect = UpdateFailed("camera exploded")

    await fire_tick(hass, freezer, 10)

    assert coordinator.last_update_success is False


async def test_undecodable_payload_is_a_translated_failure(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    entry = make_entry()
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data
    mock_fetch.return_value = fresh_result(b"<html>not an image</html>")

    with (
        patch.object(coordinator, "_capture_pending", True),
        pytest.raises(UpdateFailed) as err,
    ):
        await coordinator._async_update_data()

    assert err.value.translation_key == "decode_error"
    assert isinstance(err.value.__cause__, ImageDecodeError)


# --- retention ------------------------------------------------------------


async def test_prune_drops_frames_past_the_retention_window(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    entry = make_entry(**{CONF_RETENTION_DAYS: 1})
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    now_slot = frame_store.slot_for(dt_util.utcnow().timestamp(), coordinator.step)
    keep = now_slot - 600
    drop = now_slot - 3 * 86400
    for slot in (drop, keep, now_slot):
        frame_store.write_frame(coordinator.frames_dir, slot, b"x")

    await coordinator.async_refresh()

    assert frame_store.scan_slots(coordinator.frames_dir) == [keep, now_slot]
    assert coordinator.data["oldest_slot"] == keep


async def test_retention_zero_keeps_frames_of_any_age(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    """0 days is no age limit: only the size cap or the low-disk rule prunes."""
    entry = make_entry(**{CONF_RETENTION_DAYS: 0})
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    now_slot = frame_store.slot_for(dt_util.utcnow().timestamp(), coordinator.step)
    ancient = now_slot - 800 * 86400
    for slot in (ancient, now_slot):
        frame_store.write_frame(coordinator.frames_dir, slot, b"x")

    await coordinator.async_refresh()

    assert frame_store.scan_slots(coordinator.frames_dir)[0] == ancient
    assert coordinator.data["oldest_slot"] == ancient


async def test_index_reports_gaps_after_an_outage(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    entry = make_entry()
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    base = frame_store.slot_for(dt_util.utcnow().timestamp(), coordinator.step)
    for offset in (0, 1, 5, 6):
        frame_store.write_frame(coordinator.frames_dir, base - (6 - offset) * 600, b"x")

    await coordinator.async_refresh()

    assert coordinator.data["index"]["count"] == 7
    assert coordinator.data["index"]["gaps"] == [[2, 3]]


async def test_purge_frames_empties_the_archive(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    entry = make_entry()
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    for offset in range(3):
        frame_store.write_frame(
            coordinator.frames_dir, 1_754_050_200 + offset * 600, b"x"
        )

    assert await coordinator.async_purge_frames() == 3
    assert coordinator.data["frame_count"] == 0


# --- capture_now ----------------------------------------------------------


async def test_capture_now_stores_a_frame_off_schedule(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    entry = make_entry()
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    slot = await coordinator.async_capture_now()

    assert frame_store.frame_path(coordinator.frames_dir, slot).is_file()
    assert coordinator.data["frame_count"] == 1


async def test_capture_now_refuses_to_overwrite_history(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    """A stored frame can never be re-fetched, so overwriting destroys data."""
    entry = make_entry()
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    slot = frame_store.slot_for(dt_util.utcnow().timestamp(), coordinator.step)
    frame_store.write_frame(coordinator.frames_dir, slot, b"original")

    with pytest.raises(FileExistsError):
        await coordinator.async_capture_now()

    assert (
        frame_store.frame_path(coordinator.frames_dir, slot).read_bytes() == b"original"
    )


async def test_capture_now_can_overwrite_when_explicitly_allowed(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    entry = make_entry()
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    slot = frame_store.slot_for(dt_util.utcnow().timestamp(), coordinator.step)
    frame_store.write_frame(coordinator.frames_dir, slot, b"original")

    await coordinator.async_capture_now(allow_overwrite=True)

    assert (
        frame_store.frame_path(coordinator.frames_dir, slot).read_bytes() != b"original"
    )


# --- live frame -----------------------------------------------------------


async def test_live_refresh_does_not_disturb_freeze_state(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    """Otherwise 'camera offline' would depend on how many tabs are open."""
    entry = make_entry()
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    mock_fetch.return_value = unchanged_result()
    await coordinator._async_capture(1_754_050_200)
    assert coordinator._frozen_ticks == 1

    mock_fetch.return_value = fresh_result(make_jpeg(seed=9))
    await coordinator.async_refresh_live_frame()

    assert coordinator.live_frame is not None
    assert coordinator._frozen_ticks == 1  # untouched by the live path
    assert coordinator._last_digest is None


async def test_live_refresh_on_unchanged_keeps_the_old_frame(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    entry = make_entry()
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    await coordinator.async_capture_now()
    first = coordinator.live_frame

    mock_fetch.return_value = unchanged_result()
    await coordinator.async_refresh_live_frame()

    assert coordinator.live_frame == first


# --- teardown -------------------------------------------------------------


async def test_unload_cancels_the_capture_schedule(
    hass: HomeAssistant, mock_fetch: AsyncMock, freezer: FrozenDateTimeFactory
) -> None:
    freezer.move_to(BASE)
    entry = make_entry()
    assert await setup_entry(hass, entry)

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()

    mock_fetch.reset_mock()
    await fire_tick(hass, freezer, 10)

    mock_fetch.assert_not_called()


async def test_custom_frames_path_is_honoured(
    hass: HomeAssistant, mock_fetch: AsyncMock, tmp_path
) -> None:
    from custom_components.webcam_timelapse.const import CONF_FRAMES_PATH

    custom = tmp_path / "elsewhere"
    entry = make_entry(**{CONF_FRAMES_PATH: str(custom)})
    assert await setup_entry(hass, entry)

    assert entry.runtime_data.frames_dir == custom
    assert custom.is_dir()


async def test_interval_drives_the_step(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    entry = make_entry(**{CONF_CAPTURE_INTERVAL: 5})
    assert await setup_entry(hass, entry)

    assert entry.runtime_data.step == 300
    assert entry.runtime_data.data["step"] == 300


async def test_off_grid_frames_are_hidden_but_never_deleted(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    """Changing to a coarser interval must not destroy history.

    A fortnight of one-minute captures switched to five minutes orphans
    ~16,000 frames. They are unreachable by the timeline, but deleting
    that much history because a dropdown changed is not a trade the user
    agreed to — and it would be irreversible. They stay on disk, expire
    with the retention window, and become addressable again if the finer
    interval comes back.
    """
    entry = make_entry(**{CONF_CAPTURE_INTERVAL: 5})
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    base = 1_785_588_600  # a multiple of 300
    on_grid = [base, base + 300]
    off_grid = [base + 60, base + 120, base + 360]
    for slot in on_grid + off_grid:
        frame_store.write_frame(coordinator.frames_dir, slot, b"x")

    await coordinator.async_refresh()

    # Every file survives...
    assert frame_store.scan_slots(coordinator.frames_dir) == sorted(on_grid + off_grid)
    # ...but only the addressable ones are described by the timeline.
    assert coordinator.data["index"] == {"t0": base, "count": 2, "gaps": []}
    assert coordinator.data["off_grid_hidden"] == 3


async def test_switching_back_to_a_finer_interval_restores_them(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    """The reason not to delete: the change has to be reversible."""
    entry = make_entry(**{CONF_CAPTURE_INTERVAL: 5})
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    base = 1_785_588_600
    for slot in (base, base + 60, base + 120, base + 300):
        frame_store.write_frame(coordinator.frames_dir, slot, b"x")

    await coordinator.async_refresh()
    assert coordinator.data["index"]["count"] == 2
    assert coordinator.data["off_grid_hidden"] == 2

    hass.config_entries.async_update_entry(
        entry, options={**entry.data, CONF_CAPTURE_INTERVAL: 1}
    )
    await hass.async_block_till_done()

    # All four frames are back on the timeline at the finer interval.
    assert entry.runtime_data.data["index"]["count"] == 6
    assert entry.runtime_data.data["off_grid_hidden"] == 0


async def test_capture_records_luminance(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    """The deflicker correction needs a brightness per frame."""
    entry = make_entry()
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    slot = await coordinator.async_capture_now()

    luma = frame_store.read_luma(coordinator.frames_dir)
    assert slot in luma
    assert 0 <= luma[slot] <= 255


async def test_prune_compacts_the_luminance_log(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    """Otherwise the log grows without bound while the archive stays flat."""
    entry = make_entry(**{CONF_RETENTION_DAYS: 1})
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    now_slot = frame_store.slot_for(dt_util.utcnow().timestamp(), coordinator.step)
    keep, drop = now_slot, now_slot - 3 * 86400
    for slot in (drop, keep):
        frame_store.write_frame(coordinator.frames_dir, slot, b"x")
        frame_store.append_luma(coordinator.frames_dir, slot, 140)

    await coordinator.async_refresh()

    assert set(frame_store.read_luma(coordinator.frames_dir)) == {keep}


async def test_backfills_luminance_for_pre_existing_frames(
    hass: HomeAssistant, mock_fetch: AsyncMock, tmp_path
) -> None:
    """Enabling deflicker must apply to footage already on disk.

    Without this, the correction would do nothing for a full retention
    window on an archive the user already has — which is exactly the
    footage they enabled it for.
    """
    from custom_components.webcam_timelapse.const import CONF_FRAMES_PATH
    from custom_components.webcam_timelapse.encode import encode_webp

    from .conftest import make_jpeg

    frames = tmp_path / "pre-existing"
    frames.mkdir()
    encoded = encode_webp(make_jpeg(), 1024, 78)
    slots = [1_785_585_600 + n * 600 for n in range(3)]
    for slot in slots:
        frame_store.write_frame(frames, slot, encoded.data)
    assert frame_store.read_luma(frames) == {}

    entry = make_entry(**{CONF_FRAMES_PATH: str(frames)})
    assert await setup_entry(hass, entry)
    await hass.async_block_till_done(wait_background_tasks=True)

    measured = frame_store.read_luma(frames)
    assert set(measured) == set(slots)
    assert all(0 <= value <= 255 for value in measured.values())


async def test_backfill_does_not_redo_known_frames(
    hass: HomeAssistant, mock_fetch: AsyncMock, tmp_path
) -> None:
    """It is one-time work; a restart must not re-decode the whole archive."""
    from custom_components.webcam_timelapse.const import CONF_FRAMES_PATH
    from custom_components.webcam_timelapse.encode import encode_webp

    from .conftest import make_jpeg

    frames = tmp_path / "already-known"
    frames.mkdir()
    encoded = encode_webp(make_jpeg(), 1024, 78)
    slot = 1_785_585_600
    frame_store.write_frame(frames, slot, encoded.data)
    # A deliberately wrong value: if the backfill overwrote it, it would change.
    frame_store.append_luma(frames, slot, 7)

    entry = make_entry(**{CONF_FRAMES_PATH: str(frames)})
    assert await setup_entry(hass, entry)
    await hass.async_block_till_done(wait_background_tasks=True)

    assert frame_store.read_luma(frames)[slot] == 7


async def test_backfill_survives_an_unreadable_frame(
    hass: HomeAssistant, mock_fetch: AsyncMock, tmp_path
) -> None:
    """One corrupt file must not stall the backfill in a retry loop."""
    from custom_components.webcam_timelapse.const import CONF_FRAMES_PATH

    frames = tmp_path / "corrupt"
    frames.mkdir()
    frame_store.write_frame(frames, 1_785_585_600, b"not an image at all")

    entry = make_entry(**{CONF_FRAMES_PATH: str(frames)})
    assert await setup_entry(hass, entry)
    await hass.async_block_till_done(wait_background_tasks=True)

    # Recorded (as unusable) rather than left missing, so it is not retried.
    assert frame_store.read_luma(frames) == {1_785_585_600: 0}


async def test_a_storage_folder_inside_www_raises_a_repair(
    hass: HomeAssistant, mock_fetch: AsyncMock, tmp_path: Path
) -> None:
    """An entry saved before the forms refused www is flagged at setup."""
    # PHACC's config dir is shared by every test; setup writes frames here.
    hass.config.config_dir = str(tmp_path)
    public = hass.config.path("www", "webcam")
    entry = make_entry(**{CONF_FRAMES_PATH: public})
    assert await setup_entry(hass, entry)

    issue = ir.async_get(hass).async_get_issue(
        DOMAIN, f"frames_public_{entry.entry_id}"
    )
    assert issue is not None
    assert issue.translation_placeholders["path"] == public


async def test_the_default_storage_folder_raises_no_repair(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    entry = make_entry()
    assert await setup_entry(hass, entry)

    assert (
        ir.async_get(hass).async_get_issue(DOMAIN, f"frames_public_{entry.entry_id}")
        is None
    )


async def test_a_frame_named_in_the_future_does_not_expire_the_archive(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    """A clock that ran ahead must not push the retention window past now."""
    entry = make_entry(**{CONF_RETENTION_DAYS: 14})
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    now_slot = frame_store.slot_for(dt_util.utcnow().timestamp(), coordinator.step)
    expired = now_slot - 20 * 86400
    recent = now_slot - 2 * 86400
    future = now_slot + 365 * 86400
    for slot in (expired, recent, future):
        frame_store.write_frame(coordinator.frames_dir, slot, b"x")

    await coordinator.async_refresh()

    remaining = frame_store.scan_slots(coordinator.frames_dir)
    assert recent in remaining
    assert future in remaining
    assert expired not in remaining


async def test_a_second_camera_in_the_same_folder_does_not_start(
    hass: HomeAssistant, mock_fetch: AsyncMock, tmp_path: Path
) -> None:
    """Saved before the forms refused it: the older camera keeps the folder."""
    shared = str(tmp_path / "frames")
    older = make_entry(
        entry_id="01TESTENTRYID0000000000001",
        unique_id="one",
        **{CONF_FRAMES_PATH: shared},
    )
    newer = make_entry(
        entry_id="01TESTENTRYID0000000000002",
        unique_id="two",
        **{CONF_FRAMES_PATH: shared},
    )
    assert await setup_entry(hass, older)
    assert not await setup_entry(hass, newer)

    assert older.state is ConfigEntryState.LOADED
    assert newer.state is ConfigEntryState.SETUP_ERROR
