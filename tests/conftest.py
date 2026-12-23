"""Shared fixtures: a loaded config entry with a real loopback broker, and a simulated mat."""

from __future__ import annotations

import asyncio
from collections.abc import AsyncIterator, Callable
from datetime import datetime, timedelta
import socket
import time
from types import SimpleNamespace
from typing import Any

import pytest
from pytest_homeassistant.common import MockConfigEntry, async_fire_time_changed

from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util

from custom_components.catmat import broker as broker_module
from custom_components.catmat import controls as controls_module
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
def _nothing_real(mock_bluetooth: None, hass_storage: dict[str, Any]) -> None:
    """No real Bluetooth adapter (manifest.json depends on bluetooth_adapters), and no files on disk."""


@pytest.fixture
def free_port() -> int:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


class FakeBluetooth:
    """The mat's Bluetooth side after setup: the dialogue that renews its subscription, and whether it is heard at all."""

    def __init__(self) -> None:
        self.mats: dict[str, FakeMat] = {}
        self.visits: list[list[str]] = []
        self.visible = True
        self.fails = False
        self.replies: list[str] = []  # to `AT+MQTTSUB`, before the normal one
        self.heard_seconds_ago: float | None = 1.0

    async def dialogue(self, hass: HomeAssistant, address: str, lines: list[str], wait: float, *, done: Any = None) -> list[dict[str, str]]:
        self.visits.append(lines)
        await asyncio.sleep(0)
        if self.fails or address not in self.mats:
            raise provisioning.ProvisioningError("mat_not_found", "connect")
        return [{"sent": line, "reply": self._answer(self.mats[address], line)} for line in lines]

    def _answer(self, mat: FakeMat, line: str) -> str:
        if line.startswith("AT+MQTTSUB="):
            if self.replies:
                return self.replies.pop(0)
            mat.subscribe_over_bluetooth()
            return f'+MQTTSUB:OK,"{mat.command_topic}",1\r\n'
        if line == "AT+GMR":
            return "AT version:2.2.0.0\r\nBin version:1.0.2(esp32c2)\r\n\r\nOK\r\n"
        return "OK\r\n"

    def last_service_info(self, hass: HomeAssistant, address: str, connectable: bool = True) -> Any:
        if self.heard_seconds_ago is None:
            return None
        return SimpleNamespace(time=mat_module.monotonic() - self.heard_seconds_ago, rssi=-60)


@pytest.fixture(autouse=True)
def ble_side(monkeypatch: pytest.MonkeyPatch) -> FakeBluetooth:
    """No test reaches real Bluetooth, and nobody waits as long as with the real mat."""
    fake = FakeBluetooth()
    monkeypatch.setattr(controls_module, "async_at_dialogue", fake.dialogue)
    monkeypatch.setattr(
        controls_module,
        "bluetooth",
        SimpleNamespace(async_ble_device_from_address=lambda hass, address, connectable: object() if fake.visible else None),
    )
    monkeypatch.setattr(mat_module, "bluetooth", SimpleNamespace(async_last_service_info=fake.last_service_info))
    for module, name, value in (
        (broker_module, "SUBACK_DELAY", 0),
        (controls_module, "QUIET", 2 * FakeMat.SETTLES_IN),
        (controls_module, "SUBSCRIBES_WITHIN", 0.5),
        (controls_module, "PROOF_TIMEOUT", 0.3),
        (controls_module, "RETRY_DELAYS", (0.05,)),
        (mat_module, "COMMAND_GAP", 0),
        (mat_module, "COMMAND_TIMEOUT", 5.0),
        (mat_module, "CONFIRM_WAITS", (0.3, 0.3)),
    ):
        monkeypatch.setattr(module, name, value)
    return fake


class Clock:
    """Lets the integration's own sense of time jump ahead."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass
        self.ahead = 0.0

    def now(self) -> float:
        return time.monotonic() + self.ahead

    async def jump(self, seconds: float, *, at_once: bool = False) -> None:
        """Pass the time in small steps, as in real life, or `at_once`, as when Home Assistant was stuck."""
        end = self.ahead + seconds
        while self.ahead < end:
            self.ahead = end if at_once else min(end, self.ahead + mat_module.TICK)
            async_fire_time_changed(self._hass, dt_util.utcnow() + timedelta(seconds=self.ahead))
            await self._hass.async_block_till_done()


class Wall:
    """The time of day Home Assistant sees: 14:00:10, until a test moves it."""

    def __init__(self) -> None:
        self.time = datetime(2026, 12, 23, 14, 0, 10, tzinfo=dt_util.get_default_time_zone())

    def now(self) -> datetime:
        return self.time


@pytest.fixture
def wall(hass: HomeAssistant, monkeypatch: pytest.MonkeyPatch) -> Wall:
    fake = Wall()
    monkeypatch.setattr(mat_module, "dt_util", SimpleNamespace(now=fake.now, parse_datetime=dt_util.parse_datetime))
    return fake


@pytest.fixture
def clock(hass: HomeAssistant, monkeypatch: pytest.MonkeyPatch) -> Clock:
    fake = Clock(hass)
    monkeypatch.setattr(mat_module, "monotonic", fake.now)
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
async def entry(hass: HomeAssistant, socket_enabled: None, free_port: int) -> AsyncIterator[MockConfigEntry]:
    """A loaded entry; the mat is not connected yet."""
    entry = make_entry(free_port)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    yield entry
    if hass.config_entries.async_get_entry(entry.entry_id) is not None:
        await hass.config_entries.async_unload(entry.entry_id)


@pytest.fixture
async def mat(hass: HomeAssistant, entry: MockConfigEntry, ble_side: FakeBluetooth) -> AsyncIterator[FakeMat]:
    fake = ble_side.mats[ADDRESS] = FakeMat(MAC, "pw")
    yield fake
    await fake.go_offline()
    assert fake.disturbed == 0  # in no test may the integration talk to a mat that is still settling in


class Deaf:
    """The controls do not work, on a connection that stays open, until `end`."""

    def __init__(self, entry: MockConfigEntry, mat: FakeMat, monkeypatch: pytest.MonkeyPatch) -> None:
        self._entry, self._mat = entry, mat
        mat.deaf_connections = 10**6
        monkeypatch.setattr(controls_module, "RECONNECTS", 0)
        monkeypatch.setattr(controls_module, "RETRY_DELAYS", (60,))

    async def connect(self, hass: HomeAssistant) -> None:
        await self._mat.go_online(async_get_broker(hass).port)
        self._mat.push_status()
        await until(lambda: self._entry.runtime_data.talking and self._mat.received)
        await asyncio.sleep(0.4)  # the first proof failed by now

    def end(self) -> None:
        self._entry.runtime_data.controls.hurry()


@pytest.fixture
def deaf(entry: MockConfigEntry, mat: FakeMat, monkeypatch: pytest.MonkeyPatch) -> Deaf:
    return Deaf(entry, mat, monkeypatch)


async def until(predicate: Callable[[], Any], timeout: float = 3.0) -> None:
    deadline = asyncio.get_running_loop().time() + timeout
    while not predicate():
        assert asyncio.get_running_loop().time() < deadline, "condition not reached in time"
        await asyncio.sleep(0.01)


async def call(hass: HomeAssistant, domain: str, service: str, **data: Any) -> None:
    await hass.services.async_call(domain, service, data, blocking=True)


async def bring_online(hass: HomeAssistant, entry: MockConfigEntry, mat: FakeMat) -> None:
    """Connect the simulated mat and wait until its controls work."""
    await mat.go_online(async_get_broker(hass).port)
    await until(lambda: entry.runtime_data.talking and entry.runtime_data.controls.ready)
    await hass.async_block_till_done()


@pytest.fixture
def fake_ble(monkeypatch: pytest.MonkeyPatch) -> Callable[..., Any]:
    """Patch the Bluetooth connection used by provisioning; returns the installer."""

    def install(client_factory: Callable[[], Any]) -> None:
        async def connect(hass: HomeAssistant, address: str) -> Any:
            return client_factory()

        monkeypatch.setattr(provisioning, "async_connect_client", connect)

    return install
