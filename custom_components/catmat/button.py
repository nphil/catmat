"""Refresh button: ask the mat for a fresh status frame."""

from __future__ import annotations

from homeassistant.components.button import ButtonEntity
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
    async_add_entities([CatMatRefresh(entry.runtime_data)])


class CatMatRefresh(CatMatEntity, ButtonEntity):
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, device: CatMatDevice) -> None:
        super().__init__(device, "refresh")

    async def async_press(self) -> None:
        if not self._device.commands_ready:
            self._device.async_arm()  # also re-enables the controls if Bluetooth arming had failed
        await self._device.async_query()
