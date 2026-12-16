"""Base entity shared by every CatMat platform."""

from __future__ import annotations

from homeassistant.helpers.device_registry import (
    CONNECTION_BLUETOOTH,
    CONNECTION_NETWORK_MAC,
    DeviceInfo,
    format_mac,
)
from homeassistant.helpers.entity import Entity

from .const import CONF_WIFI_MAC, DOMAIN
from .mat import CatMatDevice
from .protocol import MatStatus


class CatMatEntity(Entity):
    """Push entity: written whenever the mat's state, optimistic overlay or link changes."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, device: CatMatDevice, key: str) -> None:
        self._device = device
        address = device.entry.unique_id or device.entry.entry_id
        self._attr_unique_id = f"{address}_{key}"
        self._attr_translation_key = key
        connections = {(CONNECTION_BLUETOOTH, address)}
        if wifi_mac := device.entry.data.get(CONF_WIFI_MAC):
            connections.add((CONNECTION_NETWORK_MAC, format_mac(wifi_mac)))
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, address)},
            connections=connections,
            manufacturer="DiroPet",
            model="PL45-45 heated cat mat",
            name=device.entry.title,
        )

    @property
    def available(self) -> bool:
        return self._device.connected

    @property
    def status(self) -> MatStatus | None:
        return self._device.state

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(self._device.async_add_listener(self.async_write_ha_state))
