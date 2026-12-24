"""Reading the temperature while the mat is off: switch it on for a moment, read, switch it off.

The mat measures only while it is on. A look must never be seen as heating, never cost a scheduled run, never undo what the
user wants, and never leave the mat on.
"""

from __future__ import annotations

import asyncio
from datetime import timedelta

import pytest
from pytest_homeassistant.common import async_capture_events

from homeassistant.const import EVENT_STATE_CHANGED, STATE_UNKNOWN

from custom_components.catmat import mat as mat_module

from .conftest import bring_online, call, until

ON, OFF = "55AA010100CC", "55AA010000CC"
LOOK = [ON, OFF]


@pytest.fixture(autouse=True)
def _impatient(monkeypatch: pytest.MonkeyPatch) -> None:
    for name, value in (("LOOK_WAITS", (0.03,) * 150), ("LOOK_AT_LEAST", 0.05)):
        monkeypatch.setattr(mat_module, name, value)


@pytest.fixture
async def mat(mat, wall):
    """Off since a warm night: it still says 38 degrees, but it is 21. At 14:00:10, the schedule starts at 22:00."""
    mat.measured, mat.true = 38, 21
    mat.clock = (14, 0)
    return mat


async def _measure(hass, option: str = "10_min") -> None:
    await call(hass, "select", "select_option", entity_id="select.mat_measure_while_off", option=option)


def _temperature(hass) -> str:
    return hass.states.get("sensor.mat_temperature").state


async def _looks(entry, mat, number: int) -> None:
    """So many looks were made, and the last one is over."""
    await until(lambda: mat.commands() == LOOK * number and not entry.runtime_data.memory.data.looking)


async def _pass(clock, entry, mat, minutes: float) -> None:
    """Time passes, and the mat reports as it always does."""
    device = entry.runtime_data
    for _ in range(int(minutes * 4)):
        clock.ahead += 15
        before = device._heard
        mat.push_status()
        await until(lambda: device._heard != before)


async def test_nothing_is_switched_on_unless_the_user_chose_so(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    mat.push_status()
    await asyncio.sleep(0.2)
    assert mat.commands() == []
    assert hass.states.get("select.mat_measure_while_off").state == "never"
    assert _temperature(hass) == STATE_UNKNOWN  # 38 would be a lie


async def test_a_look_brings_the_true_temperature_and_nobody_sees_it_heat(hass, entry, mat, wall) -> None:
    await bring_online(hass, entry, mat)
    changes = async_capture_events(hass, EVENT_STATE_CHANGED)
    await _measure(hass)
    await until(lambda: _temperature(hass) == "21")
    await _looks(entry, mat, 1)
    assert not mat.running
    assert hass.states.get("climate.mat").attributes["current_temperature"] == 21
    assert hass.states.get("sensor.mat_temperature").attributes["measured_at"] == wall.time.isoformat(timespec="seconds")
    assert {e.data["new_state"].state for e in changes if e.data["entity_id"] == "climate.mat"} == {"off"}
    # not a single degree of the way from 38 down to 21
    assert [e.data["new_state"].state for e in changes if e.data["entity_id"] == "sensor.mat_temperature"] == ["21"]


async def test_looks_keep_their_distance(hass, entry, mat, clock) -> None:
    await bring_online(hass, entry, mat)
    await _measure(hass)
    await _looks(entry, mat, 1)
    mat.true = 19
    await _pass(clock, entry, mat, 9)
    assert mat.commands() == LOOK
    await _pass(clock, entry, mat, 1.5)
    await until(lambda: _temperature(hass) == "19")
    await _looks(entry, mat, 2)


async def test_no_look_while_the_mat_is_on_and_the_last_live_reading_counts_afterwards(hass, entry, mat, clock) -> None:
    await bring_online(hass, entry, mat)
    await _measure(hass)
    await _looks(entry, mat, 1)
    mat.running, mat.measured, mat.true = True, 37, 38
    await _pass(clock, entry, mat, 12)
    assert mat.commands() == LOOK
    assert _temperature(hass) == "38"
    assert hass.states.get("sensor.mat_temperature").attributes["measured_at"] is None  # live
    mat.running = False
    mat.true = None
    await _pass(clock, entry, mat, 5)
    assert _temperature(hass) == "38"
    assert hass.states.get("sensor.mat_temperature").attributes["measured_at"] is not None
    assert mat.commands() == LOOK
    mat.true = 30
    await _pass(clock, entry, mat, 6)
    await until(lambda: _temperature(hass) == "30")


@pytest.mark.parametrize("at", [(21, 58), (22, 0), (22, 2)])
async def test_no_look_around_the_start_of_the_schedule(hass, entry, mat, wall, at) -> None:
    """Switching off at 22:00 would switch off the night."""
    mat.schedule = [22, 0, 8, 0, 1, 1]
    mat.clock = at
    wall.time = wall.time.replace(hour=at[0], minute=at[1])
    await bring_online(hass, entry, mat)
    await _measure(hass)
    await asyncio.sleep(0.2)
    assert mat.commands() == []
    mat.clock = (22, 3)
    wall.time = wall.time.replace(hour=22, minute=3)
    mat.push_status()
    await _looks(entry, mat, 1)


async def test_a_start_by_the_user_during_a_look_stays_on(hass, entry, mat, monkeypatch) -> None:
    monkeypatch.setattr(mat_module, "LOOK_AT_LEAST", 0.6)
    await bring_online(hass, entry, mat)
    await _measure(hass)
    await until(lambda: mat.running)
    await call(hass, "climate", "turn_on", entity_id="climate.mat")
    await asyncio.sleep(0.9)
    mat.push_status()
    await asyncio.sleep(0.1)
    assert mat.running and OFF not in mat.commands()
    assert hass.states.get("climate.mat").state == "heat"


async def test_a_look_that_fails_is_not_seen_as_heating_either(hass, entry, mat, monkeypatch) -> None:
    """The mat is still on when the look gives up, and for a moment nobody has told it to stop."""
    monkeypatch.setattr(mat_module, "LOOK_AT_LEAST", 60)
    monkeypatch.setattr(mat_module, "COMMAND_TIMEOUT", 0.7)
    await bring_online(hass, entry, mat)
    before = hass.states.get("climate.mat").last_changed
    changes = async_capture_events(hass, EVENT_STATE_CHANGED)
    await _measure(hass)
    await until(lambda: any("look failed" in event for event in entry.runtime_data.events))
    await _looks(entry, mat, 1)
    assert not mat.running
    assert {e.data["new_state"].state for e in changes if e.data["entity_id"] == "climate.mat"} <= {"off"}
    assert not [e for e in changes if e.data["entity_id"] == "sensor.mat_timer_remaining"]
    assert hass.states.get("climate.mat").last_changed == before  # "off for 30 minutes" goes on counting


async def test_a_report_that_is_sent_again_does_not_switch_anything_on(hass, entry, mat) -> None:
    """Over a poor connection the mat repeats a report from the middle of a look when that is long over."""
    await bring_online(hass, entry, mat)
    await _measure(hass)
    await until(lambda: mat.running)
    old = mat.frame()
    await _looks(entry, mat, 1)
    changes = async_capture_events(hass, EVENT_STATE_CHANGED)
    mat.publish(mat.status_topic, old, qos=1, packet_id=1, dup=True)
    await asyncio.sleep(0.2)
    assert not changes


async def test_a_lost_connection_during_a_look_does_not_leave_the_mat_on(hass, entry, mat, monkeypatch) -> None:
    monkeypatch.setattr(mat_module, "LOOK_AT_LEAST", 0.5)
    monkeypatch.setattr(mat_module, "COMMAND_TIMEOUT", 0.7)
    await bring_online(hass, entry, mat)
    await _measure(hass)
    await until(lambda: mat.running)
    await mat.go_offline()
    await asyncio.sleep(0.9)  # the look gave up
    assert mat.running
    await bring_online(hass, entry, mat)
    await until(lambda: not mat.running)
    assert mat.commands() == LOOK


async def test_a_mat_that_nobody_can_switch_off_after_a_look_is_shown_as_on(hass, entry, mat, clock, monkeypatch) -> None:
    """For a moment that is nobody's business. Then it really heats, and saying "off" would be a lie."""
    monkeypatch.setattr(mat_module, "LOOK_AT_LEAST", 60)
    monkeypatch.setattr(mat_module, "COMMAND_TIMEOUT", 0.7)
    await bring_online(hass, entry, mat)
    await _measure(hass)
    await until(lambda: mat.running)
    await mat.go_offline()
    await until(lambda: any("look failed" in event for event in entry.runtime_data.events))
    await clock.jump(30)
    assert hass.states.get("climate.mat").state == "off"
    await clock.jump(15)
    assert hass.states.get("climate.mat").state == "heat"


async def test_a_restart_during_a_look_does_not_leave_the_mat_on(hass, entry, mat, monkeypatch) -> None:
    monkeypatch.setattr(mat_module, "LOOK_AT_LEAST", 5)
    await bring_online(hass, entry, mat)
    await _measure(hass)
    await until(lambda: mat.running)
    assert await hass.config_entries.async_unload(entry.entry_id)
    await mat.go_offline()
    assert mat.running
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    await bring_online(hass, entry, mat)
    await until(lambda: not mat.running)


async def test_a_finished_look_is_forgotten_on_disk_too(hass, entry, mat) -> None:
    """Otherwise the next start of Home Assistant would switch off a run the user started."""
    await bring_online(hass, entry, mat)
    await _measure(hass)
    await _looks(entry, mat, 1)
    await hass.async_block_till_done()
    await call(hass, "climate", "turn_on", entity_id="climate.mat")
    assert await hass.config_entries.async_unload(entry.entry_id)
    await mat.go_offline()
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    await bring_online(hass, entry, mat)
    mat.push_status()
    await asyncio.sleep(0.2)
    assert mat.running and mat.commands() == [*LOOK, ON]
    assert hass.states.get("select.mat_measure_while_off").state == "10_min"


async def test_a_scheduled_run_that_began_during_a_broken_look_goes_on(hass, entry, mat, wall, monkeypatch) -> None:
    monkeypatch.setattr(mat_module, "LOOK_AT_LEAST", 0.5)
    monkeypatch.setattr(mat_module, "COMMAND_TIMEOUT", 0.7)
    mat.schedule = [22, 0, 8, 0, 1, 1]
    await bring_online(hass, entry, mat)
    await _measure(hass)
    await until(lambda: mat.running)
    await mat.go_offline()
    await asyncio.sleep(0.9)
    wall.time = wall.time.replace(hour=22, minute=1)
    mat.clock = (22, 1)
    await bring_online(hass, entry, mat)
    mat.push_status()
    await asyncio.sleep(0.2)
    assert mat.running and OFF not in mat.commands()


async def test_refresh_reads_the_temperature_at_any_time(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await call(hass, "button", "press", entity_id="button.mat_refresh")
    assert mat.commands() == LOOK
    assert _temperature(hass) == "21"
    mat.running = True
    mat.push_status()
    await until(lambda: hass.states.get("climate.mat").state == "heat")
    await call(hass, "button", "press", entity_id="button.mat_refresh")
    assert mat.commands() == LOOK  # nothing to switch while it is on


async def test_an_old_reading_does_not_pass_for_a_new_one(hass, entry, mat, clock) -> None:
    await bring_online(hass, entry, mat)
    await call(hass, "button", "press", entity_id="button.mat_refresh")
    await _pass(clock, entry, mat, 14)
    assert _temperature(hass) == "21"
    await _pass(clock, entry, mat, 2)
    assert _temperature(hass) == STATE_UNKNOWN


async def test_a_reading_between_two_degrees_is_good_enough(hass, entry, mat, monkeypatch) -> None:
    await bring_online(hass, entry, mat)
    mat.measured = 21
    mat.flickers = True
    await call(hass, "button", "press", entity_id="button.mat_refresh")
    assert _temperature(hass) in ("21", "22")


async def test_a_look_goes_on_after_a_day(hass, entry, mat, wall) -> None:
    """The reading's time is a real time of day, for the card."""
    await bring_online(hass, entry, mat)
    wall.time += timedelta(days=1)
    await _measure(hass)
    await until(lambda: _temperature(hass) == "21")
    assert hass.states.get("sensor.mat_temperature").attributes["measured_at"].startswith("2026-12-24T14:00")
