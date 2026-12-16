"""Timer-remaining sensor."""

from __future__ import annotations

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.const import UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import CatMatConfigEntry
from .entity import CatMatEntity
from .mat import CatMatDevice

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant, entry: CatMatConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    async_add_entities([CatMatTimerRemaining(entry.runtime_data)])


class CatMatTimerRemaining(CatMatEntity, SensorEntity):
    """The timer the mat reports (status bytes 9:10), in minutes; unknown when it reports 00:00."""

    _attr_device_class = SensorDeviceClass.DURATION
    _attr_native_unit_of_measurement = UnitOfTime.MINUTES

    def __init__(self, device: CatMatDevice) -> None:
        super().__init__(device, "timer_remaining")

    @property
    def native_value(self) -> int | None:
        return None if (status := self.status) is None else status.timer_remaining_minutes
