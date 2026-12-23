"""The integration end to end: a simulated mat on a real loopback MQTT connection drives real entities."""

from __future__ import annotations

import asyncio
import socket
import time
from unittest.mock import AsyncMock, patch

import pytest
from pytest_homeassistant.common import MockConfigEntry, async_capture_events

from homeassistant.components.diagnostics import REDACTED
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import EVENT_STATE_CHANGED, STATE_OFF, STATE_ON, STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import device_registry as dr, entity_registry as er, issue_registry as ir
from homeassistant.setup import async_setup_component

from custom_components.catmat import mat as mat_module
from custom_components.catmat.const import DOMAIN, VERSION
from custom_components.catmat.diagnostics import async_get_config_entry_diagnostics
from custom_components.catmat.shared import async_get_broker

from .conftest import ADDRESS, MAC, bring_online, call, make_entry, until
from .fake_mqtt import QUERY, FakeMat

ALWAYS_THERE = {"sensor.mat_connection", "sensor.mat_last_power_cut", "binary_sensor.mat_connected"}
ALL_ENTITIES = ALWAYS_THERE | {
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
    "sensor.mat_temperature",
    "time.mat_schedule_start",
    "select.mat_schedule_repeat",
    "select.mat_display_unit",
    "binary_sensor.mat_connected",
    "binary_sensor.mat_controls_ready",
    "button.mat_refresh",
}


def state(hass, entity_id: str) -> str:
    return hass.states.get(entity_id).state


def climate(hass, attribute: str):
    return hass.states.get("climate.mat").attributes[attribute]


# -- what is there ------------------------------------------------------------------------------


async def test_everything_is_unavailable_until_the_mat_reports(hass, entry) -> None:
    assert entry.state is ConfigEntryState.LOADED
    assert set(hass.states.async_entity_ids()) == ALL_ENTITIES
    for entity_id in ALL_ENTITIES - ALWAYS_THERE:
        assert state(hass, entity_id) == STATE_UNAVAILABLE, entity_id
    assert state(hass, "sensor.mat_connection") == "reconnecting"
    assert state(hass, "sensor.mat_last_power_cut") == STATE_UNKNOWN
    assert state(hass, "binary_sensor.mat_connected") == STATE_OFF


async def test_device_registry_entry(hass, entry) -> None:
    device = dr.async_get(hass).async_get_device_by_identifier((DOMAIN, ADDRESS), entry.entry_id)
    assert device is not None
    assert (device.manufacturer, device.model) == ("DiroPet", "PL45-45 heated cat mat")
    assert (dr.CONNECTION_BLUETOOTH, ADDRESS) in device.connections
    assert (dr.CONNECTION_NETWORK_MAC, "00:00:5e:00:53:14") in device.connections


async def test_translation_keys_are_what_the_card_looks_up(hass, entry) -> None:
    keys = {e.translation_key for e in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)}
    assert keys == {
        "mat", "fast_heat", "sleep_mode", "schedule", "timer", "timer_remaining", "temperature", "schedule_start",
        "schedule_duration", "schedule_repeat", "sleep_stage_1", "sleep_stage_2", "sleep_stage_3", "sleep_stage_4",
        "display_unit", "connection", "last_power_cut", "connected", "controls_ready", "refresh",
    }  # fmt: skip


async def test_connecting_shows_the_mat_and_changes_nothing_on_it(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    assert mat.commands() == []

    assert state(hass, "climate.mat") == "off"
    assert climate(hass, "temperature") == 38
    assert climate(hass, "current_temperature") is None  # the mat only repeats an old reading while off
    assert climate(hass, "hvac_action") == "off"
    assert (climate(hass, "min_temp"), climate(hass, "max_temp")) == (27, 55)
    assert state(hass, "sensor.mat_temperature") == STATE_UNKNOWN
    assert state(hass, "switch.mat_fast_heat") == STATE_OFF
    assert state(hass, "binary_sensor.mat_connected") == STATE_ON
    assert state(hass, "sensor.mat_timer_remaining") == STATE_UNKNOWN
    assert state(hass, "number.mat_timer") == "7"  # it reports 6:59
    assert state(hass, "time.mat_schedule_start") == "22:00:00"
    assert state(hass, "number.mat_schedule_duration") == "8"
    assert state(hass, "select.mat_schedule_repeat") == "daily"
    assert state(hass, "select.mat_display_unit") == "celsius"
    assert [state(hass, f"number.mat_sleep_stage_{i}") for i in (1, 2, 3, 4)] == ["50", "45", "40", "35"]


async def test_a_mat_that_never_subscribes_becomes_a_repair_issue(hass, entry, mat, clock, ble_side) -> None:
    ble_side.fails = True
    await mat.go_online(async_get_broker(hass).port, subscribe=False)
    await until(lambda: entry.runtime_data.connected)
    issue_id = f"not_subscribed_{entry.entry_id}"
    await clock.jump(31)
    assert ir.async_get(hass).async_get_issue(DOMAIN, issue_id) is not None
    ble_side.fails = False
    mat.push_status()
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


# -- coming and going ---------------------------------------------------------------------------


async def test_a_short_drop_leaves_no_gap(hass, entry, mat) -> None:
    mat.running = True
    await bring_online(hass, entry, mat)
    changes = async_capture_events(hass, EVENT_STATE_CHANGED)
    await mat.go_offline()
    await until(lambda: state(hass, "sensor.mat_connection") == "reconnecting")
    assert state(hass, "binary_sensor.mat_connected") == STATE_OFF
    assert state(hass, "climate.mat") == "heat"
    await bring_online(hass, entry, mat)
    await until(lambda: state(hass, "sensor.mat_connection") == "online")
    seen = {(event.data["entity_id"], event.data["new_state"].state) for event in changes}
    assert not {new for _entity, new in seen} & {STATE_UNAVAILABLE, STATE_UNKNOWN}
    assert {entity for entity, _new in seen} == {
        "sensor.mat_connection", "binary_sensor.mat_connected", "binary_sensor.mat_controls_ready",
    }  # fmt: skip


@pytest.mark.parametrize(("heard", "expected"), [(5.0, "no_wifi"), (None, "no_power")])
async def test_a_mat_that_stays_away_is_unavailable_and_says_why(hass, entry, mat, clock, ble_side, heard, expected) -> None:
    await bring_online(hass, entry, mat)
    await clock.jump(6)
    await mat.go_offline()
    await until(lambda: not entry.runtime_data.connected)
    ble_side.heard_seconds_ago = heard
    await clock.jump(100)
    assert (state(hass, "climate.mat"), state(hass, "sensor.mat_connection")) == ("off", "reconnecting")
    await clock.jump(25)
    assert state(hass, "climate.mat") == STATE_UNAVAILABLE
    assert state(hass, "sensor.mat_connection") == expected


async def test_without_bluetooth_the_reason_stays_open(hass, entry, mat, clock, ble_side) -> None:
    ble_side.heard_seconds_ago = None
    await bring_online(hass, entry, mat)
    await mat.go_offline()
    await until(lambda: not entry.runtime_data.connected)
    await clock.jump(125)
    assert state(hass, "sensor.mat_connection") == "offline"


async def test_a_silent_connection_counts_as_lost_and_is_closed(hass, entry, mat, clock) -> None:
    """The mat left without a goodbye: its connection stays open for minutes, but it reports nothing."""
    await bring_online(hass, entry, mat)
    await clock.jump(22)
    assert state(hass, "binary_sensor.mat_connected") == STATE_OFF
    assert state(hass, "sensor.mat_connection") == "reconnecting"
    assert state(hass, "climate.mat") == "off"
    assert async_get_broker(hass).sessions == 1
    await clock.jump(40)
    assert await mat.at_eof()
    assert async_get_broker(hass).sessions == 0
    assert state(hass, "climate.mat") == "off"  # held for two minutes in all


async def test_a_stuck_home_assistant_does_not_blame_the_mat(hass, entry, mat, clock) -> None:
    await bring_online(hass, entry, mat)
    await clock.jump(70, at_once=True)  # longer than a silent connection may live
    assert async_get_broker(hass).sessions == 1
    mat.push_status()  # was waiting to be read
    await asyncio.sleep(0.05)
    await clock.jump(5)
    assert state(hass, "sensor.mat_connection") == "online"


async def test_a_report_ends_the_silence(hass, entry, mat, clock) -> None:
    await bring_online(hass, entry, mat)
    await clock.jump(22)
    mat.push_status()
    await until(lambda: state(hass, "binary_sensor.mat_connected") == STATE_ON)
    assert state(hass, "sensor.mat_connection") == "online"


# -- readings -----------------------------------------------------------------------------------


async def test_reports_without_news_write_nothing(hass, entry, mat) -> None:
    mat.running, mat.measured, mat.timer = True, 38, (5, 30)
    await bring_online(hass, entry, mat)
    changes = async_capture_events(hass, EVENT_STATE_CHANGED)
    for reading in (37, 37, 38, 38, 39, 38, 37, 38):
        mat.measured = reading
        mat.push_status()
    await asyncio.sleep(0.2)
    assert changes == []
    assert climate(hass, "hvac_action") == "idle"
    assert climate(hass, "current_temperature") == 38


async def test_heating_and_holding(hass, entry, mat) -> None:
    mat.running, mat.measured = True, 25
    await bring_online(hass, entry, mat)
    assert (state(hass, "climate.mat"), climate(hass, "hvac_action")) == ("heat", "heating")
    assert (climate(hass, "current_temperature"), state(hass, "sensor.mat_temperature")) == (25, "25")
    mat.measured = 38
    mat.push_status()
    await until(lambda: climate(hass, "hvac_action") == "idle")
    assert climate(hass, "current_temperature") == 38


async def test_the_end_of_a_run_is_clean(hass, entry, mat) -> None:
    """In its last minute the timer reads 0:00, and the first report after the run says 255:59."""
    mat.running, mat.timer = True, (0, 1)
    await bring_online(hass, entry, mat)
    changes = async_capture_events(hass, EVENT_STATE_CHANGED)
    mat.timer = (0, 0)
    mat.push_status()
    await until(lambda: state(hass, "sensor.mat_timer_remaining") == "0")
    mat.running, mat.timer = False, (255, 59)
    mat.push_status()
    mat.timer = (6, 59)
    mat.push_status()
    await until(lambda: state(hass, "climate.mat") == "off")
    seen = [event.data["new_state"].state for event in changes if event.data["entity_id"] == "number.mat_timer"]
    assert seen == ["7"]  # it was 1 before
    assert state(hass, "sensor.mat_timer_remaining") == STATE_UNKNOWN


async def test_a_lasting_nonsense_timer_does_not_hide_the_rest(hass, entry, mat, clock) -> None:
    mat.running = True
    await bring_online(hass, entry, mat)
    await clock.jump(11)
    mat.running, mat.timer = False, (255, 59)
    mat.push_status()
    await until(lambda: state(hass, "climate.mat") == "off")
    assert state(hass, "number.mat_timer") == STATE_UNKNOWN


async def test_other_messages_are_ignored(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    mat.publish(mat.status_topic, b"garbage", qos=1, packet_id=2)
    mat.publish(mat.status_topic, mat.frame()[:-1], qos=1, packet_id=3)
    mat.target = 41
    mat.publish(mat.status_topic, mat.frame().hex().upper().encode(), qos=1, packet_id=4)  # ASCII hex is accepted
    await until(lambda: climate(hass, "temperature") == 41)


# -- commands -----------------------------------------------------------------------------------


async def test_heating_on_and_off(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await call(hass, "climate", "turn_on", entity_id="climate.mat")
    assert mat.running and state(hass, "climate.mat") == "heat"
    assert climate(hass, "hvac_action") == "heating"
    await call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=42)
    assert (mat.target, climate(hass, "temperature")) == (42, 42)
    await call(hass, "climate", "turn_off", entity_id="climate.mat")
    assert not mat.running and state(hass, "climate.mat") == "off"
    await call(hass, "climate", "set_hvac_mode", entity_id="climate.mat", hvac_mode="heat")
    assert mat.commands() == ["55AA010100CC", "55AA022A00CC", "55AA010000CC", "55AA010100CC"]


async def test_target_and_mode_in_one_call(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=40, hvac_mode="heat")
    assert mat.commands() == ["55AA022800CC", "55AA010100CC"]
    assert (state(hass, "climate.mat"), climate(hass, "temperature")) == ("heat", 40)


async def test_the_target_can_be_set_while_off(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=42)
    assert (mat.target, mat.running) == (42, False)
    assert (state(hass, "climate.mat"), climate(hass, "temperature")) == ("off", 42)


async def test_a_target_out_of_range_is_rejected(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    with pytest.raises(Exception):  # noqa: B017 - schema validation or ServiceValidationError, both are fine
        await call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=80)
    assert mat.commands() == []


async def test_the_timer_reads_what_was_set(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await call(hass, "number", "set_value", entity_id="number.mat_timer", value=5)
    assert mat.commands() == ["55AA050500CC"]
    assert mat.timer == (4, 59)
    assert state(hass, "number.mat_timer") == "5"
    await call(hass, "climate", "turn_on", entity_id="climate.mat")
    assert state(hass, "sensor.mat_timer_remaining") == "299"


async def test_fast_heat_starts_a_mat_that_is_off_and_gives_the_target_back(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await call(hass, "switch", "turn_on", entity_id="switch.mat_fast_heat")
    assert mat.commands() == ["55AA010100CC", "55AA040100CC"]
    assert mat.running and mat.fast_heat
    assert (state(hass, "climate.mat"), climate(hass, "temperature")) == ("heat", 55)
    assert hass.states.get("switch.mat_fast_heat").attributes["returns_to"] == 38

    await call(hass, "switch", "turn_off", entity_id="switch.mat_fast_heat")
    assert mat.commands()[2:] == ["55AA040000CC", "55AA022600CC"]  # the mat itself would stay at 50
    assert (mat.running, mat.fast_heat, mat.target) == (True, False, 38)
    assert climate(hass, "temperature") == 38


async def test_sleep_starts_a_mat_that_is_off(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await call(hass, "switch", "turn_on", entity_id="switch.mat_sleep_mode")
    assert mat.commands() == ["55AA010100CC", "55AA060100CC"]
    assert (state(hass, "climate.mat"), climate(hass, "temperature")) == ("heat", 50)
    assert state(hass, "number.mat_timer") == "8"
    await call(hass, "switch", "turn_off", entity_id="switch.mat_sleep_mode")
    assert (state(hass, "climate.mat"), climate(hass, "temperature")) == ("heat", 38)
    assert state(hass, "number.mat_timer") == "7"
    assert mat.commands()[2:] == ["55AA060000CC"]


async def test_sleep_and_fast_heat_exclude_each_other(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await call(hass, "switch", "turn_on", entity_id="switch.mat_fast_heat")
    await call(hass, "switch", "turn_on", entity_id="switch.mat_sleep_mode")
    assert (state(hass, "switch.mat_fast_heat"), state(hass, "switch.mat_sleep_mode")) == (STATE_OFF, STATE_ON)
    await call(hass, "switch", "turn_off", entity_id="switch.mat_sleep_mode")
    assert mat.target == 38


async def test_switching_off_what_is_off_sends_nothing(hass, entry, mat) -> None:
    """For a mat that is off, `Fast heat off` would set the next run's target to 50."""
    await bring_online(hass, entry, mat)
    await call(hass, "switch", "turn_off", entity_id="switch.mat_fast_heat")
    await call(hass, "switch", "turn_off", entity_id="switch.mat_sleep_mode")
    assert mat.commands() == []


async def test_schedule_edits_keep_the_other_fields(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await call(hass, "time", "set_value", entity_id="time.mat_schedule_start", time="06:45:00")
    await call(hass, "number", "set_value", entity_id="number.mat_schedule_duration", value=3)
    await call(hass, "select", "select_option", entity_id="select.mat_schedule_repeat", option="once")
    await call(hass, "switch", "turn_on", entity_id="switch.mat_schedule")
    assert mat.commands() == [
        "55AA08062D08000100CC",
        "55AA08062D03000100CC",
        "55AA08062D03000000CC",
        "55AA08062D03000001CC",
    ]


async def test_a_schedule_that_was_never_set_starts_with_eight_hours(hass, entry, mat) -> None:
    mat.schedule = [0] * 6
    await bring_online(hass, entry, mat)
    assert state(hass, "number.mat_schedule_duration") == STATE_UNKNOWN
    await call(hass, "switch", "turn_on", entity_id="switch.mat_schedule")
    assert mat.schedule == [0, 0, 8, 0, 0, 1]
    assert state(hass, "number.mat_schedule_duration") == "8"


async def test_sleep_temperatures(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await call(hass, "number", "set_value", entity_id="number.mat_sleep_stage_2", value=44)
    assert mat.commands() == ["55AA11322C2823CC"]
    with pytest.raises(Exception):  # noqa: B017
        await call(hass, "number", "set_value", entity_id="number.mat_sleep_stage_1", value=55)
    assert mat.stages == [50, 44, 40, 35]


async def test_display_unit(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await call(hass, "select", "select_option", entity_id="select.mat_display_unit", option="fahrenheit")
    assert mat.fahrenheit and state(hass, "select.mat_display_unit") == "fahrenheit"
    await call(hass, "select", "select_option", entity_id="select.mat_display_unit", option="celsius")
    assert mat.commands() == ["55AA030100CC", "55AA030000CC"]


async def test_refresh_asks_for_a_report(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    before = mat.received.count(QUERY)
    mat.target = 41  # changed at the mat a moment ago
    await call(hass, "button", "press", entity_id="button.mat_refresh")
    await until(lambda: climate(hass, "temperature") == 41)
    assert mat.received.count(QUERY) > before


async def test_frames_are_spaced(hass, entry, mat, monkeypatch) -> None:
    await bring_online(hass, entry, mat)
    monkeypatch.setattr(mat_module, "COMMAND_GAP", 0.2)
    start = time.monotonic()
    await asyncio.gather(
        call(hass, "climate", "turn_on", entity_id="climate.mat"),
        call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=41),
        call(hass, "number", "set_value", entity_id="number.mat_timer", value=3),
    )
    assert time.monotonic() - start >= 0.4
    assert len(mat.commands()) == 3


# -- commands when something is in the way --------------------------------------------------------


async def test_a_change_shows_at_once_and_ends_with_the_mats_answer(hass, entry, mat, ble_side) -> None:
    ble_side.fails = True
    await mat.go_online(async_get_broker(hass).port)
    mat.push_status()
    await until(lambda: entry.runtime_data.talking)
    change = hass.async_create_task(call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=42))
    await until(lambda: climate(hass, "temperature") == 42)
    await asyncio.sleep(0.7)  # two reports in quick succession would pass for answers
    mat.push_status()  # still the old target
    await asyncio.sleep(0.1)
    assert climate(hass, "temperature") == 42
    assert not change.done() and mat.commands() == []
    ble_side.fails = False
    await change
    assert (mat.target, climate(hass, "temperature")) == (42, 42)


async def test_a_refused_change_is_tried_twice_and_taken_back(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    mat.refuses = {0x02}
    with pytest.raises(HomeAssistantError) as err:
        await call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=42)
    assert err.value.translation_key == "not_confirmed"
    assert climate(hass, "temperature") == 38
    assert mat.commands() == ["55AA022A00CC"] * 2


async def test_a_change_while_reconnecting_waits_for_the_mat(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await mat.go_offline()
    await until(lambda: not entry.runtime_data.connected)
    change = hass.async_create_task(call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=42))
    await asyncio.sleep(0.2)
    assert not change.done()
    await mat.go_online(async_get_broker(hass).port)
    await change
    assert mat.commands() == ["55AA022A00CC"]


async def test_a_change_that_came_too_late_is_never_sent(hass, entry, mat, monkeypatch) -> None:
    monkeypatch.setattr(mat_module, "COMMAND_TIMEOUT", 0.3)
    await bring_online(hass, entry, mat)
    await mat.go_offline()
    await until(lambda: not entry.runtime_data.connected)
    with pytest.raises(HomeAssistantError) as err:
        await call(hass, "climate", "turn_on", entity_id="climate.mat")
    assert err.value.translation_key == "not_connected"
    assert state(hass, "climate.mat") == "off"
    await bring_online(hass, entry, mat)
    await asyncio.sleep(0.1)
    assert mat.commands() == []


async def test_a_change_without_working_controls_says_so(hass, entry, mat, ble_side, monkeypatch) -> None:
    monkeypatch.setattr(mat_module, "COMMAND_TIMEOUT", 0.3)
    ble_side.fails = True
    await mat.go_online(async_get_broker(hass).port)
    mat.push_status()
    await until(lambda: entry.runtime_data.talking)
    with pytest.raises(HomeAssistantError) as err:
        await call(hass, "climate", "turn_on", entity_id="climate.mat")
    assert err.value.translation_key == "controls_not_ready"


async def test_only_the_last_of_several_changes_is_sent(hass, entry, mat, ble_side) -> None:
    ble_side.fails = True
    await mat.go_online(async_get_broker(hass).port)
    mat.push_status()
    await until(lambda: entry.runtime_data.talking)
    turns = [
        hass.async_create_task(call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=celsius))
        for celsius in (40, 41, 42)
    ]
    await until(lambda: climate(hass, "temperature") == 42)
    ble_side.fails = False
    await asyncio.gather(*turns)  # none of them is an error
    assert mat.commands() == ["55AA022A00CC"]


async def test_stop_beats_a_start_that_is_still_under_way(hass, entry, mat, ble_side) -> None:
    ble_side.fails = True
    await mat.go_online(async_get_broker(hass).port)
    mat.push_status()
    await until(lambda: entry.runtime_data.talking)
    start = hass.async_create_task(call(hass, "switch", "turn_on", entity_id="switch.mat_fast_heat"))
    await until(lambda: state(hass, "climate.mat") == "heat")
    stop = hass.async_create_task(call(hass, "climate", "turn_off", entity_id="climate.mat"))
    await until(lambda: state(hass, "climate.mat") == "off")
    ble_side.fails = False
    await asyncio.gather(start, stop)
    assert mat.commands() == ["55AA010000CC"]
    assert not mat.running


async def test_nothing_can_be_changed_before_the_first_report(hass, entry) -> None:
    for domain, service, data in (
        ("climate", "turn_on", {"entity_id": "climate.mat"}),
        ("switch", "turn_on", {"entity_id": "switch.mat_schedule"}),
        ("number", "set_value", {"entity_id": "number.mat_sleep_stage_1", "value": 40}),
    ):
        entity = hass.data["entity_components"][domain].get_entity(data.pop("entity_id"))
        action = {
            "climate": lambda e=entity: e.async_turn_on(),
            "switch": lambda e=entity: e.async_turn_on(),
            "number": lambda e=entity: e.async_set_native_value(40),
        }[domain]
        with pytest.raises(HomeAssistantError) as err:
            await action()
        assert err.value.translation_key == "not_connected", service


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
    assert state(hass, "climate.mat") == STATE_UNAVAILABLE  # nothing old is shown


async def test_removing_the_mat_removes_what_was_remembered(hass, entry, mat, hass_storage) -> None:
    await bring_online(hass, entry, mat)
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert hass_storage[f"catmat.{entry.entry_id}"]["data"]["target"] == 38
    await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert f"catmat.{entry.entry_id}" not in hass_storage


async def test_two_mats_share_one_listener_and_stay_separate(hass, entry, mat, ble_side) -> None:
    second_mac, second_address = "aabbccddeeff", "11:22:33:44:55:66"
    second = make_entry(entry.data["broker_port"], mac=second_mac, address=second_address, title="Other", password="pw2")
    second.add_to_hass(hass)
    assert await hass.config_entries.async_setup(second.entry_id)
    await hass.async_block_till_done()
    other = ble_side.mats[second_address] = FakeMat(second_mac, "pw2")
    try:
        await bring_online(hass, entry, mat)
        await bring_online(hass, second, other)
        await call(hass, "climate", "turn_on", entity_id="climate.other")
        assert other.commands() == ["55AA010100CC"]
        assert mat.commands() == []
        assert async_get_broker(hass).sessions == 2
        assert await hass.config_entries.async_unload(entry.entry_id)
        assert async_get_broker(hass) is not None  # still serving the other mat
        assert state(hass, "climate.other") == "heat"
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


async def test_busy_port_retries_later(hass, socket_enabled) -> None:
    with socket.socket() as blocker:
        blocker.bind(("0.0.0.0", 0))
        blocker.listen()
        busy = make_entry(blocker.getsockname()[1])
        busy.add_to_hass(hass)
        assert not await hass.config_entries.async_setup(busy.entry_id)
        assert busy.state is ConfigEntryState.SETUP_RETRY
        assert async_get_broker(hass) is None


async def test_diagnostics_help_and_redact_secrets(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=41)
    data = await async_get_config_entry_diagnostics(hass, entry)
    text = repr(data)
    for secret in ("pw", MAC, "00:00:5e", ADDRESS, "catmat/"):
        assert secret not in text.replace("redacted", ""), secret
    assert data["entry"]["data"]["mqtt_password"] == REDACTED
    assert data["entry"]["data"]["mqtt_username"] == REDACTED
    assert (data["connection"], data["controls_ready"]) == ("online", True)
    assert data["status"]["target_c"] == 41
    assert data["counts"]["commands"] == 1
    assert data["memory"]["radio"] == "1.0.2(esp32c2)"
    assert any("controls work after" in event for event in data["events"])
    assert data["broker"]["sessions"] == 1


# -- frontend card ------------------------------------------------------------------------------


async def test_card_is_served_and_loaded_on_every_dashboard(hass, socket_enabled, free_port) -> None:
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
