"""The disk-space rule in Home Assistant, on a made-up disk.

`disk_usage` is replaced, for the whole test, by a fake disk whose free
space is a fixed total less some other files less whatever the archives
hold right now. Deleting frames therefore frees space the way it would on
a real disk, and no test depends on the machine it runs on.
"""

from __future__ import annotations

import datetime as dt
from collections.abc import Iterator
from dataclasses import dataclass, field
from pathlib import Path
from unittest.mock import AsyncMock, patch

import pytest
from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import issue_registry as ir

from custom_components.webcam_timelapse import frame_store
from custom_components.webcam_timelapse.const import (
    CONF_LOW_DISK_ACTION,
    CONF_MAX_SIZE_GB,
    CONF_MIN_FREE_PERCENT,
    CONF_TOTAL_CAP_GB,
    DOMAIN,
    LOW_DISK_STOP,
)
from custom_components.webcam_timelapse.disk_guard import (
    ISSUE_PRUNED,
    ISSUE_STOPPED,
    DiskGuard,
    get_guard,
)
from custom_components.webcam_timelapse.disk_policy import GB

from .conftest import make_entry, setup_entry
from .test_config_flow import options_input
from .test_coordinator import fire_tick

# Noon UTC on 2026-08-10: today starts at midnight UTC, and the three days
# before it are the ones the rule may delete.
NOW = dt.datetime(2026, 8, 10, 12, 0, 0, tzinfo=dt.UTC)
DAY = 86400
FRAME = 1000  # bytes per stored frame
FRAMES_PER_DAY = 4


@dataclass
class FakeDisk:
    """A disk of ``total`` bytes with ``other`` bytes that are not frames."""

    total: int = 100_000
    other: int = 0
    dirs: list[Path] = field(default_factory=list)

    def usage(self, _path: Path) -> tuple[int, int]:
        used = sum(frame_store.disk_usage(d) for d in self.dirs)
        return self.total - self.other - used, self.total


@pytest.fixture
def disk() -> Iterator[FakeDisk]:
    fake = FakeDisk()
    with (
        patch("custom_components.webcam_timelapse.disk_guard.disk_usage", fake.usage),
        patch("custom_components.webcam_timelapse.coordinator.disk_usage", fake.usage),
    ):
        yield fake


def fill(frames_dir: Path, days: int) -> None:
    """``days`` days of frames ending today, FRAME bytes each."""
    today = int(dt.datetime(2026, 8, 10, tzinfo=dt.UTC).timestamp())
    for day in range(days):
        start = today - (days - 1 - day) * DAY
        for n in range(FRAMES_PER_DAY):
            frame_store.write_frame(frames_dir, start + n * 3600, b"x" * FRAME)


@pytest.fixture
async def two_cameras(
    hass: HomeAssistant,
    mock_fetch: AsyncMock,
    freezer: FrozenDateTimeFactory,
    disk: FakeDisk,
):
    """Two cameras with four days of frames each: 32 kB in all."""
    await hass.config.async_set_time_zone("UTC")
    freezer.move_to(NOW)
    first = make_entry(entry_id="01TESTENTRYID0000000000001", unique_id="one")
    second = make_entry(entry_id="01TESTENTRYID0000000000002", unique_id="two")
    assert await setup_entry(hass, first)
    assert await setup_entry(hass, second)
    disk.dirs = [first.runtime_data.frames_dir, second.runtime_data.frames_dir]
    for frames_dir in disk.dirs:
        fill(frames_dir, 4)
    # The rule is off by default; these tests run it at 15 %.
    guard_of(hass).settings[CONF_MIN_FREE_PERCENT] = 15.0
    return first, second


def remaining_days(frames_dir: Path) -> list[str]:
    return sorted(
        {
            dt.datetime.fromtimestamp(slot, dt.UTC).date().isoformat()
            for slot in frame_store.scan_slots(frames_dir)
        }
    )


def guard_of(hass: HomeAssistant) -> DiskGuard:
    guard = get_guard(hass)
    assert guard is not None
    return guard


async def test_off_by_default_measures_and_deletes_nothing(
    hass: HomeAssistant,
    mock_fetch: AsyncMock,
    freezer: FrozenDateTimeFactory,
    disk: FakeDisk,
) -> None:
    """An update must never start deleting footage on its own."""
    await hass.config.async_set_time_zone("UTC")
    freezer.move_to(NOW)
    entry = make_entry()
    assert await setup_entry(hass, entry)
    disk.dirs = [entry.runtime_data.frames_dir]
    fill(disk.dirs[0], 4)
    disk.other = 99_000  # all but full
    guard = guard_of(hass)

    with patch("custom_components.webcam_timelapse.disk_guard._archive") as measure:
        assert await guard.async_check() is None
    measure.assert_not_called()
    assert len(remaining_days(disk.dirs[0])) == 4
    assert not guard.capture_blocked


async def test_turning_the_rule_off_lifts_a_hold(
    hass: HomeAssistant, two_cameras, disk: FakeDisk
) -> None:
    guard = guard_of(hass)
    disk.other = 60_000
    await guard.async_update_settings({CONF_LOW_DISK_ACTION: LOW_DISK_STOP})
    assert guard.capture_blocked

    await guard.async_update_settings({CONF_MIN_FREE_PERCENT: 0})
    assert not guard.capture_blocked
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE_STOPPED) is None


async def test_room_to_spare_changes_nothing(
    hass: HomeAssistant, two_cameras, disk: FakeDisk
) -> None:
    disk.other = 10_000
    plan = await guard_of(hass).async_check()
    assert plan is not None and not plan.needed
    assert len(remaining_days(disk.dirs[0])) == 4


async def test_low_disk_deletes_the_oldest_day_from_every_camera(
    hass: HomeAssistant, two_cameras, disk: FakeDisk
) -> None:
    # 100 kB disk, 60 kB of other files and 32 kB of frames: 8 % free.
    # One day from both cameras frees 8 kB, which makes 16 %.
    disk.other = 60_000
    guard = guard_of(hass)
    plan = await guard.async_check()
    await hass.async_block_till_done()

    assert plan is not None and plan.needed and plan.satisfied
    assert plan.days == ["2026-08-07"]
    for frames_dir in disk.dirs:
        assert remaining_days(frames_dir) == ["2026-08-08", "2026-08-09", "2026-08-10"]
    issue = ir.async_get(hass).async_get_issue(DOMAIN, ISSUE_PRUNED)
    assert issue is not None
    assert issue.translation_placeholders["days"] == "2026-08-07"
    assert not guard.capture_blocked


async def test_never_deletes_today(
    hass: HomeAssistant, two_cameras, disk: FakeDisk
) -> None:
    disk.other = 90_000
    plan = await guard_of(hass).async_check()
    assert plan is not None and not plan.satisfied
    for frames_dir in disk.dirs:
        assert remaining_days(frames_dir) == ["2026-08-10"]


async def test_the_total_cap(hass: HomeAssistant, two_cameras, disk: FakeDisk) -> None:
    disk.total = 10**9
    # 32 kB of frames against a 25 kB cap: one day of both cameras goes.
    # Saving the settings runs the check straight away.
    await guard_of(hass).async_update_settings(
        {CONF_MIN_FREE_PERCENT: 0, CONF_TOTAL_CAP_GB: 25_000 / GB}
    )
    await hass.async_block_till_done()
    for frames_dir in disk.dirs:
        assert remaining_days(frames_dir) == ["2026-08-08", "2026-08-09", "2026-08-10"]


@pytest.mark.real_capture_schedule
async def test_stop_capture_holds_every_camera_until_there_is_room(
    hass: HomeAssistant,
    two_cameras,
    disk: FakeDisk,
    mock_fetch: AsyncMock,
    freezer: FrozenDateTimeFactory,
) -> None:
    guard = guard_of(hass)
    disk.other = 60_000
    await guard.async_update_settings({CONF_LOW_DISK_ACTION: LOW_DISK_STOP})

    assert guard.capture_blocked
    # Nothing deleted: stopping keeps every frame.
    assert len(remaining_days(disk.dirs[0])) == 4
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE_STOPPED) is not None

    calls = mock_fetch.call_count
    await fire_tick(hass, freezer, 10, second=0)
    await fire_tick(hass, freezer, 20, second=59)
    assert mock_fetch.call_count == calls

    # Room again: the hold lifts and the issue goes.
    disk.other = 0
    await guard.async_check()
    assert not guard.capture_blocked
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE_STOPPED) is None


async def test_the_rule_is_set_in_any_camera_options_and_stored_once(
    hass: HomeAssistant, two_cameras, disk: FakeDisk, mock_probe: AsyncMock
) -> None:
    first, second = two_cameras
    result = await hass.config_entries.options.async_init(first.entry_id)
    form = options_input()
    form["disk_space"] = {
        CONF_MIN_FREE_PERCENT: 20,
        CONF_TOTAL_CAP_GB: 500,
        CONF_LOW_DISK_ACTION: LOW_DISK_STOP,
    }
    result = await hass.config_entries.options.async_configure(result["flow_id"], form)
    await hass.async_block_till_done()

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert CONF_MIN_FREE_PERCENT not in first.options
    assert guard_of(hass).settings == {
        CONF_MIN_FREE_PERCENT: 20.0,
        CONF_TOTAL_CAP_GB: 500.0,
        CONF_LOW_DISK_ACTION: LOW_DISK_STOP,
    }
    # The other camera's form shows the same rule.
    result = await hass.config_entries.options.async_init(second.entry_id)
    section = next(
        value
        for key, value in result["data_schema"].schema.items()
        if key == "disk_space"
    )
    defaults = {str(key): key.default() for key in section.schema.schema}
    assert defaults[CONF_MIN_FREE_PERCENT] == 20.0


async def test_disk_free_sensor(
    hass: HomeAssistant, two_cameras, disk: FakeDisk
) -> None:
    first, _ = two_cameras
    # 100 kB less 18 kB other files and 32 kB of frames: 50 % free.
    disk.other = 18_000
    await first.runtime_data.async_refresh()
    await hass.async_block_till_done()
    state = next(
        s for s in hass.states.async_all("sensor") if s.entity_id.endswith("disk_free")
    )
    assert float(state.state) == 50.0
    assert state.attributes[CONF_MIN_FREE_PERCENT] == 15.0
    assert state.attributes["capture_stopped"] is False


async def test_a_camera_size_cap_drops_its_oldest_frames(
    hass: HomeAssistant,
    mock_fetch: AsyncMock,
    freezer: FrozenDateTimeFactory,
    disk: FakeDisk,
) -> None:
    freezer.move_to(NOW)
    entry = make_entry(**{CONF_MAX_SIZE_GB: 10_000 / GB})
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data
    fill(coordinator.frames_dir, 4)  # 16 kB against a 10 kB cap

    await coordinator.async_refresh()

    assert coordinator.data["frame_count"] == 10
    assert len(frame_store.scan_slots(coordinator.frames_dir)) == 10


def copy_every_frame(frames_dir: Path) -> None:
    """A 640 px copy of every frame, as large as the frame, as a card would leave."""
    for slot in frame_store.scan_slots(frames_dir):
        frame_store.write_sized(frames_dir, slot, 640, b"y" * FRAME)


async def test_a_camera_size_cap_counts_the_copies_with_their_frame(
    hass: HomeAssistant,
    mock_fetch: AsyncMock,
    freezer: FrozenDateTimeFactory,
    disk: FakeDisk,
) -> None:
    """Deleting a frame frees its copies too, so each frame counts twice here."""
    freezer.move_to(NOW)
    entry = make_entry(**{CONF_MAX_SIZE_GB: 10_000 / GB})
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data
    fill(coordinator.frames_dir, 4)  # 16 kB of frames and 16 kB of copies
    copy_every_frame(coordinator.frames_dir)

    await coordinator.async_refresh()

    kept = frame_store.scan_slots(coordinator.frames_dir)
    assert len(kept) == 5
    # No copy outlives its frame, and the cap holds.
    copies = frame_store.sized_path(coordinator.frames_dir, kept[0], 640).parent
    assert sorted(int(path.stem) for path in copies.iterdir()) == kept
    assert frame_store.disk_usage(coordinator.frames_dir) <= 10_000


async def test_the_total_cap_counts_the_copies_with_their_frame(
    hass: HomeAssistant, two_cameras, disk: FakeDisk
) -> None:
    for frames_dir in disk.dirs:
        copy_every_frame(frames_dir)
    disk.total = 10**9
    # 64 kB with the copies against a 25 kB cap: every day but today goes.
    await guard_of(hass).async_update_settings(
        {CONF_MIN_FREE_PERCENT: 0, CONF_TOTAL_CAP_GB: 25_000 / GB}
    )
    await hass.async_block_till_done()
    for frames_dir in disk.dirs:
        assert remaining_days(frames_dir) == ["2026-08-10"]
