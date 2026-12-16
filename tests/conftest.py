"""Shared fixtures: a loaded config entry with a real loopback broker, and a simulated mat."""

from __future__ import annotations

import asyncio
from collections.abc import AsyncIterator, Callable
import socket
from typing import Any

import pytest
from pytest_homeassistant.common import MockConfigEntry

from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util

from custom_components.catmat import mat as mat_module
from custom_components.catmat import provisioning
from custom_components.catmat.const import (
    CONF_BROKER_HOST,
    CONF_BROKER_PORT,
    CONF_COMMAND_TOPIC,
    CONF_NAME_BLE,
    CONF_PASSWORD_MQTT,
    CONF_STATUS_TOPIC,
    CONF_USERNAME,
    CONF_WIFI_MAC,
    DOMAIN,
)
from custom_components.catmat.shared import async_get_broker

from .fake_mqtt import FakeMat

ADDRESS = "AA:BB:CC:DD:EE:FF"
MAC = "00005e005314"


@pytest.fixture(autouse=True)
def _prevent_real_bluetooth(mock_bluetooth: None) -> None:
    """manifest.json depends on bluetooth_adapters; never probe real adapters."""


@pytest.fixture
def free_port() -> int:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


@pytest.fixture
def fast_commands(monkeypatch: pytest.MonkeyPatch) -> None:
    """No pause between frames, so command tests do not wait."""
    monkeypatch.setattr(mat_module, "COMMAND_GAP", 0)


class FakeArming:
    """Stands in for the Bluetooth `AT+MQTTSUB` dialogue that arms the mat's command path after each connect."""

    def __init__(self) -> None:
        self.calls: list[list[str]] = []
        self.fail = False

    async def __call__(
        self, hass: HomeAssistant, address: str, lines: list[str], wait: float, *, matchers: Any = None
    ) -> list[dict[str, str]]:
        self.calls.append(lines)
        if self.fail:
            raise provisioning.ProvisioningError("mat_not_found", "connect")
        return [{"sent": lines[0], "reply": "OK\r\n"}, {"sent": lines[1], "reply": '+MQTTSUB:OK,"t",1\r\n'}]


@pytest.fixture(autouse=True)
def arming(monkeypatch: pytest.MonkeyPatch) -> FakeArming:
    """No test reaches real Bluetooth: arming succeeds at once unless a test sets `arming.fail`."""
    fake = FakeArming()
    monkeypatch.setattr(mat_module, "async_at_dialogue", fake)
    monkeypatch.setattr(mat_module, "ARM_INITIAL_DELAY", 0)
    return fake


def make_entry(
    port: int, *, mac: str = MAC, address: str = ADDRESS, title: str = "Mat", password: str = "pw"
) -> MockConfigEntry:
    colon = ":".join(mac[i : i + 2] for i in range(0, 12, 2))
    return MockConfigEntry(
        domain=DOMAIN,
        minor_version=2,
        unique_id=address,
        title=title,
        data={
            "address": address,
            CONF_NAME_BLE: "SK-PetPad-01",
            CONF_WIFI_MAC: mac,
            CONF_USERNAME: f"catmat_{mac}",
            CONF_PASSWORD_MQTT: password,
            CONF_COMMAND_TOPIC: f"device/SK-PetPad-01{colon}/command",
            CONF_STATUS_TOPIC: f"device/SK-PetPad-01{colon}/status",
            CONF_BROKER_HOST: "127.0.0.1",
            CONF_BROKER_PORT: port,
        },
    )


@pytest.fixture
async def entry(hass: HomeAssistant, socket_enabled: None, fast_commands: None, free_port: int) -> AsyncIterator[MockConfigEntry]:
    """A loaded entry; the mat is not connected yet."""
    entry = make_entry(free_port)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    yield entry
    await hass.config_entries.async_unload(entry.entry_id)


@pytest.fixture
async def mat(hass: HomeAssistant, entry: MockConfigEntry) -> AsyncIterator[FakeMat]:
    fake = FakeMat(MAC, "pw")
    now = dt_util.now()
    fake.clock = (now.hour, now.minute)
    yield fake
    await fake.go_offline()


async def until(predicate: Callable[[], Any], timeout: float = 3.0) -> None:
    deadline = asyncio.get_running_loop().time() + timeout
    while not predicate():
        assert asyncio.get_running_loop().time() < deadline, "condition not reached in time"
        await asyncio.sleep(0.01)


async def bring_online(hass: HomeAssistant, entry: MockConfigEntry, mat: FakeMat) -> None:
    """Connect the simulated mat and wait for the first status frame to reach the entities."""
    await mat.go_online(async_get_broker(hass).port)
    await until(lambda: entry.runtime_data.status is not None)
    await hass.async_block_till_done()


@pytest.fixture
def fake_ble(monkeypatch: pytest.MonkeyPatch) -> Callable[..., Any]:
    """Patch the Bluetooth connection used by provisioning; returns the installer."""

    def install(client_factory: Callable[[], Any]) -> None:
        async def connect(hass: HomeAssistant, address: str) -> Any:
            return client_factory()

        monkeypatch.setattr(provisioning, "async_connect_client", connect)

    return install
