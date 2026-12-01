"""Sensor platform for Webcam Timelapse."""

from __future__ import annotations

import datetime as dt

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorStateClass,
)
from homeassistant.const import PERCENTAGE, EntityCategory, UnitOfInformation
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import CONF_LOW_DISK_ACTION, CONF_MIN_FREE_PERCENT, CONF_TOTAL_CAP_GB
from .coordinator import WebcamTimelapseConfigEntry
from .disk_guard import get_guard
from .entity import WebcamTimelapseEntity

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: WebcamTimelapseConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up sensor entities from a config entry."""
    coordinator = entry.runtime_data
    async_add_entities(
        [
            LastCaptureSensor(coordinator, entry),
            FrameCountSensor(coordinator, entry),
            StorageUsedSensor(coordinator, entry),
            DiskFreeSensor(coordinator, entry),
        ]
    )


class LastCaptureSensor(WebcamTimelapseEntity, SensorEntity):
    """When the newest stored frame was taken.

    Also the human-readable counterpart to the archive's epoch-integer
    filenames: the files are named for machine determinism, and this is
    where a person reads the time instead.
    """

    _translation_key = "last_capture"
    _unique_key = "last_capture"
    _attr_device_class = SensorDeviceClass.TIMESTAMP

    @property
    def native_value(self) -> dt.datetime | None:
        """Return the newest frame's slot as an aware datetime."""
        newest = (self.coordinator.data or {}).get("newest_slot")
        if newest is None:
            return None
        return dt.datetime.fromtimestamp(newest, tz=dt.UTC)


class FrameCountSensor(WebcamTimelapseEntity, SensorEntity):
    """How many frames are currently archived."""

    _translation_key = "frame_count"
    _unique_key = "frame_count"
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = "frames"

    @property
    def native_value(self) -> int | None:
        """Return the archived frame count."""
        return (self.coordinator.data or {}).get("frame_count")


class StorageUsedSensor(WebcamTimelapseEntity, SensorEntity):
    """Disk occupied by the archive.

    Reported in bytes with a suggested display unit rather than
    pre-divided, so HA owns the unit conversion and the user can override
    it per entity.
    """

    _translation_key = "storage_used"
    _unique_key = "storage_used"
    _attr_device_class = SensorDeviceClass.DATA_SIZE
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = UnitOfInformation.BYTES
    _attr_suggested_unit_of_measurement = UnitOfInformation.MEGABYTES
    _attr_suggested_display_precision = 1
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    @property
    def native_value(self) -> int | None:
        """Return bytes occupied by stored frames."""
        return (self.coordinator.data or {}).get("bytes_used")


class DiskFreeSensor(WebcamTimelapseEntity, SensorEntity):
    """Free share of the disk the archive is on, and what the rule does.

    The attributes carry the disk-space rule (shared by every camera) and
    whether it is holding captures right now, so an automation or a
    dashboard can say why a camera has stopped recording.
    """

    _translation_key = "disk_free"
    _unique_key = "disk_free"
    _attr_native_unit_of_measurement = PERCENTAGE
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_suggested_display_precision = 1
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    @property
    def native_value(self) -> float | None:
        """Return the free share of the archive's disk."""
        return (self.coordinator.data or {}).get("disk_free_percent")

    @property
    def extra_state_attributes(self) -> dict[str, object]:
        """The rule across all cameras, and whether it holds captures."""
        guard = get_guard(self.hass)
        if guard is None:
            return {}
        return {
            CONF_MIN_FREE_PERCENT: guard.settings[CONF_MIN_FREE_PERCENT],
            CONF_TOTAL_CAP_GB: guard.settings[CONF_TOTAL_CAP_GB],
            CONF_LOW_DISK_ACTION: guard.settings[CONF_LOW_DISK_ACTION],
            "capture_stopped": guard.capture_blocked,
        }
