"""Fast-heat, sleep-mode and schedule switches."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from typing import Any

from homeassistant.components.switch import SwitchEntity, SwitchEntityDescription
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity import EntityCategory
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import CatMatConfigEntry
from .entity import CatMatEntity
from .mat import CatMatDevice
from .protocol import MatStatus

PARALLEL_UPDATES = 0


@dataclass(frozen=True, kw_only=True)
class CatMatSwitchDescription(SwitchEntityDescription):
    value_fn: Callable[[MatStatus], bool]
    set_fn: Callable[[CatMatDevice, bool], Awaitable[None]]
    attributes_fn: Callable[[CatMatDevice], dict[str, Any]] | None = None


SWITCHES = (
    CatMatSwitchDescription(
        key="fast_heat",
        translation_key="fast_heat",
        value_fn=lambda s: s.fast_heat,
        set_fn=lambda d, on: d.async_set_fast_heat(on),
        attributes_fn=lambda d: {"returns_to": d.after_fast_heat},  # °C
    ),
    CatMatSwitchDescription(
        key="sleep_mode",
        translation_key="sleep_mode",
        value_fn=lambda s: s.sleep_mode,
        set_fn=lambda d, on: d.async_set_sleep_mode(on),
    ),
    CatMatSwitchDescription(
        key="schedule",
        translation_key="schedule",
        entity_category=EntityCategory.CONFIG,
        value_fn=lambda s: s.schedule_enabled,
        set_fn=lambda d, on: d.async_set_schedule(enabled=on),
    ),
)


async def async_setup_entry(
    hass: HomeAssistant, entry: CatMatConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    async_add_entities(CatMatSwitch(entry.runtime_data, description) for description in SWITCHES)


class CatMatSwitch(CatMatEntity, SwitchEntity):
    entity_description: CatMatSwitchDescription

    def __init__(self, device: CatMatDevice, description: CatMatSwitchDescription) -> None:
        super().__init__(device, description.key)
        self.entity_description = description

    @property
    def is_on(self) -> bool | None:
        return None if (status := self.status) is None else self.entity_description.value_fn(status)

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        attributes = self.entity_description.attributes_fn
        return attributes(self._device) if attributes else None

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.entity_description.set_fn(self._device, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.entity_description.set_fn(self._device, False)
