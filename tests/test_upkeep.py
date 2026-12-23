"""What the integration does by itself: settings after a power cut, the clock, the target after Fast heat.

None of it may start the heater, so every test here ends with that check.
"""

from __future__ import annotations

import asyncio
from datetime import UTC, timedelta

import pytest

from homeassistant.const import STATE_UNKNOWN

from custom_components.catmat.shared import async_get_broker

from .conftest import bring_online, call, until

START = "55AA010100CC"
NIGHTLY = [0, 0, 8, 0, 1, 1]  # midnight, 8 h, daily, on
NIGHTLY_FRAME = "55AA08000008000101CC"
FAHRENHEIT = "55AA030100CC"


@pytest.fixture
async def mat(mat, wall):
    """A mat with a nightly schedule, at 14:00:10."""
    mat.schedule = list(NIGHTLY)
    mat.fahrenheit = True
    mat.clock = (14, 0)
    yield mat
    assert START not in mat.commands()


async def _power_cut(hass, entry, mat, wall, *, minutes: int = 10) -> None:
    """The power goes, and comes back after `minutes`; one minute later the mat is on Wi-Fi again."""
    await mat.go_offline()
    await until(lambda: not entry.runtime_data.connected)
    mat.lose_power()
    mat.received.clear()
    wall.time += timedelta(minutes=minutes + 1)
    mat.clock = (0, 1)


# -- power cut ----------------------------------------------------------------------------------


async def test_a_power_cut_costs_nothing(hass, entry, mat, wall) -> None:
    await bring_online(hass, entry, mat)
    assert mat.commands() == []
    assert hass.states.get("sensor.mat_last_power_cut").state == STATE_UNKNOWN

    await _power_cut(hass, entry, mat, wall)
    await bring_online(hass, entry, mat)
    await until(lambda: len(mat.commands()) == 3)
    assert mat.commands() == ["55AA100E0BCC", NIGHTLY_FRAME, FAHRENHEIT]  # the clock first
    await until(lambda: hass.states.get("sensor.mat_last_power_cut").attributes.get("settings_restored"))

    assert (mat.clock, mat.schedule, mat.fahrenheit) == ((14, 11), NIGHTLY, True)
    assert hass.states.get("switch.mat_schedule").state == "on"
    assert hass.states.get("time.mat_schedule_start").state == "00:00:00"
    cut = hass.states.get("sensor.mat_last_power_cut")
    assert cut.state == (wall.time - timedelta(minutes=11)).astimezone(UTC).isoformat(timespec="seconds")
    assert cut.attributes["power_back"] == (wall.time - timedelta(minutes=1)).isoformat(timespec="seconds")


async def test_the_schedule_waits_for_the_clock(hass, entry, mat, wall) -> None:
    """After a power cut the mat's clock is at 00:00, exactly when a midnight schedule starts."""
    await bring_online(hass, entry, mat)
    await _power_cut(hass, entry, mat, wall)
    mat.clock = (0, 0)
    mat.refuses = {0x10}
    await bring_online(hass, entry, mat)
    for _ in range(5):
        mat.push_status()
        await asyncio.sleep(0.05)
    assert mat.commands() == ["55AA100E0BCC"]
    assert hass.states.get("sensor.mat_last_power_cut").attributes["settings_restored"] is None


async def test_settings_survive_a_restart_of_home_assistant_during_the_power_cut(hass, entry, mat, wall) -> None:
    await bring_online(hass, entry, mat)
    await _power_cut(hass, entry, mat, wall)
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    await bring_online(hass, entry, mat)
    await until(lambda: hass.states.get("sensor.mat_last_power_cut").attributes.get("settings_restored"))
    assert (mat.schedule, mat.fahrenheit) == (NIGHTLY, True)


async def test_a_changed_schedule_after_the_power_cut_is_the_one_that_counts(hass, entry, mat, wall, ble_side) -> None:
    await bring_online(hass, entry, mat)
    await _power_cut(hass, entry, mat, wall)
    ble_side.fails = True
    await mat.go_online(async_get_broker(hass).port)
    await until(lambda: entry.runtime_data.connected)
    mat.push_status()
    await until(lambda: hass.states.get("sensor.mat_last_power_cut").state != STATE_UNKNOWN)
    edit = hass.async_create_task(call(hass, "time", "set_value", entity_id="time.mat_schedule_start", time="06:45:00"))
    await asyncio.sleep(0.05)
    ble_side.fails = False
    await edit
    await until(lambda: hass.states.get("sensor.mat_last_power_cut").attributes.get("settings_restored"))
    assert mat.schedule == [6, 45, 8, 0, 1, 1]
    assert NIGHTLY_FRAME not in mat.commands()


async def test_gives_up_when_the_mat_does_not_take_its_schedule_back(hass, entry, mat, wall, caplog) -> None:
    caplog.set_level("WARNING")
    await bring_online(hass, entry, mat)
    await _power_cut(hass, entry, mat, wall)
    mat.refuses = {0x08}
    await bring_online(hass, entry, mat)
    for _ in range(20):
        mat.push_status()
        await asyncio.sleep(0.5)
        if hass.states.get("sensor.mat_last_power_cut").attributes.get("settings_restored") is False:
            break
    assert "lost its schedule in a power cut" in caplog.text
    assert mat.commands().count(NIGHTLY_FRAME) == 6  # three attempts, two frames each
    for _ in range(3):
        mat.push_status()
        await asyncio.sleep(0.1)
    assert len(mat.commands()) == 7  # and the clock

    mat.refuses = set()
    await mat.go_offline()
    await until(lambda: not entry.runtime_data.connected)
    await bring_online(hass, entry, mat)  # the next connect is a new chance
    await until(lambda: mat.schedule == NIGHTLY)


async def test_a_reconnect_is_not_a_power_cut(hass, entry, mat, wall) -> None:
    await bring_online(hass, entry, mat)
    await mat.go_offline()
    await until(lambda: not entry.runtime_data.connected)
    wall.time += timedelta(minutes=5)
    mat.clock = (14, 5)
    await bring_online(hass, entry, mat)
    assert mat.commands() == []
    assert hass.states.get("sensor.mat_last_power_cut").state == STATE_UNKNOWN


async def test_a_deleted_schedule_is_not_brought_back(hass, entry, mat, wall) -> None:
    """Switched off at the mat's own controller or in the app: that is a schedule too."""
    await bring_online(hass, entry, mat)
    mat.schedule = [0, 0, 8, 0, 1, 0]
    mat.push_status()
    await until(lambda: hass.states.get("switch.mat_schedule").state == "off")
    await _power_cut(hass, entry, mat, wall)
    await bring_online(hass, entry, mat)
    await until(lambda: hass.states.get("sensor.mat_last_power_cut").attributes.get("settings_restored"))
    assert mat.schedule == [0, 0, 8, 0, 1, 0]


# -- clock --------------------------------------------------------------------------------------


async def test_a_wrong_clock_is_set_to_the_nearest_minute(hass, entry, mat, wall) -> None:
    mat.clock = (13, 50)
    wall.time += timedelta(seconds=35)  # 14:00:45
    await bring_online(hass, entry, mat)
    await until(lambda: mat.commands() == ["55AA100E01CC"])


async def test_a_clock_that_is_half_a_day_off_is_wrong_too(hass, entry, mat, wall) -> None:
    """The vendor app overlooks this one, and the mat would heat at noon instead of midnight."""
    mat.clock = (2, 0)
    await bring_online(hass, entry, mat)
    await until(lambda: mat.commands() == ["55AA100E00CC"])


async def test_the_clock_is_not_set_before_the_controls_work(hass, entry, mat, wall, ble_side) -> None:
    mat.clock = (13, 50)
    ble_side.fails = True
    await mat.go_online(async_get_broker(hass).port)
    await until(lambda: entry.runtime_data.connected)
    mat.push_status()
    await asyncio.sleep(0.5)
    assert mat.commands() == []
    ble_side.fails = False
    await until(lambda: mat.clock == (14, 0))


async def test_a_refused_clock_is_not_hammered(hass, entry, mat, wall, clock) -> None:
    mat.clock = (13, 50)
    mat.refuses = {0x10}
    await bring_online(hass, entry, mat)
    for _ in range(5):
        mat.push_status()
        await asyncio.sleep(0.02)
    assert len(mat.commands()) == 1
    for _ in range(4):
        await clock.jump(16)
        mat.push_status()
        await asyncio.sleep(0.05)
    assert len(mat.commands()) == 2


async def test_the_clock_does_not_jump_over_the_start_of_the_schedule(hass, entry, mat, wall) -> None:
    mat.schedule = [13, 58, 8, 0, 1, 1]
    mat.clock = (13, 56)  # 14:00 now: setting it would skip 13:58, and with it the whole run
    await bring_online(hass, entry, mat)
    await asyncio.sleep(0.1)
    assert mat.commands() == []
    mat.clock = (13, 59)  # it started; the rest of the way is harmless
    wall.time += timedelta(minutes=3)
    mat.push_status()
    await until(lambda: mat.commands() == ["55AA100E03CC"])


# -- Fast heat ----------------------------------------------------------------------------------


async def test_the_target_returns_when_fast_heat_ends_by_itself(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    mat.running = mat.fast_heat = True
    mat.target = 55
    mat.push_status()
    await until(lambda: hass.states.get("switch.mat_fast_heat").state == "on")
    mat.fast_heat, mat.target = False, 50
    mat.push_status()
    await until(lambda: mat.commands() == ["55AA022600CC"])
    await until(lambda: hass.states.get("climate.mat").attributes["temperature"] == 38)
    assert mat.running


async def test_a_stop_during_fast_heat_does_not_leave_the_next_run_at_55(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    mat.running = mat.fast_heat = True
    mat.target = 55
    mat.push_status()
    await until(lambda: hass.states.get("switch.mat_fast_heat").state == "on")
    await call(hass, "climate", "turn_off", entity_id="climate.mat")
    await until(lambda: mat.commands() == ["55AA010000CC", "55AA022600CC"])
    assert (mat.running, mat.target) == (False, 38)


async def test_the_target_never_goes_up_by_itself(hass, entry, mat) -> None:
    mat.target = 52
    await bring_online(hass, entry, mat)
    mat.running = mat.fast_heat = True
    mat.target = 55
    mat.push_status()
    await until(lambda: hass.states.get("switch.mat_fast_heat").state == "on")
    mat.fast_heat, mat.target = False, 50
    mat.push_status()
    await until(lambda: hass.states.get("climate.mat").attributes["temperature"] == 50)
    await asyncio.sleep(0.1)
    assert mat.commands() == []


async def test_a_target_chosen_at_the_mat_ends_fast_heat_and_stays(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    mat.running = mat.fast_heat = True
    mat.target = 55
    mat.push_status()
    await until(lambda: hass.states.get("switch.mat_fast_heat").state == "on")
    mat.fast_heat, mat.target = False, 45
    mat.push_status()
    await until(lambda: hass.states.get("climate.mat").attributes["temperature"] == 45)
    await asyncio.sleep(0.1)
    assert mat.commands() == []


async def test_a_target_the_user_set_during_fast_heat_stays(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    mat.running = mat.fast_heat = True
    mat.target = 55
    mat.push_status()
    await until(lambda: hass.states.get("switch.mat_fast_heat").state == "on")
    await call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=42)
    await asyncio.sleep(0.1)
    assert mat.commands() == ["55AA022A00CC"]
    assert (mat.fast_heat, mat.target) == (False, 42)
