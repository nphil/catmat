"""Is the mat talking to Home Assistant, and do its controls work?"""

from __future__ import annotations

from homeassistant.components.binary_sensor import BinarySensorDeviceClass, BinarySensorEntity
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
    async_add_entities([CatMatConnected(entry.runtime_data), CatMatControlsReady(entry.runtime_data)])


class CatMatConnected(CatMatEntity, BinarySensorEntity):
    _attr_device_class = BinarySensorDeviceClass.CONNECTIVITY
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, device: CatMatDevice) -> None:
        super().__init__(device, "connected")

    @property
    def available(self) -> bool:
        return True  # it is the availability: "off" means offline, never "unavailable"

    @property
    def is_on(self) -> bool:
        return self._device.talking


class CatMatControlsReady(CatMatEntity, BinarySensorEntity):
    """Commands reach the heater: the mat answered a status request (see controls.py)."""

    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, device: CatMatDevice) -> None:
        super().__init__(device, "controls_ready")

    @property
    def is_on(self) -> bool:
        return self._device.controls.ready
