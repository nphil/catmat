"""Schedule repeat, display unit, and how often to measure while the mat is off."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from dataclasses import dataclass

from homeassistant.components.select import SelectEntity, SelectEntityDescription
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity import EntityCategory
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import CatMatConfigEntry
from .const import DISPLAY_UNIT_OPTIONS, QUICK_LOOK_OPTIONS, SCHEDULE_REPEAT_OPTIONS
from .entity import CatMatEntity
from .mat import CatMatDevice
from .protocol import MatStatus

PARALLEL_UPDATES = 0


@dataclass(frozen=True, kw_only=True)
class CatMatSelectDescription(SelectEntityDescription):
    value_fn: Callable[[MatStatus], str]
    set_fn: Callable[[CatMatDevice, str], Awaitable[None]]


SELECTS = (
    CatMatSelectDescription(
        key="schedule_repeat",
        translation_key="schedule_repeat",
        entity_category=EntityCategory.CONFIG,
        options=SCHEDULE_REPEAT_OPTIONS,
        value_fn=lambda s: "daily" if s.schedule_daily else "once",
        set_fn=lambda d, option: d.async_set_schedule(daily=option == "daily"),
    ),
    CatMatSelectDescription(
        key="display_unit",
        translation_key="display_unit",
        entity_category=EntityCategory.CONFIG,
        options=DISPLAY_UNIT_OPTIONS,
        value_fn=lambda s: "fahrenheit" if s.fahrenheit else "celsius",
        set_fn=lambda d, option: d.async_set_fahrenheit(option == "fahrenheit"),
    ),
)


async def async_setup_entry(
    hass: HomeAssistant, entry: CatMatConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    async_add_entities(
        [*(CatMatSelect(entry.runtime_data, description) for description in SELECTS), CatMatQuickLook(entry.runtime_data)]
    )


class CatMatSelect(CatMatEntity, SelectEntity):
    entity_description: CatMatSelectDescription

    def __init__(self, device: CatMatDevice, description: CatMatSelectDescription) -> None:
        super().__init__(device, description.key)
        self.entity_description = description

    @property
    def current_option(self) -> str | None:
        return None if (status := self.status) is None else self.entity_description.value_fn(status)

    async def async_select_option(self, option: str) -> None:
        await self.entity_description.set_fn(self._device, option)


class CatMatQuickLook(CatMatEntity, SelectEntity):
    """The mat measures only while it is on. This lets Home Assistant switch it on for two seconds now and then."""

    _attr_entity_category = EntityCategory.CONFIG
    _attr_options = list(QUICK_LOOK_OPTIONS)

    def __init__(self, device: CatMatDevice) -> None:
        super().__init__(device, "quick_look")

    @property
    def available(self) -> bool:
        return True

    @property
    def current_option(self) -> str | None:
        minutes = self._device.memory.data.look_minutes
        return next((option for option, value in QUICK_LOOK_OPTIONS.items() if value == minutes), None)

    async def async_select_option(self, option: str) -> None:
        await self._device.async_set_look(QUICK_LOOK_OPTIONS[option])
