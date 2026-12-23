"""Getting the mat's controls to work, and keeping them working."""

from __future__ import annotations

import asyncio
import time
from types import SimpleNamespace

from homeassistant.const import STATE_OFF, STATE_ON
from homeassistant.helpers import issue_registry as ir

from custom_components.catmat import controls as controls_module
from custom_components.catmat import provisioning
from custom_components.catmat.const import DOMAIN
from custom_components.catmat.shared import async_get_broker

from .conftest import ADDRESS, bring_online, call, until

TOPIC = '"device/SK-PetPad-0100:00:5e:00:53:14/command"'
RENEW = [f"AT+MQTTUNSUB=0,{TOPIC}", f"AT+MQTTSUB=0,{TOPIC},1,1000"]


def _issue(hass, entry, key: str = "commands_not_armed"):
    return ir.async_get(hass).async_get_issue(DOMAIN, f"{key}_{entry.entry_id}")


async def test_a_deaf_mat_gets_its_controls_over_bluetooth(hass, entry, mat, ble_side) -> None:
    await mat.go_online(async_get_broker(hass).port)
    await until(lambda: entry.runtime_data.connected)
    mat.push_status()
    await until(lambda: hass.states.get("sensor.mat_connection").state == "enabling")
    assert hass.states.get("binary_sensor.mat_controls_ready").state == STATE_OFF

    await until(lambda: entry.runtime_data.controls.ready)
    assert hass.states.get("sensor.mat_connection").state == "online"
    assert hass.states.get("binary_sensor.mat_controls_ready").state == STATE_ON
    assert ble_side.visits == [[*RENEW, "AT+CWRECONNCFG=5,0", "AT+GMR"]]
    assert mat.commands() == []


async def test_the_module_is_set_up_once_and_then_only_subscribed(hass, entry, mat, ble_side) -> None:
    await bring_online(hass, entry, mat)
    assert entry.runtime_data.memory.data.radio == "1.0.2(esp32c2)"
    await mat.go_offline()
    await until(lambda: not entry.runtime_data.connected)
    await bring_online(hass, entry, mat)
    assert ble_side.visits[1:] == [RENEW]


async def test_a_mat_that_answers_needs_no_bluetooth(hass, entry, mat, ble_side) -> None:
    mat.always_listening = True
    await bring_online(hass, entry, mat)
    assert ble_side.visits == []


async def test_already_subscribed_does_not_count_as_success(hass, entry, mat, ble_side) -> None:
    """The mat's own subscription after a reconnect gets this reply, and its commands go nowhere."""
    ble_side.replies = ["ALREADY SUBSCRIBE\r\n"]
    await bring_online(hass, entry, mat)
    assert len(ble_side.visits) == 2


async def test_the_mats_own_reports_are_not_taken_for_answers(hass, entry, mat, ble_side) -> None:
    ble_side.fails = True
    await mat.go_online(async_get_broker(hass).port)
    await until(lambda: entry.runtime_data.connected)
    for _ in range(4):
        mat.push_status()
        await asyncio.sleep(0.7)
        assert not entry.runtime_data.controls.ready


async def test_waits_until_bluetooth_hears_the_mat(hass, entry, mat, ble_side) -> None:
    ble_side.visible = False
    await mat.go_online(async_get_broker(hass).port)
    await until(lambda: len(mat.received) >= 3)
    assert ble_side.visits == []
    ble_side.visible = True
    await until(lambda: entry.runtime_data.controls.ready)


async def test_blocked_controls_are_reported_until_they_work(hass, entry, mat, ble_side, monkeypatch) -> None:
    monkeypatch.setattr(controls_module, "BLOCKED_AFTER", 0.2)
    ble_side.fails = True
    await mat.go_online(async_get_broker(hass).port)
    mat.push_status()
    await until(lambda: hass.states.get("sensor.mat_connection").state == "no_controls")
    assert _issue(hass, entry) is not None
    ble_side.fails = False
    await until(lambda: hass.states.get("sensor.mat_connection").state == "online")
    assert _issue(hass, entry) is None


async def test_refresh_does_not_wait_for_the_next_attempt(hass, entry, mat, ble_side, monkeypatch) -> None:
    monkeypatch.setattr(controls_module, "RETRY_DELAYS", (60,))
    ble_side.fails = True
    await mat.go_online(async_get_broker(hass).port)
    mat.push_status()
    await until(lambda: len(ble_side.visits) == 1 and entry.runtime_data.talking)
    await asyncio.sleep(0.05)
    ble_side.fails = False
    await call(hass, "button", "press", entity_id="button.mat_refresh")
    await until(lambda: entry.runtime_data.controls.ready)


async def test_controls_that_stopped_working_come_back_and_the_command_with_them(hass, entry, mat, ble_side) -> None:
    await bring_online(hass, entry, mat)
    mat.listening = False  # the module stops passing messages on, and nothing says so
    await call(hass, "climate", "turn_on", entity_id="climate.mat")
    assert mat.running
    assert hass.states.get("climate.mat").state == "heat"
    assert mat.commands() == ["55AA010100CC"] * 2  # the first one was never heard
    assert len(ble_side.visits) == 2


async def test_controls_are_checked_without_anybody_using_them(hass, entry, mat, ble_side, monkeypatch) -> None:
    monkeypatch.setattr(controls_module, "HEALTH_EVERY", 0.2)
    await bring_online(hass, entry, mat)
    mat.listening = False
    await until(lambda: len(ble_side.visits) == 2 and entry.runtime_data.controls.ready)
    assert mat.commands() == []


async def test_a_firmware_that_does_not_answer_requests_is_still_usable(hass, entry, mat, ble_side, monkeypatch) -> None:
    await mat.go_online(async_get_broker(hass).port)
    monkeypatch.setattr(mat, "subscribe_over_bluetooth", lambda: None)
    mat.push_status()
    await until(lambda: entry.runtime_data.controls.ready)
    assert len(ble_side.visits) == 3


async def test_a_disconnect_ends_the_bluetooth_visit(hass, entry, mat, monkeypatch) -> None:
    started, cancelled = asyncio.Event(), asyncio.Event()

    async def slow_dialogue(*_args, **_kwargs):
        started.set()
        try:
            await asyncio.sleep(60)
        except asyncio.CancelledError:
            cancelled.set()
            raise

    monkeypatch.setattr(controls_module, "async_at_dialogue", slow_dialogue)
    await mat.go_online(async_get_broker(hass).port)
    await asyncio.wait_for(started.wait(), 3)
    await mat.go_offline()
    await asyncio.wait_for(cancelled.wait(), 3)


class BleClient:
    """A GATT client that answers AT lines at once, and knows whether another one was open at the same time."""

    open_now = 0
    most_open = 0

    def __init__(self, on_line=lambda line: None) -> None:
        self.lines: list[str] = []
        self.released = False
        self._on_line = on_line
        self.services = SimpleNamespace(get_characteristic=lambda _uuid: SimpleNamespace(max_write_without_response_size=244))
        BleClient.open_now += 1
        BleClient.most_open = max(BleClient.most_open, BleClient.open_now)

    async def start_notify(self, _uuid, callback) -> None:
        self._notify = callback

    async def stop_notify(self, _uuid) -> None:
        pass

    async def disconnect(self) -> None:
        self.released = True
        BleClient.open_now -= 1

    async def write_gatt_char(self, _uuid, data: bytes, response: bool = True) -> None:
        line = bytes(data).decode().strip()
        self.lines.append(line)
        self._on_line(line)
        await asyncio.sleep(0)
        self._notify(None, b'+MQTTSUB:OK,"t",1\r\n' if line.startswith("AT+MQTTSUB=") else b"OK\r\n")


async def test_the_bluetooth_visit_ends_with_the_last_answer(hass, entry, mat, fake_ble, monkeypatch) -> None:
    clients: list[BleClient] = []

    def connect() -> BleClient:
        clients.append(BleClient(lambda line: mat.subscribe_over_bluetooth() if line == RENEW[1] else None))
        return clients[-1]

    fake_ble(connect)
    monkeypatch.setattr(controls_module, "async_at_dialogue", provisioning.async_at_dialogue)
    start = time.monotonic()
    await bring_online(hass, entry, mat)
    assert time.monotonic() - start < 2.0  # the longest answer time is 5 s per line
    assert [client.lines[:2] for client in clients] == [RENEW]
    assert clients[0].released


async def test_bluetooth_visits_take_turns(hass, fake_ble, monkeypatch) -> None:
    monkeypatch.setattr(BleClient, "open_now", 0)
    monkeypatch.setattr(BleClient, "most_open", 0)
    fake_ble(BleClient)
    done = provisioning.protocol.has_ok_line
    await asyncio.gather(*(provisioning.async_at_dialogue(hass, ADDRESS, ["AT", "AT"], 1.0, done=done) for _ in range(3)))
    assert BleClient.most_open == 1
