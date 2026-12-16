"""Diagnostics download with secrets, the Wi-Fi name and MAC addresses removed."""

from __future__ import annotations

from dataclasses import asdict
from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.const import CONF_ADDRESS, CONF_PASSWORD
from homeassistant.core import HomeAssistant

from . import CatMatConfigEntry
from .const import (
    CONF_COMMAND_TOPIC,
    CONF_PASSWORD_MQTT,
    CONF_STATUS_TOPIC,
    CONF_USERNAME,
    CONF_WIFI_MAC,
)
from .shared import async_get_broker

TO_REDACT = {
    CONF_ADDRESS,
    CONF_PASSWORD,
    CONF_PASSWORD_MQTT,
    CONF_USERNAME,
    CONF_COMMAND_TOPIC,
    CONF_STATUS_TOPIC,
    CONF_WIFI_MAC,
    "ssid",
    "unique_id",
}


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: CatMatConfigEntry) -> dict[str, Any]:
    device = entry.runtime_data
    broker = async_get_broker(hass)
    status = device.status
    return {
        "entry": async_redact_data(
            {"data": dict(entry.data), "unique_id": entry.unique_id, "title": entry.title}, TO_REDACT
        ),
        "connected": device.connected,
        "frames_sent": device.frames_sent,
        "status": asdict(status) if status is not None else None,
        "broker": {
            "listening": broker.running if broker else False,
            "port": broker.port if broker else None,
            "sessions": broker.sessions if broker else 0,
            "registered_mats": len(broker.links) if broker else 0,
        },
    }
