"""What every CatMat entity shares."""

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
    """Push entity: written when something the mat's entities show has changed.

    Available while there is a report to show, so a short Wi-Fi drop leaves no gap (docs/contract.md).
    """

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
            sw_version=device.memory.data.radio or None,
        )

    @property
    def available(self) -> bool:
        return self._device.status is not None

    @property
    def status(self) -> MatStatus | None:
        return self._device.view

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(self._device.async_add_listener(self.async_write_ha_state))
