"""The mat as a climate entity: on/off, target and measured temperature."""

from __future__ import annotations

import asyncio
from typing import Any

from homeassistant.components.climate import (
    ATTR_HVAC_MODE,
    ClimateEntity,
    ClimateEntityFeature,
    HVACAction,
    HVACMode,
)
from homeassistant.const import ATTR_TEMPERATURE, UnitOfTemperature
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util.unit_conversion import TemperatureConverter

from . import CatMatConfigEntry
from .const import MAX_TEMP_C, MIN_TEMP_C
from .entity import CatMatEntity
from .mat import CatMatDevice

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant, entry: CatMatConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    async_add_entities([CatMatClimate(entry.runtime_data)])


class CatMatClimate(CatMatEntity, ClimateEntity):
    """Heating on/off (start/pause), target temperature and measured temperature, native °C."""

    _attr_name = None
    _attr_hvac_modes = [HVACMode.OFF, HVACMode.HEAT]
    _attr_supported_features = (
        ClimateEntityFeature.TARGET_TEMPERATURE | ClimateEntityFeature.TURN_ON | ClimateEntityFeature.TURN_OFF
    )
    _attr_native_temperature_unit = UnitOfTemperature.CELSIUS
    _attr_min_temp = MIN_TEMP_C
    _attr_max_temp = MAX_TEMP_C
    _attr_target_temperature_step = 1
    _attr_precision = 1

    def __init__(self, device: CatMatDevice) -> None:
        super().__init__(device, "mat")

    @property
    def hvac_mode(self) -> HVACMode | None:
        if (status := self.status) is None:
            return None
        return HVACMode.HEAT if status.running else HVACMode.OFF

    @property
    def hvac_action(self) -> HVACAction | None:
        """Heating while warming up to the target, idle while holding it."""
        if (status := self.status) is None:
            return None
        if not status.running:
            return HVACAction.OFF
        return HVACAction.HEATING if self._device.warming else HVACAction.IDLE

    @property
    def native_current_temperature(self) -> float | None:
        return self._device.temperature

    @property
    def native_target_temperature(self) -> float | None:
        return None if (status := self.status) is None else status.target_c

    async def async_set_hvac_mode(self, hvac_mode: HVACMode) -> None:
        await self._device.async_set_running(hvac_mode == HVACMode.HEAT)

    async def async_turn_on(self) -> None:
        await self._device.async_set_running(True)

    async def async_turn_off(self) -> None:
        await self._device.async_set_running(False)

    async def async_warm_up(self, temperature: float, hours: int) -> None:
        """The `catmat.warm_up` action. The temperature is in Home Assistant's unit."""
        unit = self.hass.config.units.temperature_unit
        celsius = TemperatureConverter.convert(temperature, unit, UnitOfTemperature.CELSIUS)
        await self._device.async_warm_up(round(celsius), hours)

    async def async_set_temperature(self, **kwargs: Any) -> None:
        changes = []
        if (temperature := kwargs.get(ATTR_TEMPERATURE)) is not None:
            changes.append(self._device.async_set_target(min(MAX_TEMP_C, max(MIN_TEMP_C, round(temperature)))))
        if (mode := kwargs.get(ATTR_HVAC_MODE)) is not None:
            changes.append(self.async_set_hvac_mode(HVACMode(mode)))
        await asyncio.gather(*changes)
