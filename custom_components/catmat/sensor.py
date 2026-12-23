"""Measured temperature, time left, how the mat is reached, and its last power cut."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime
from typing import Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.const import EntityCategory, UnitOfTemperature, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util import dt as dt_util

from . import CatMatConfigEntry
from .const import Connection
from .entity import CatMatEntity
from .mat import CatMatDevice

PARALLEL_UPDATES = 0


@dataclass(frozen=True, kw_only=True)
class CatMatSensorDescription(SensorEntityDescription):
    value_fn: Callable[[CatMatDevice], int | str | datetime | None]
    attributes_fn: Callable[[CatMatDevice], dict[str, Any]] | None = None
    # Says something about a mat that is not there, so it is never unavailable itself.
    about_absence: bool = False


def _last_power_cut(device: CatMatDevice) -> datetime | None:
    moment = device.memory.data.power_cut
    return dt_util.parse_datetime(moment) if moment else None


SENSORS = (
    CatMatSensorDescription(
        key="timer_remaining",
        translation_key="timer_remaining",
        device_class=SensorDeviceClass.DURATION,
        native_unit_of_measurement=UnitOfTime.MINUTES,
        value_fn=lambda d: d.minutes_left,
    ),
    CatMatSensorDescription(
        key="temperature",
        translation_key="temperature",
        device_class=SensorDeviceClass.TEMPERATURE,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfTemperature.CELSIUS,
        suggested_display_precision=0,
        value_fn=lambda d: d.temperature,
        attributes_fn=lambda d: {"measured_at": d.measured_at and d.measured_at.isoformat(timespec="seconds")},
    ),
    CatMatSensorDescription(
        key="connection",
        translation_key="connection",
        entity_category=EntityCategory.DIAGNOSTIC,
        device_class=SensorDeviceClass.ENUM,
        options=list(Connection),
        value_fn=lambda d: d.connection,
        about_absence=True,
    ),
    CatMatSensorDescription(
        key="last_power_cut",
        translation_key="last_power_cut",
        entity_category=EntityCategory.DIAGNOSTIC,
        device_class=SensorDeviceClass.TIMESTAMP,
        value_fn=_last_power_cut,
        attributes_fn=lambda d: {
            "power_back": d.memory.data.power_back,
            "settings_restored": d.memory.data.restored,
        },
        about_absence=True,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant, entry: CatMatConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    async_add_entities(CatMatSensor(entry.runtime_data, description) for description in SENSORS)


class CatMatSensor(CatMatEntity, SensorEntity):
    entity_description: CatMatSensorDescription

    def __init__(self, device: CatMatDevice, description: CatMatSensorDescription) -> None:
        super().__init__(device, description.key)
        self.entity_description = description

    @property
    def available(self) -> bool:
        return self.entity_description.about_absence or super().available

    @property
    def native_value(self) -> int | str | datetime | None:
        return self.entity_description.value_fn(self._device)

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        attributes = self.entity_description.attributes_fn
        return attributes(self._device) if attributes and self.native_value is not None else None
