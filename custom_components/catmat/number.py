"""Timer, schedule duration and the four sleep-stage temperatures."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from dataclasses import dataclass

from homeassistant.components.number import (
    NumberDeviceClass,
    NumberEntity,
    NumberEntityDescription,
    NumberMode,
)
from homeassistant.const import UnitOfTemperature, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity import EntityCategory
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import CatMatConfigEntry
from .const import MAX_HOURS, MAX_STAGE_TEMP_C, MIN_HOURS, MIN_STAGE_TEMP_C
from .entity import CatMatEntity
from .mat import CatMatDevice
from .protocol import MatStatus

PARALLEL_UPDATES = 0


@dataclass(frozen=True, kw_only=True)
class CatMatNumberDescription(NumberEntityDescription):
    value_fn: Callable[[MatStatus], int | None]
    set_fn: Callable[[CatMatDevice, int], Awaitable[None]]


def _stage(index: int) -> CatMatNumberDescription:
    return CatMatNumberDescription(
        key=f"sleep_stage_{index + 1}",
        translation_key=f"sleep_stage_{index + 1}",
        entity_category=EntityCategory.CONFIG,
        device_class=NumberDeviceClass.TEMPERATURE,
        native_unit_of_measurement=UnitOfTemperature.CELSIUS,
        native_min_value=MIN_STAGE_TEMP_C,
        native_max_value=MAX_STAGE_TEMP_C,
        native_step=1,
        value_fn=lambda s: s.sleep_stages[index],
        set_fn=lambda d, v: d.async_set_sleep_stage(index, v),
    )


NUMBERS = (
    CatMatNumberDescription(
        key="timer",
        translation_key="timer",
        device_class=NumberDeviceClass.DURATION,
        native_unit_of_measurement=UnitOfTime.HOURS,
        native_min_value=MIN_HOURS,
        native_max_value=MAX_HOURS,
        native_step=1,
        # The mat reports hours and minutes; whole hours are what can be set. 00:00 = no timer.
        # Clamp < 1 h remaining (e.g. 0 h 45 min) to MIN_HOURS so the state stays within 1..23.
        value_fn=lambda s: max(MIN_HOURS, s.timer_hours) if s.timer_remaining_minutes else None,
        set_fn=lambda d, v: d.async_set_timer(v),
    ),
    CatMatNumberDescription(
        key="schedule_duration",
        translation_key="schedule_duration",
        entity_category=EntityCategory.CONFIG,
        device_class=NumberDeviceClass.DURATION,
        native_unit_of_measurement=UnitOfTime.HOURS,
        native_min_value=MIN_HOURS,
        native_max_value=MAX_HOURS,
        native_step=1,
        value_fn=lambda s: s.schedule_duration_hours or None,
        set_fn=lambda d, v: d.async_set_schedule(duration_hours=v),
    ),
    *(_stage(i) for i in range(4)),
)


async def async_setup_entry(
    hass: HomeAssistant, entry: CatMatConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    async_add_entities(CatMatNumber(entry.runtime_data, description) for description in NUMBERS)


class CatMatNumber(CatMatEntity, NumberEntity):
    entity_description: CatMatNumberDescription
    _attr_mode = NumberMode.BOX

    def __init__(self, device: CatMatDevice, description: CatMatNumberDescription) -> None:
        super().__init__(device, description.key)
        self.entity_description = description

    @property
    def native_value(self) -> float | None:
        return None if (status := self.status) is None else self.entity_description.value_fn(status)

    async def async_set_native_value(self, value: float) -> None:
        await self.entity_description.set_fn(self._device, round(value))
