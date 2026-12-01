"""Active hours: which capture ticks save a frame, and which leave the slot empty."""

from __future__ import annotations

import datetime as dt
from unittest.mock import AsyncMock

import pytest
from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant

from custom_components.webcam_timelapse.const import (
    CONF_ACTIVE_END,
    CONF_ACTIVE_HOURS,
    CONF_ACTIVE_START,
)
from custom_components.webcam_timelapse.schedule import active_window, is_active

from .conftest import make_entry, setup_entry
from .test_coordinator import BASE, fire_tick


def test_off_means_always() -> None:
    assert active_window({}) is None
    assert (
        active_window({CONF_ACTIVE_HOURS: False, CONF_ACTIVE_START: "08:00:00"}) is None
    )
    assert is_active(None, BASE)


def test_reads_the_stored_clock_times() -> None:
    assert active_window(
        {
            CONF_ACTIVE_HOURS: True,
            CONF_ACTIVE_START: "07:30:00",
            CONF_ACTIVE_END: "19:00",
        }
    ) == (dt.time(7, 30), dt.time(19, 0))


def test_falls_back_to_the_defaults_for_an_unreadable_time() -> None:
    assert active_window(
        {CONF_ACTIVE_HOURS: True, CONF_ACTIVE_START: "", CONF_ACTIVE_END: "noon"}
    ) == (dt.time(6, 0), dt.time(22, 0))


@pytest.mark.parametrize(
    ("clock", "expected"),
    [
        ((5, 59), False),
        ((6, 0), True),
        ((21, 59), True),
        ((22, 0), False),
    ],
)
async def test_judges_the_tick_by_the_home_clock(
    hass: HomeAssistant, clock: tuple[int, int], expected: bool
) -> None:
    # 2026-08-01 is summer time in Vienna, UTC+2.
    await hass.config.async_set_time_zone("Europe/Vienna")
    window = (dt.time(6, 0), dt.time(22, 0))
    local = dt.datetime(2026, 8, 1, *clock, tzinfo=dt.UTC) - dt.timedelta(hours=2)
    assert is_active(window, local) is expected


async def test_a_window_across_midnight(hass: HomeAssistant) -> None:
    await hass.config.async_set_time_zone("UTC")
    window = (dt.time(22, 0), dt.time(6, 0))
    assert is_active(window, dt.datetime(2026, 8, 1, 23, 0, tzinfo=dt.UTC))
    assert is_active(window, dt.datetime(2026, 8, 1, 5, 50, tzinfo=dt.UTC))
    assert not is_active(window, dt.datetime(2026, 8, 1, 12, 0, tzinfo=dt.UTC))


async def test_ticks_outside_the_active_hours_capture_nothing(
    hass: HomeAssistant, mock_fetch: AsyncMock, freezer: FrozenDateTimeFactory
) -> None:
    await hass.config.async_set_time_zone("UTC")
    freezer.move_to(BASE)
    # BASE is 12:00 UTC: the 12:10 tick is before the window, 12:20 inside.
    entry = make_entry(
        **{
            CONF_ACTIVE_HOURS: True,
            CONF_ACTIVE_START: "12:15:00",
            CONF_ACTIVE_END: "13:00:00",
        }
    )
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    await fire_tick(hass, freezer, 10)
    mock_fetch.assert_not_called()
    assert coordinator.data["frame_count"] == 0
    # Not a pause: the camera is not reported as paused or offline.
    assert coordinator.data["paused"] is False

    await fire_tick(hass, freezer, 20)
    assert mock_fetch.call_count == 1
    assert coordinator.data["frame_count"] == 1
