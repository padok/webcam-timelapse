"""When an entry captures at all: around the clock, or within active hours.

A camera that shows nothing at night — a ski slope, a beach, a shop
front — fills half its archive with black frames that cost disk, a
playback that drags through them, and an export that has to skip them.
Active hours leave those slots out at capture time instead.

The window is clock time at the home, read the same way as the capture
lights' window, so 22:00 to 06:00 runs across midnight.
"""

from __future__ import annotations

from collections.abc import Mapping
from datetime import datetime, time
from typing import Any

from homeassistant.util import dt as dt_util

from .const import (
    CONF_ACTIVE_END,
    CONF_ACTIVE_HOURS,
    CONF_ACTIVE_START,
    DEFAULT_ACTIVE_END,
    DEFAULT_ACTIVE_START,
)
from .lights import in_window


def active_window(config: Mapping[str, Any]) -> tuple[time, time] | None:
    """An entry's active hours as clock times, or None to capture always."""
    if not config.get(CONF_ACTIVE_HOURS):
        return None

    def _read(key: str, fallback: str) -> time:
        parsed = dt_util.parse_time(str(config.get(key) or ""))
        return parsed or time.fromisoformat(fallback)

    return (
        _read(CONF_ACTIVE_START, DEFAULT_ACTIVE_START),
        _read(CONF_ACTIVE_END, DEFAULT_ACTIVE_END),
    )


def is_active(window: tuple[time, time] | None, moment: datetime) -> bool:
    """Whether a capture tick at ``moment`` should save a frame.

    ``moment`` is the tick's own time, converted to the home's time zone,
    rather than "now": a tick that runs a few seconds late must still be
    judged by the slot it belongs to.
    """
    if window is None:
        return True
    return in_window(dt_util.as_local(moment).time(), *window)
