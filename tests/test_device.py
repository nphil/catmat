"""The integration end to end: a simulated mat on a real loopback MQTT connection drives real entities."""

from __future__ import annotations

import asyncio
from datetime import timedelta
import logging
import socket
import time as pytime
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

import pytest
from pytest_homeassistant.common import MockConfigEntry, async_fire_time_changed

from homeassistant.components.diagnostics import REDACTED
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import STATE_OFF, STATE_ON, STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import device_registry as dr, entity_registry as er, issue_registry as ir
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util

from custom_components.catmat import mat as mat_module
from custom_components.catmat import provisioning
from custom_components.catmat.const import DOMAIN, VERSION
from custom_components.catmat.diagnostics import async_get_config_entry_diagnostics
from custom_components.catmat.shared import async_get_broker

from .conftest import ADDRESS, MAC, bring_online, make_entry, until
from .fake_mqtt import FakeMat, _packet

QUERY = "55AA070000CC"

ALL_ENTITIES = {
    "climate.mat",
    "switch.mat_fast_heat",
    "switch.mat_sleep_mode",
    "switch.mat_schedule",
    "number.mat_timer",
    "number.mat_schedule_duration",
    "number.mat_sleep_stage_1",
    "number.mat_sleep_stage_2",
    "number.mat_sleep_stage_3",
    "number.mat_sleep_stage_4",
    "sensor.mat_timer_remaining",
    "time.mat_schedule_start",
    "select.mat_schedule_repeat",
    "select.mat_display_unit",
    "binary_sensor.mat_connected",
    "binary_sensor.mat_controls_ready",
    "button.mat_refresh",
}


async def _call(hass: HomeAssistant, domain: str, service: str, **data) -> None:
    await hass.services.async_call(domain, service, data, blocking=True)


async def _sent(mat: FakeMat, count: int = 1) -> list[str]:
    await until(lambda: len(mat.commands()) >= count)
    return mat.commands()


async def _fire(hass: HomeAssistant, seconds: float) -> None:
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=seconds))
    await hass.async_block_till_done()


# -- loading and availability --------------------------------------------------------------------


async def test_entities_exist_and_are_unavailable_until_the_mat_connects(hass, entry) -> None:
    assert entry.state is ConfigEntryState.LOADED
    assert set(hass.states.async_entity_ids()) == ALL_ENTITIES
    for entity_id in ALL_ENTITIES - {"binary_sensor.mat_connected"}:
        assert hass.states.get(entity_id).state == STATE_UNAVAILABLE, entity_id
    assert hass.states.get("binary_sensor.mat_connected").state == STATE_OFF


async def test_device_registry_entry(hass, entry) -> None:
    device = dr.async_get(hass).async_get_device_by_identifier((DOMAIN, ADDRESS), entry.entry_id)
    assert device is not None
    assert (device.manufacturer, device.model) == ("DiroPet", "PL45-45 heated cat mat")
    assert (dr.CONNECTION_BLUETOOTH, ADDRESS) in device.connections
    assert (dr.CONNECTION_NETWORK_MAC, "00:00:5e:00:53:14") in device.connections


async def test_translation_keys_are_what_the_card_looks_up(hass, entry) -> None:
    keys = {e.translation_key for e in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)}
    assert keys == {
        "mat", "fast_heat", "sleep_mode", "schedule", "timer", "timer_remaining", "schedule_start",
        "schedule_duration", "schedule_repeat", "sleep_stage_1", "sleep_stage_2", "sleep_stage_3",
        "sleep_stage_4", "display_unit", "connected", "controls_ready", "refresh",
    }  # fmt: skip


async def test_connect_shows_state_and_sends_only_the_query(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    assert [f.hex().upper() for f in mat.received] == [QUERY]
    assert mat.commands() == []

    climate = hass.states.get("climate.mat")
    assert climate.state == "off"
    assert climate.attributes["temperature"] == 40
    assert climate.attributes["current_temperature"] == 25
    assert climate.attributes["hvac_action"] == "off"
    assert climate.attributes["min_temp"] == 27 and climate.attributes["max_temp"] == 55
    assert hass.states.get("switch.mat_fast_heat").state == STATE_OFF
    assert hass.states.get("binary_sensor.mat_connected").state == STATE_ON
    assert hass.states.get("sensor.mat_timer_remaining").state == STATE_UNKNOWN
    assert hass.states.get("number.mat_timer").state == STATE_UNKNOWN
    assert hass.states.get("time.mat_schedule_start").state == "22:00:00"
    assert hass.states.get("number.mat_schedule_duration").state == "8"
    assert hass.states.get("select.mat_schedule_repeat").state == "daily"
    assert hass.states.get("select.mat_display_unit").state == "celsius"
    assert [hass.states.get(f"number.mat_sleep_stage_{i}").state for i in (1, 2, 3, 4)] == ["50", "45", "40", "35"]


async def test_mat_does_not_start_heating_on_connect_or_reconnect(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await mat.go_offline()
    await until(lambda: not entry.runtime_data.connected)
    again = FakeMat(MAC, "pw")
    now = dt_util.now()
    again.clock = (now.hour, now.minute)
    try:
        await bring_online(hass, entry, again)
        assert [f.hex().upper() for f in again.received] == [QUERY]
    finally:
        await again.go_offline()


async def test_no_query_until_the_mat_has_subscribed(hass, entry, mat) -> None:
    await mat.go_online(async_get_broker(hass).port, subscribe=False)
    await until(lambda: entry.runtime_data.connected)
    await asyncio.sleep(0.2)
    assert mat.received == []
    assert hass.states.get("binary_sensor.mat_connected").state == STATE_ON
    mat.send(_packet(0x82, b"\x00\x07" + len(mat.command_topic).to_bytes(2, "big") + mat.command_topic.encode() + b"\x01"))
    await until(lambda: len(mat.received) == 1)
    assert mat.received[0].hex().upper() == QUERY


async def test_mat_not_subscribed_raises_a_repair_issue_until_it_subscribes(hass, entry, mat) -> None:
    await mat.go_online(async_get_broker(hass).port, subscribe=False)
    await until(lambda: entry.runtime_data.connected)
    issue_id = f"not_subscribed_{entry.entry_id}"
    await _fire(hass, 31)
    assert ir.async_get(hass).async_get_issue(DOMAIN, issue_id) is not None
    mat.send(_packet(0x82, b"\x00\x07" + len(mat.command_topic).to_bytes(2, "big") + mat.command_topic.encode() + b"\x01"))
    await until(lambda: ir.async_get(hass).async_get_issue(DOMAIN, issue_id) is None)


async def test_entry_from_0_1_moves_to_vendor_shaped_topics(hass, socket_enabled, free_port) -> None:
    old = make_entry(free_port)
    data = {**old.data, "command_topic": f"catmat/{MAC}/command", "status_topic": f"catmat/{MAC}/status"}
    old = MockConfigEntry(domain=DOMAIN, unique_id=ADDRESS, title="Mat", data=data, minor_version=1)
    old.add_to_hass(hass)
    assert await hass.config_entries.async_setup(old.entry_id)
    await hass.async_block_till_done()
    assert old.minor_version == 2
    assert old.data["command_topic"] == "device/SK-PetPad-0100:00:5e:00:53:14/command"
    assert old.data["status_topic"] == "device/SK-PetPad-0100:00:5e:00:53:14/status"
    await hass.config_entries.async_unload(old.entry_id)


async def test_each_connect_arms_the_command_path_over_bluetooth(hass, entry, mat, arming) -> None:
    await bring_online(hass, entry, mat)
    await until(lambda: entry.runtime_data.commands_ready)
    topic = '"device/SK-PetPad-0100:00:5e:00:53:14/command"'
    assert arming.calls == [[f"AT+MQTTUNSUB=0,{topic}", f"AT+MQTTSUB=0,{topic},1,1000"]]
    await hass.async_block_till_done()
    assert hass.states.get("binary_sensor.mat_controls_ready").state == STATE_ON
    # a reconnect loses the armed state and arms again
    await mat.go_offline()
    await until(lambda: not entry.runtime_data.connected)
    assert not entry.runtime_data.commands_ready
    again = FakeMat(MAC, "pw")
    await bring_online(hass, entry, again)
    await until(lambda: len(arming.calls) == 2 and entry.runtime_data.commands_ready)
    await again.go_offline()


async def test_arming_failure_raises_a_repair_issue_and_refresh_retries(hass, entry, mat, arming, monkeypatch) -> None:
    monkeypatch.setattr(mat_module, "ARM_RETRY_DELAYS", (0, 0, 0, 0, 0))
    arming.fail = True
    await bring_online(hass, entry, mat)
    issue_id = f"commands_not_armed_{entry.entry_id}"
    await until(lambda: ir.async_get(hass).async_get_issue(DOMAIN, issue_id) is not None)
    assert len(arming.calls) == len(mat_module.ARM_RETRY_DELAYS) + 1
    assert not entry.runtime_data.commands_ready
    arming.fail = False
    await _call(hass, "button", "press", entity_id="button.mat_refresh")
    await until(lambda: entry.runtime_data.commands_ready)
    assert ir.async_get(hass).async_get_issue(DOMAIN, issue_id) is None


async def test_ble_arming_returns_immediately_on_expected_replies(hass, entry, mat, fake_ble, monkeypatch) -> None:
    """BLE arming uses early-return matchers instead of sleeping the full ARM_WAIT per line."""

    class FastArmBle:
        def __init__(self) -> None:
            self.lines: list[str] = []
            self.disconnected = False
            self.notify_stopped = False
            self._cb = None
            self.services = SimpleNamespace(
                get_characteristic=lambda _uuid: SimpleNamespace(max_write_without_response_size=244)
            )

        async def start_notify(self, _uuid, callback) -> None:
            self._cb = callback

        async def stop_notify(self, _uuid) -> None:
            self.notify_stopped = True

        async def disconnect(self) -> None:
            self.disconnected = True

        async def write_gatt_char(self, _uuid, data: bytes, response: bool = True) -> None:
            line = bytes(data).decode().strip()
            self.lines.append(line)
            if line.startswith("AT+MQTTUNSUB="):
                self._cb(None, b"OK\r\n")
            elif line.startswith("AT+MQTTSUB="):
                self._cb(None, b'+MQTTSUB:OK,"t",1\r\n')

    ble = FastArmBle()
    fake_ble(lambda: ble)
    monkeypatch.setattr(mat_module, "async_at_dialogue", provisioning.async_at_dialogue)
    monkeypatch.setattr(mat_module, "ARM_WAIT", 5.0)

    start = pytime.monotonic()
    await bring_online(hass, entry, mat)
    await until(lambda: entry.runtime_data.commands_ready)
    elapsed = pytime.monotonic() - start

    assert elapsed < 1.0, f"arming waited {elapsed:.2f}s instead of returning early"
    assert len(ble.lines) == 2
    assert ble.lines[0].startswith("AT+MQTTUNSUB=0,")
    assert ble.lines[1].startswith("AT+MQTTSUB=0,")
    assert ble.disconnected and ble.notify_stopped


async def test_arming_task_is_cancelled_on_disconnect(hass, entry, mat, monkeypatch) -> None:
    started = asyncio.Event()
    cancelled = asyncio.Event()

    async def slow_dialogue(*_args, **_kwargs):
        started.set()
        try:
            await asyncio.sleep(60)
        except asyncio.CancelledError:
            cancelled.set()
            raise

    monkeypatch.setattr(mat_module, "async_at_dialogue", slow_dialogue)
    await bring_online(hass, entry, mat)
    await asyncio.wait_for(started.wait(), timeout=2.0)
    await mat.go_offline()
    await asyncio.wait_for(cancelled.wait(), timeout=2.0)
    assert entry.runtime_data._arm_task is None


async def test_going_offline_makes_everything_unavailable(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await mat.go_offline()
    await until(lambda: hass.states.get("climate.mat").state == STATE_UNAVAILABLE)
    assert hass.states.get("binary_sensor.mat_connected").state == STATE_OFF
    assert hass.states.get("switch.mat_fast_heat").state == STATE_UNAVAILABLE
    with pytest.raises(HomeAssistantError) as err:
        await entry.runtime_data.async_set_running(True)  # the service layer skips unavailable entities
    assert err.value.translation_key == "not_connected"
    await _call(hass, "climate", "turn_on", entity_id="climate.mat")  # silently skipped, nothing is queued
    assert mat.commands() == []


async def test_reconnect_does_not_show_stale_state(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    mat.reply_to_query = False
    await mat.go_offline()
    await until(lambda: not entry.runtime_data.connected)
    fresh = FakeMat(MAC, "pw")
    fresh.reply_to_query = False
    await fresh.go_online(async_get_broker(hass).port)
    try:
        await until(lambda: entry.runtime_data.connected)
        assert entry.runtime_data.status is None
        state = hass.states.get("climate.mat")
        assert state.state == STATE_UNKNOWN and state.attributes.get("temperature") is None
    finally:
        await fresh.go_offline()


# -- commands -----------------------------------------------------------------------------------


async def test_climate_controls(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await _call(hass, "climate", "turn_on", entity_id="climate.mat")
    assert await _sent(mat) == ["55AA010100CC"]
    assert hass.states.get("climate.mat").state == "heat"  # optimistic, before the mat confirms
    assert hass.states.get("climate.mat").attributes["hvac_action"] == "heating"

    await _call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=42)
    assert (await _sent(mat, 2))[1] == "55AA022A00CC"
    assert hass.states.get("climate.mat").attributes["temperature"] == 42

    await _call(hass, "climate", "turn_off", entity_id="climate.mat")
    assert (await _sent(mat, 3))[2] == "55AA010000CC"
    await _call(hass, "climate", "set_hvac_mode", entity_id="climate.mat", hvac_mode="heat")
    assert (await _sent(mat, 4))[3] == "55AA010100CC"


async def test_hvac_action_reflects_heating_idle_and_off(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    assert hass.states.get("climate.mat").attributes["hvac_action"] == "off"

    mat.running, mat.target, mat.measured = True, 40, 35
    mat.push_status()
    await until(lambda: hass.states.get("climate.mat").attributes["hvac_action"] == "heating")

    mat.measured = 40
    mat.push_status()
    await until(lambda: hass.states.get("climate.mat").attributes["hvac_action"] == "idle")

    mat.measured = 42
    mat.push_status()
    await until(lambda: hass.states.get("climate.mat").attributes["current_temperature"] == 42)
    assert hass.states.get("climate.mat").attributes["hvac_action"] == "idle"

    mat.running = False
    mat.push_status()
    await until(lambda: hass.states.get("climate.mat").attributes["hvac_action"] == "off")


async def test_set_temperature_out_of_range_is_rejected(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    with pytest.raises(Exception):  # noqa: B017 - schema validation or ServiceValidationError, both are fine
        await _call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=80)
    assert mat.commands() == []


async def test_set_temperature_with_hvac_mode_sends_both(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await _call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=38, hvac_mode="heat")
    assert sorted(await _sent(mat, 2)) == ["55AA010100CC", "55AA022600CC"]


async def test_switches(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await _call(hass, "switch", "turn_on", entity_id="switch.mat_fast_heat")
    await _call(hass, "switch", "turn_on", entity_id="switch.mat_sleep_mode")
    await _call(hass, "switch", "turn_on", entity_id="switch.mat_schedule")
    await _call(hass, "switch", "turn_off", entity_id="switch.mat_fast_heat")
    assert await _sent(mat, 4) == [
        "55AA040100CC",
        "55AA060100CC",
        "55AA081600080001" "01CC",  # schedule enabled; start/duration/repeat re-sent as the mat reported them
        "55AA040000CC",
    ]
    assert hass.states.get("switch.mat_sleep_mode").state == STATE_ON
    assert hass.states.get("switch.mat_schedule").state == STATE_ON


async def test_timer_and_remaining_time(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await _call(hass, "number", "set_value", entity_id="number.mat_timer", value=5)
    assert await _sent(mat) == ["55AA050500CC"]
    assert hass.states.get("number.mat_timer").state == "5"
    mat.push_status()  # confirm 5:00 before simulating countdown
    await until(lambda: entry.runtime_data._optimistic is None)

    mat.timer = (2, 30)
    mat.push_status()
    await until(lambda: hass.states.get("sensor.mat_timer_remaining").state == "150")
    assert hass.states.get("number.mat_timer").state == "2"
    mat.timer = (0, 0)
    mat.push_status()
    await until(lambda: hass.states.get("sensor.mat_timer_remaining").state == STATE_UNKNOWN)


async def test_timer_under_one_hour_clamps_to_minimum(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    mat.timer = (0, 45)
    mat.push_status()
    await until(lambda: hass.states.get("sensor.mat_timer_remaining").state == "45")
    assert hass.states.get("number.mat_timer").state == "1"

    mat.timer = (0, 1)
    mat.push_status()
    await until(lambda: hass.states.get("sensor.mat_timer_remaining").state == "1")
    assert hass.states.get("number.mat_timer").state == "1"

    mat.timer = (0, 0)
    mat.push_status()
    await until(lambda: hass.states.get("sensor.mat_timer_remaining").state == STATE_UNKNOWN)
    assert hass.states.get("number.mat_timer").state == STATE_UNKNOWN


async def test_schedule_edits_keep_the_other_fields(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await _call(hass, "time", "set_value", entity_id="time.mat_schedule_start", time="06:45:00")
    assert (await _sent(mat))[0] == "55AA08062D080001" "00CC"
    await _call(hass, "number", "set_value", entity_id="number.mat_schedule_duration", value=3)
    assert (await _sent(mat, 2))[1] == "55AA08062D030001" "00CC"  # builds on the 06:45 just set
    await _call(hass, "select", "select_option", entity_id="select.mat_schedule_repeat", option="once")
    assert (await _sent(mat, 3))[2] == "55AA08062D030000" "00CC"
    assert mat.schedule == [6, 45, 3, 0, 0, 0]


async def test_sleep_stage_sends_all_four_stages(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await _call(hass, "number", "set_value", entity_id="number.mat_sleep_stage_2", value=44)
    assert await _sent(mat) == ["55AA11322C2823CC"]
    assert mat.stages == [50, 44, 40, 35]
    with pytest.raises(Exception):  # noqa: B017
        await _call(hass, "number", "set_value", entity_id="number.mat_sleep_stage_1", value=55)
    assert len(mat.commands()) == 1


async def test_display_unit(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await _call(hass, "select", "select_option", entity_id="select.mat_display_unit", option="fahrenheit")
    assert await _sent(mat) == ["55AA030100CC"]
    assert hass.states.get("select.mat_display_unit").state == "fahrenheit"
    await _call(hass, "select", "select_option", entity_id="select.mat_display_unit", option="celsius")
    assert (await _sent(mat, 2))[1] == "55AA030000CC"


async def test_refresh_button_sends_a_query(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await _call(hass, "button", "press", entity_id="button.mat_refresh")
    await until(lambda: len(mat.received) == 2)
    assert mat.received[1].hex().upper() == QUERY


async def test_schedule_and_stages_need_a_known_status(hass, entry, mat) -> None:
    mat.reply_to_query = False
    await mat.go_online(async_get_broker(hass).port)
    await until(lambda: entry.runtime_data.connected)
    for domain, service, data in (
        ("switch", "turn_on", {"entity_id": "switch.mat_schedule"}),
        ("number", "set_value", {"entity_id": "number.mat_sleep_stage_1", "value": 40}),
    ):
        with pytest.raises(HomeAssistantError) as err:
            await _call(hass, domain, service, **data)
        assert err.value.translation_key == "status_unknown"
    assert mat.commands() == []


async def test_frames_are_spaced(hass, entry, mat, monkeypatch) -> None:
    await bring_online(hass, entry, mat)
    monkeypatch.setattr(mat_module, "COMMAND_GAP", 0.2)
    start = pytime.monotonic()
    await asyncio.gather(
        _call(hass, "switch", "turn_on", entity_id="switch.mat_fast_heat"),
        _call(hass, "switch", "turn_on", entity_id="switch.mat_sleep_mode"),
    )
    assert pytime.monotonic() - start >= 0.19


# -- state follow-up ----------------------------------------------------------------------------


async def test_command_is_followed_by_a_query_when_the_mat_stays_silent(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await _call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=42)
    await _sent(mat)
    assert len(mat.received) == 2
    await _fire(hass, 1.6)
    await until(lambda: len(mat.received) == 3)
    assert mat.received[2].hex().upper() == QUERY
    await until(lambda: hass.states.get("climate.mat").attributes["temperature"] == 42)  # mat applied it and reported it


async def test_no_follow_up_query_when_the_mat_confirms_by_itself(hass, entry, mat) -> None:
    mat.status_after_command = True
    await bring_online(hass, entry, mat)
    await _call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=42)
    await until(lambda: hass.states.get("climate.mat").attributes["temperature"] == 42 and entry.runtime_data._optimistic is None)
    await _fire(hass, 2)
    await asyncio.sleep(0.1)
    assert len(mat.received) == 2  # initial query + the command, no second query


async def test_optimistic_value_expires_after_three_seconds(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    mat.reply_to_query = False
    mat.apply(bytes.fromhex("55AA022A00CC"))  # the mat will ignore our command but we pretend it took 42 earlier
    mat.target = 40
    await _call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=50)
    mat.target = 40  # command lost on the way: the mat is still at 40
    assert hass.states.get("climate.mat").attributes["temperature"] == 50
    await _fire(hass, 3.1)
    assert hass.states.get("climate.mat").attributes["temperature"] == 40


async def test_inflight_stale_status_does_not_flicker_optimistic_state(hass, entry, mat, monkeypatch) -> None:
    now = [1000.0]
    monkeypatch.setattr(mat_module, "monotonic", lambda: now[0])
    mat.target, mat.measured, mat.timer = 40, 25, (1, 30)
    await bring_online(hass, entry, mat)

    await _call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=45)
    await _sent(mat)
    assert hass.states.get("climate.mat").attributes["temperature"] == 45

    # Stale periodic status arrives 0.2 s later (within 0.8 s grace): still reports old target 40,
    # but has fresh measured temperature and timer countdown.
    now[0] = 1000.2
    mat.target, mat.measured, mat.timer = 40, 26, (1, 29)
    mat.push_status()
    await until(lambda: hass.states.get("climate.mat").attributes["current_temperature"] == 26)
    assert hass.states.get("climate.mat").attributes["temperature"] == 45  # no flicker
    assert hass.states.get("sensor.mat_timer_remaining").state == "89"
    assert entry.runtime_data._optimistic is not None
    assert entry.runtime_data.status.target_c == 40

    # Matching status arrives at 0.5 s: optimistic overlay clears immediately.
    now[0] = 1000.5
    mat.target = 45
    mat.push_status()
    await until(lambda: entry.runtime_data._optimistic is None)
    assert hass.states.get("climate.mat").attributes["temperature"] == 45


async def test_silent_unarm_triggers_rearm_without_resending_command(hass, entry, mat, arming, monkeypatch, caplog) -> None:
    now = [1000.0]
    monkeypatch.setattr(mat_module, "monotonic", lambda: now[0])
    await bring_online(hass, entry, mat)
    mat.reply_to_query = False
    await until(lambda: entry.runtime_data.commands_ready)
    assert len(arming.calls) == 1

    # Hold the second arming call so we can observe commands_ready drop to False during re-arming.
    rearm_started = asyncio.Event()
    allow_rearm = asyncio.Event()
    orig_arming = arming

    async def gated_arming(hass, address, lines, wait, *, matchers=None):
        rearm_started.set()
        await allow_rearm.wait()
        return await orig_arming(hass, address, lines, wait, matchers=matchers)

    monkeypatch.setattr(mat_module, "async_at_dialogue", gated_arming)

    await _call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=45)
    await _sent(mat)
    mat.target = 40  # mat silently dropped the command (un-armed)

    # Frame inside the 0.8 s stale grace must NOT count toward unconfirmed limit.
    now[0] = 1000.3
    mat.push_status()
    await until(lambda: entry.runtime_data._status_seq >= 2)
    assert not rearm_started.is_set()
    assert entry.runtime_data.commands_ready

    # 1st post-command unconfirmed status frame (after 0.8 s): clears optimistic, does not re-arm yet.
    now[0] = 1001.0
    mat.push_status()
    await until(lambda: entry.runtime_data._optimistic is None)
    assert not rearm_started.is_set()
    assert entry.runtime_data.commands_ready

    # 2nd consecutive post-command unconfirmed status frame: logs warning, clears controls_ready, re-arms.
    now[0] = 1007.0
    with caplog.at_level(logging.WARNING, logger="custom_components.catmat.mat"):
        mat.push_status()
        await asyncio.wait_for(rearm_started.wait(), timeout=2.0)

    assert "Command to Mat was not confirmed; re-arming controls" in caplog.text
    assert not entry.runtime_data.commands_ready
    assert hass.states.get("binary_sensor.mat_controls_ready").state == STATE_OFF
    assert mat.commands() == ["55AA022D00CC"]  # original command only; NEVER re-sent automatically

    allow_rearm.set()
    await until(lambda: entry.runtime_data.commands_ready)
    assert len(arming.calls) == 2

    # Cooldown (60 s): another unconfirmed command 15 s later does not trigger a 3rd re-arm.
    now[0] = 1022.0
    await _call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=46)
    await _sent(mat, 2)
    mat.target = 40
    now[0] = 1023.0
    mat.push_status()
    await until(lambda: entry.runtime_data._optimistic is None)
    now[0] = 1029.0
    mat.push_status()
    await asyncio.sleep(0.05)
    assert len(arming.calls) == 2
    assert mat.commands() == ["55AA022D00CC", "55AA022E00CC"]


async def test_initial_query_is_retried_once_when_the_mat_does_not_answer(hass, entry, mat) -> None:
    mat.reply_to_query = False
    await mat.go_online(async_get_broker(hass).port)
    await until(lambda: len(mat.received) == 1)
    await _fire(hass, 5.1)
    await until(lambda: len(mat.received) == 2)
    assert {f.hex().upper() for f in mat.received} == {QUERY}
    mat.reply_to_query = True
    mat.push_status()
    await until(lambda: entry.runtime_data.status is not None)
    await _fire(hass, 30)
    await asyncio.sleep(0.05)
    assert len(mat.received) == 2  # no further retries once a status arrived


async def test_status_frames_that_are_not_status_are_ignored(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    mat.publish(mat.status_topic, b"garbage", qos=1, packet_id=2)
    mat.publish(mat.status_topic, mat.frame()[:-1], qos=1, packet_id=3)
    mat.publish(mat.status_topic, mat.frame().hex().upper().encode(), qos=1, packet_id=4)  # ASCII hex is accepted
    await asyncio.sleep(0.1)
    assert hass.states.get("climate.mat").attributes["temperature"] == 40


# -- clock --------------------------------------------------------------------------------------


async def test_clock_sync_only_when_wrong_and_at_most_every_ten_minutes(hass, entry, mat) -> None:
    now = dt_util.now()
    wrong = now - timedelta(minutes=30)
    mat.clock = (wrong.hour, wrong.minute)
    await bring_online(hass, entry, mat)
    sync = f"55AA10{now.hour:02X}{now.minute:02X}CC"
    await until(lambda: len(mat.commands()) == 1)
    assert mat.commands()[0][:6] == "55AA10"
    assert abs(int(mat.commands()[0][6:8], 16) * 60 + int(mat.commands()[0][8:10], 16) - (now.hour * 60 + now.minute)) <= 2
    assert mat.clock != (wrong.hour, wrong.minute)  # the fake applied it

    mat.clock = (wrong.hour, wrong.minute)  # still wrong, but synced a moment ago
    mat.push_status()
    await asyncio.sleep(0.1)
    assert len(mat.commands()) == 1

    real = mat_module.monotonic()
    with patch.object(mat_module, "monotonic", return_value=real + 601):
        mat.push_status()
        await until(lambda: len(mat.commands()) == 2)
    assert sync[:6] == "55AA10"


async def test_correct_clock_is_left_alone(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    mat.push_status()
    await asyncio.sleep(0.1)
    assert mat.commands() == []


# -- lifecycle ----------------------------------------------------------------------------------


async def test_unload_closes_the_broker_and_the_mat_connection(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    port = async_get_broker(hass).port
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert entry.state is ConfigEntryState.NOT_LOADED
    assert async_get_broker(hass) is None
    assert await mat.at_eof()
    with pytest.raises(OSError):
        _, writer = await asyncio.open_connection("127.0.0.1", port)
        writer.close()
    assert await hass.config_entries.async_setup(entry.entry_id)  # and it comes back
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.LOADED


async def test_two_mats_share_one_listener_and_stay_separate(hass, entry, mat) -> None:
    second_mac = "aabbccddeeff"
    second = make_entry(entry.data["broker_port"], mac=second_mac, address="11:22:33:44:55:66", title="Other", password="pw2")
    second.add_to_hass(hass)
    assert await hass.config_entries.async_setup(second.entry_id)
    await hass.async_block_till_done()
    other = FakeMat(second_mac, "pw2")
    now = dt_util.now()
    other.clock = (now.hour, now.minute)
    try:
        await bring_online(hass, entry, mat)
        await bring_online(hass, second, other)
        await _call(hass, "climate", "turn_on", entity_id="climate.other")
        await until(lambda: other.commands() == ["55AA010100CC"])
        assert mat.commands() == []
        assert async_get_broker(hass).sessions == 2
        assert await hass.config_entries.async_unload(entry.entry_id)
        assert async_get_broker(hass) is not None  # still serving the other mat
        assert hass.states.get("climate.other").state == "heat"
    finally:
        await other.go_offline()
        await hass.config_entries.async_unload(second.entry_id)
    assert async_get_broker(hass) is None


async def test_second_entry_on_a_different_port_is_an_error_not_a_second_listener(hass, entry, free_port) -> None:
    other_port = free_port + 1 if free_port < 65000 else free_port - 1
    second = make_entry(other_port, mac="aabbccddeeff", address="11:22:33:44:55:66", title="Other", password="x")
    second.add_to_hass(hass)
    assert not await hass.config_entries.async_setup(second.entry_id)
    assert second.state is ConfigEntryState.SETUP_ERROR
    assert entry.state is ConfigEntryState.LOADED


async def test_busy_port_retries_later(hass, socket_enabled, fast_commands) -> None:
    with socket.socket() as blocker:
        blocker.bind(("0.0.0.0", 0))
        blocker.listen()
        busy = make_entry(blocker.getsockname()[1])
        busy.add_to_hass(hass)
        assert not await hass.config_entries.async_setup(busy.entry_id)
        assert busy.state is ConfigEntryState.SETUP_RETRY
        assert async_get_broker(hass) is None


async def test_diagnostics_redact_secrets(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    data = await async_get_config_entry_diagnostics(hass, entry)
    text = repr(data)
    for secret in ("pw", MAC, "00:00:5e", ADDRESS, "catmat/"):
        assert secret not in text.replace("redacted", ""), secret
    assert data["entry"]["data"]["mqtt_password"] == REDACTED
    assert data["entry"]["data"]["mqtt_username"] == REDACTED
    assert data["connected"] is True
    assert data["status"]["target_c"] == 40
    assert data["broker"]["sessions"] == 1


# -- frontend card ------------------------------------------------------------------------------


async def test_card_is_served_and_loaded_on_every_dashboard(hass, socket_enabled, fast_commands, free_port) -> None:
    from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL

    assert await async_setup_component(hass, "http", {})
    hass.data[DATA_EXTRA_MODULE_URL] = set()
    with patch.object(hass.http, "async_register_static_paths", AsyncMock()) as register:
        entry = make_entry(free_port)
        entry.add_to_hass(hass)
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        second = make_entry(free_port, mac="aabbccddeeff", address="11:22:33:44:55:66", title="Other", password="x")
        second.add_to_hass(hass)
        assert await hass.config_entries.async_setup(second.entry_id)
        await hass.async_block_till_done()
    register.assert_awaited_once()
    (config,) = register.await_args.args[0]
    assert config.url_path == "/catmat_static"
    assert config.path.endswith("custom_components/catmat/www")
    assert config.cache_headers is False
    assert hass.data[DATA_EXTRA_MODULE_URL] == {f"/catmat_static/catmat-card.js?v={VERSION}"}
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.config_entries.async_unload(second.entry_id)
