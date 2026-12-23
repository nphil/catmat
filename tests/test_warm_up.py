"""`catmat.warm_up`: one run with its own target and length, for automations. The user's own settings come back afterwards.

They must come back whatever happens in between, and nothing may start the mat a second time.
"""

from __future__ import annotations

import asyncio

import pytest
import voluptuous as vol

from homeassistant.core import Event, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.util.unit_system import US_CUSTOMARY_SYSTEM

from custom_components.catmat import mat as mat_module

from .conftest import bring_online, call, until

ON, OFF = "55AA010100CC", "55AA010000CC"
USUAL = ["55AA022600CC", "55AA050700CC"]  # 38 degrees, 7 hours


def _set(celsius: int, hours: int) -> list[str]:
    return [f"55AA02{celsius:02X}00CC", f"55AA05{hours:02X}00CC"]


@pytest.fixture
async def mat(mat, wall):
    """Off, 38 degrees and 7 hours for the next run. At 14:00:10; the schedule is off."""
    mat.clock = (14, 0)
    return mat


async def _warm_up(hass, temperature: float = 30, hours: float | str = 2) -> None:
    await call(hass, "catmat", "warm_up", entity_id="climate.mat", temperature=temperature, hours=hours)


async def _reports(entry, mat, number: int = 4) -> None:
    device = entry.runtime_data
    for _ in range(number):
        before = device._heard
        mat.push_status()
        await until(lambda: device._heard != before)
        await asyncio.sleep(0.05)


def _shown(hass) -> tuple[str, float, str]:
    climate = hass.states.get("climate.mat")
    return climate.state, climate.attributes["temperature"], hass.states.get("number.mat_timer").state


async def _settles_on_the_usual(entry, mat) -> None:
    async with asyncio.timeout(8):
        while mat.running or (mat.target, mat.preset) != (38, (6, 59)):
            await _reports(entry, mat, 1)


def _ends(mat) -> None:
    """The time is up: the mat switches itself off and shows the length of the next run."""
    mat.running, mat.timer = False, mat.preset


async def test_a_warm_up_has_its_own_target_and_length_and_leaves_no_trace(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await _warm_up(hass)
    assert mat.commands() == [*_set(30, 2), ON]
    assert _shown(hass) == ("heat", 30, "2")
    await _reports(entry, mat)
    assert mat.commands() == [*_set(30, 2), ON]
    _ends(mat)
    await _reports(entry, mat)
    assert mat.commands() == [*_set(30, 2), ON, *USUAL]
    assert _shown(hass) == ("off", 38, "7")
    await _reports(entry, mat)
    assert len(mat.commands()) == 5


async def test_it_also_comes_back_when_the_user_switches_off(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await _warm_up(hass)
    await call(hass, "climate", "turn_off", entity_id="climate.mat")
    await until(lambda: mat.commands() == [*_set(30, 2), ON, OFF, *USUAL])
    assert not mat.running


@pytest.mark.parametrize("over", [False, True])
async def test_it_comes_back_after_a_restart_in_the_middle(hass, entry, mat, over) -> None:
    """Also when the warm-up ended while Home Assistant was away."""
    await bring_online(hass, entry, mat)
    await _warm_up(hass)
    assert await hass.config_entries.async_unload(entry.entry_id)
    await mat.go_offline()
    if over:
        _ends(mat)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    await bring_online(hass, entry, mat)
    if not over:
        await _reports(entry, mat)
        assert mat.commands() == [*_set(30, 2), ON]
        _ends(mat)
    await _reports(entry, mat)
    assert mat.commands() == [*_set(30, 2), ON, *USUAL]
    assert not mat.running


async def test_a_scheduled_run_that_takes_over_gets_the_usual_target_at_once(hass, entry, mat, wall) -> None:
    """The bed would be at the warm-up's temperature for the whole night."""
    mat.schedule = [22, 0, 8, 0, 1, 1]
    wall.time = wall.time.replace(hour=21)
    mat.clock = (21, 0)
    await bring_online(hass, entry, mat)
    await _warm_up(hass)
    wall.time = wall.time.replace(hour=22)
    mat.clock, mat.timer = (22, 0), (7, 59)
    await _reports(entry, mat)
    assert mat.commands() == [*_set(30, 2), ON, USUAL[0]]  # not the length: that is the schedule's now
    assert mat.running
    _ends(mat)
    wall.time = wall.time.replace(day=24, hour=6, minute=1)
    mat.clock = (6, 1)
    await _reports(entry, mat)
    assert mat.commands() == [*_set(30, 2), ON, *USUAL]


async def test_a_warm_up_inside_the_scheduled_hours_is_not_taken_for_the_schedule(hass, entry, mat, wall) -> None:
    """The user ended the night early, and later it got too cold."""
    mat.schedule = [8, 0, 8, 0, 1, 1]
    await bring_online(hass, entry, mat)
    await _warm_up(hass)
    await _reports(entry, mat)
    assert mat.commands() == [*_set(30, 2), ON]


async def test_what_the_user_sets_meanwhile_stays(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await _warm_up(hass)
    await call(hass, "climate", "set_temperature", entity_id="climate.mat", temperature=33)
    await call(hass, "number", "set_value", entity_id="number.mat_timer", value=5)  # of this run only
    _ends(mat)
    await _reports(entry, mat)
    assert mat.commands() == [*_set(30, 2), ON, *_set(33, 5), USUAL[1]]
    assert _shown(hass) == ("off", 33, "7")


async def test_a_second_warm_up_does_not_take_the_first_for_the_usual(hass, entry, mat, monkeypatch) -> None:
    await bring_online(hass, entry, mat)
    await _warm_up(hass)
    mat.refuses = {0x02, 0x05}
    monkeypatch.setattr(mat_module, "COMMAND_TIMEOUT", 0.3)
    _ends(mat)
    await _reports(entry, mat, 1)
    mat.refuses = set()
    await _warm_up(hass, 45, 3)
    assert (mat.target, mat.preset) == (45, (2, 59))
    _ends(mat)
    await _settles_on_the_usual(entry, mat)


async def test_a_mat_that_is_on_is_left_alone(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    await call(hass, "climate", "turn_on", entity_id="climate.mat")
    with pytest.raises(ServiceValidationError, match="already on"):
        await _warm_up(hass)
    assert mat.commands() == [ON]


async def test_a_mat_that_does_not_start_gets_its_settings_back(hass, entry, mat, monkeypatch) -> None:
    monkeypatch.setattr(mat_module, "COMMAND_TIMEOUT", 0.8)
    mat.refuses = {0x01}
    await bring_online(hass, entry, mat)
    with pytest.raises(HomeAssistantError):
        await _warm_up(hass)
    await _settles_on_the_usual(entry, mat)


async def test_an_automation_that_reacts_to_a_quick_look(hass, entry, mat, monkeypatch) -> None:
    """The reading comes in the middle of the look, right before the mat is switched off again."""
    monkeypatch.setattr(mat_module, "LOOK_WAITS", (0.03,) * 150)
    monkeypatch.setattr(mat_module, "LOOK_AT_LEAST", 0.05)
    mat.measured, mat.true = 38, 17
    await bring_online(hass, entry, mat)
    calls: list[asyncio.Task] = []

    @callback
    def _too_cold(event: Event) -> None:
        if event.data["entity_id"] == "sensor.mat_temperature" and event.data["new_state"].state == "17" and not calls:
            calls.append(hass.async_create_task(_warm_up(hass)))

    hass.bus.async_listen("state_changed", _too_cold)
    await call(hass, "button", "press", entity_id="button.mat_refresh")
    await until(lambda: calls and calls[0].done())
    calls[0].result()
    await _reports(entry, mat)
    assert mat.running
    assert mat.commands()[-1] == ON
    assert _shown(hass) == ("heat", 30, "2")
    assert not entry.runtime_data.memory.data.looking
    _ends(mat)
    await _reports(entry, mat)
    assert mat.commands()[-2:] == USUAL


async def test_after_a_stopped_fast_heat_the_usual_target_is_not_its_55_degrees(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    mat.running, mat.fast_heat, mat.target = True, True, 55
    mat.push_status()
    await until(lambda: entry.runtime_data.memory.data.fast)
    mat.running = mat.fast_heat = False  # stopped at the controller
    mat.refuses = {0x02}
    mat.push_status()
    await until(lambda: not entry.runtime_data.view.running)
    mat.refuses = set()
    await _warm_up(hass)
    await _reports(entry, mat)
    assert mat.running and not mat.fast_heat and mat.target == 30
    _ends(mat)
    await _settles_on_the_usual(entry, mat)


async def test_fahrenheit_and_numbers_as_helpers_give_them(hass, entry, mat) -> None:
    hass.config.units = US_CUSTOMARY_SYSTEM
    await bring_online(hass, entry, mat)
    await _warm_up(hass, "100.0", "2.0")
    assert mat.commands() == [*_set(38, 2), ON]


@pytest.mark.parametrize(("temperature", "hours", "error"), [(26, 2, ServiceValidationError), (56, 2, ServiceValidationError), (30, 0, vol.Invalid), (30, 24, vol.Invalid)])
async def test_nonsense_is_refused(hass, entry, mat, temperature, hours, error) -> None:
    await bring_online(hass, entry, mat)
    with pytest.raises(error):
        await _warm_up(hass, temperature, hours)
    assert mat.commands() == []
