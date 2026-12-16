"""Schedule start time."""

from __future__ import annotations

from datetime import time

from homeassistant.components.time import TimeEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity import EntityCategory
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import CatMatConfigEntry
from .entity import CatMatEntity
from .mat import CatMatDevice

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant, entry: CatMatConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    async_add_entities([CatMatScheduleStart(entry.runtime_data)])


class CatMatScheduleStart(CatMatEntity, TimeEntity):
    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, device: CatMatDevice) -> None:
        super().__init__(device, "schedule_start")

    @property
    def native_value(self) -> time | None:
        return None if (status := self.status) is None else status.schedule_start

    async def async_set_value(self, value: time) -> None:
        await self._device.async_set_schedule(start=value)
