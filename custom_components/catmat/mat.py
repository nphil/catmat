"""Runtime model of one mat: is it there, what does it report, and did it do what it was told?"""

from __future__ import annotations

import asyncio
from collections import Counter, deque
from collections.abc import Awaitable, Callable, Sequence
import contextlib
from dataclasses import dataclass, field, replace
from datetime import datetime, time, timedelta
import logging
from time import monotonic
from typing import TYPE_CHECKING

from homeassistant.components import bluetooth
from homeassistant.const import CONF_ADDRESS
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_call_later, async_track_time_interval
from homeassistant.util import dt as dt_util

from . import protocol
from .broker import CatMatBroker, DeviceLink
from .const import (
    BLUETOOTH_FRESH,
    CLOCK_SYNC_MIN_INTERVAL,
    COMMAND_GAP,
    COMMAND_TIMEOUT,
    COMMAND_TRIES,
    CONF_COMMAND_TOPIC,
    CONF_PASSWORD_MQTT,
    CONF_USERNAME,
    CONFIRM_WAITS,
    DEFAULT_SCHEDULE_HOURS,
    DOMAIN,
    DROP_AFTER,
    HOLD,
    LOOK_AT_LEAST,
    LOOK_SAMPLES,
    LOOK_UNSEEN,
    LOOK_WAITS,
    READING_LASTS,
    STALE_AFTER,
    SUBSCRIBE_GRACE,
    TICK,
    Connection,
)
from .controls import Controls
from .memory import MemoryStore
from .protocol import AFTER_FAST_HEAT_C, FAST_HEAT_C, MatStatus, Schedule
from .steady import Steady

if TYPE_CHECKING:
    from homeassistant.config_entries import ConfigEntry

_LOGGER = logging.getLogger(__name__)

# After this many failures in a row the integration stops trying to put something back.
_GIVE_UP_AFTER = 3
# Two reports in a row are at most this far apart.
_ONE_REPORT = 10.0


@dataclass(frozen=True, slots=True)
class _Step:
    """One frame, and how the mat's status looks once it obeyed. The frame is built when it is sent."""

    frame: Callable[[], bytes]
    done: Callable[[MatStatus], bool]
    needed: Callable[[MatStatus], bool] = lambda _status: True
    waits: tuple[float, ...] = CONFIRM_WAITS  # for the mat's answer; a status request goes out in between


@dataclass(eq=False, slots=True)
class _Change:
    """Something the user asked for, shown at once and followed until the mat reports it."""

    apply: Callable[[MatStatus], MatStatus]
    done: Callable[[MatStatus], bool] | None = None  # of the step that waits for its answer
    confirmed: bool = False
    wake: asyncio.Event = field(default_factory=asyncio.Event)


class _Replaced(Exception):
    """A newer change of the same thing took over."""


class CatMatDevice:
    """One mat. It reports by itself every 6 s; those reports are the state, and their absence is the outage.

    Nothing here starts heating without a user action. By itself it sends status requests, the clock, the user's own
    schedule and display unit after a power cut, the user's own (lower) target after Fast heat, and the user's own target
    and run length after a warm-up. Only if the user chose so it also switches the mat on for the two seconds it takes to
    measure (`_async_look`).
    """

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, broker: CatMatBroker, memory: MemoryStore) -> None:
        self.hass = hass
        self.entry = entry
        self.broker = broker
        self.memory = memory
        self.link = DeviceLink(
            entry.data[CONF_USERNAME],
            entry.data[CONF_PASSWORD_MQTT],
            entry.data[CONF_COMMAND_TOPIC],
            on_connected=self._on_connected,
            on_ready=self._on_ready,
            on_disconnected=self._on_disconnected,
            on_message=self._on_message,
        )
        self.controls = Controls(
            hass,
            entry,
            memory,
            self.link,
            ask=self._async_ask,
            reconnect=lambda: broker.drop(self.link),
            changed=self._controls_changed,
            note=self.note,
        )
        self.connected = False  # an MQTT session is open
        self.status: MatStatus | None = None  # the last report, for as long as it may be shown
        self.view: MatStatus | None = None  # the same with the changes under way on top: what the entities show
        self.events: deque[str] = deque(maxlen=60)
        self.counts: Counter[str] = Counter()
        self._steady = Steady()
        self._heard = self._connected_at = self._ticked = monotonic()
        self._taken = float("-inf")  # when the last report was used
        self._reading: int | None = None  # the last true one, and when: the mat measures only while it is on
        self._read_at = self._looked = float("-inf")
        self._read_time: datetime | None = None
        self._samples: list[tuple[float, int]] | None = None  # of the look that is going on
        self._last_report: datetime | None = None
        self._first_report = True  # of this MQTT session
        self._bluetooth_works = False  # the mat was heard over Bluetooth in this run, so its silence means something
        self._changes: dict[str, _Change] = {}
        self._shown: object = None
        self._listeners: list[CALLBACK_TYPE] = []
        self._lock = asyncio.Lock()
        self._last_send = 0.0
        self._last_clock_sync = float("-inf")
        self._job: asyncio.Task[None] | None = None
        self._job_failures = 0
        self._stop_ticking: CALLBACK_TYPE | None = None
        self._cancel_subscribe_check: CALLBACK_TYPE | None = None

    # -- lifecycle ----------------------------------------------------------------------------

    def start(self) -> None:
        self._stop_ticking = async_track_time_interval(self.hass, self._tick, timedelta(seconds=TICK))
        self.broker.register(self.link)

    def stop(self) -> None:
        if self._stop_ticking is not None:
            self._stop_ticking()
        self._cancel_check()
        self.controls.stop()
        if self._job is not None:
            self._job.cancel()
        abandoned, self._changes = self._changes, {}
        for change in abandoned.values():
            change.wake.set()
        self.broker.unregister(self.link)
        self.connected = False
        self._listeners.clear()
        for issue in ("not_subscribed", "commands_not_armed"):
            self._set_issue(issue, False)

    @callback
    def remember_when(self) -> None:
        """Before Home Assistant goes away: when the mat was last heard, to tell a power cut from a long pause later."""
        if self._last_report is not None:
            self.memory.data.last_seen = self._last_report.isoformat(timespec="seconds")
            self.memory.save()

    @callback
    def note(self, event: str) -> None:
        """One line of the diary in the diagnostics download."""
        _LOGGER.debug("%s: %s", self.entry.title, event)
        self.events.append(f"{dt_util.now().isoformat(timespec='seconds')} {event}")

    # -- what the entities show ---------------------------------------------------------------

    @property
    def _alive(self) -> bool:
        """The connection is open and not silent (a new one gets time for its first report)."""
        return self.connected and monotonic() - max(self._heard, self._connected_at) < STALE_AFTER

    @property
    def talking(self) -> bool:
        return self._alive and self.status is not None

    @property
    def temperature(self) -> int | None:
        """Live while the mat is on. While it is off, the last true reading for as long as that says something."""
        if self.view is None:
            return None
        if self.view.running and self._steady.temperature is not None:
            return self._steady.temperature
        lasts = self.memory.data.look_minutes * 60 + READING_LASTS
        return self._reading if monotonic() - self._read_at < lasts else None

    @property
    def measured_at(self) -> datetime | None:
        """When `temperature` was measured; None while it is live."""
        return self._read_time if self.temperature is not None and not self.view.running else None

    @property
    def warming(self) -> bool:
        """Running and still below its target. The mat does not report its element."""
        if self.view is None or not self.view.running:
            return False
        if (temperature := self.temperature) is None:
            return True
        # A target the user just changed counts before the mat reports it.
        if self.status is not None and self.view.target_c != self.status.target_c:
            return temperature < self.view.target_c
        return self._steady.warming

    @property
    def minutes_left(self) -> int | None:
        return self.view.timer_total if self.view is not None and self.view.running else None

    @property
    def connection(self) -> Connection:
        if self.talking:
            if self.controls.ready:
                return Connection.ONLINE
            return Connection.NO_CONTROLS if self.controls.blocked else Connection.ENABLING
        if self.connected or monotonic() - self._heard < HOLD:
            return Connection.RECONNECTING
        if self._heard_over_bluetooth():
            return Connection.NO_WIFI
        return Connection.NO_POWER if self._bluetooth_works else Connection.OFFLINE

    def _heard_over_bluetooth(self) -> bool:
        info = bluetooth.async_last_service_info(self.hass, self.entry.data[CONF_ADDRESS], connectable=False)
        return info is not None and monotonic() - info.time < BLUETOOTH_FRESH

    @callback
    def async_add_listener(self, update: CALLBACK_TYPE) -> CALLBACK_TYPE:
        self._listeners.append(update)

        @callback
        def remove() -> None:
            if update in self._listeners:
                self._listeners.remove(update)

        return remove

    @callback
    def _notify(self) -> None:
        """Recompute the view, wake waiting changes, and write the entities if anything they show changed."""
        view = self.status
        if view is not None:
            for change in self._changes.values():
                view = change.apply(view)
            if self._left_on(view) and monotonic() - self._looked < LOOK_UNSEEN:
                view = replace(view, running=False)
        self.view = view
        for change in self._changes.values():
            change.wake.set()
        memory = self.memory.data
        shown = (
            view and replace(view, measured_c=0),
            self.temperature,
            self.measured_at,
            memory.look_minutes,
            self.warming,
            self.connection,
            self.controls.ready,
            memory.power_cut,
            memory.restored,
        )
        if shown == self._shown:
            return
        self._shown = shown
        self._set_issue("commands_not_armed", self.controls.blocked)
        for update in list(self._listeners):
            update()

    # -- the link -----------------------------------------------------------------------------

    @callback
    def _on_connected(self) -> None:
        self.note(f"connected after {monotonic() - self._heard:.0f} s without a report")
        self.connected = True
        self._connected_at = monotonic()
        self._first_report = True
        self._cancel_check()
        self._cancel_subscribe_check = async_call_later(self.hass, SUBSCRIBE_GRACE, self._check_subscribed)
        self.controls.start()
        self._notify()

    @callback
    def _on_ready(self) -> None:
        """The mat subscribed to its command topic."""
        self._set_issue("not_subscribed", False)

    @callback
    def _on_disconnected(self) -> None:
        self.note("disconnected")
        self.counts["disconnects"] += 1
        self.connected = False
        self._cancel_check()
        self.controls.stop()
        self._notify()

    @callback
    def _tick(self, _now: datetime) -> None:
        """Every few seconds: silence is the only sign of a dead link."""
        now = monotonic()
        was_stuck, self._ticked = now - self._ticked > 3 * TICK, now
        if was_stuck:
            return  # Home Assistant itself did not listen; the reports are waiting to be read
        if self._heard_over_bluetooth():
            self._bluetooth_works = True
        if self.status is not None and now - self._heard > HOLD:
            self.note("gone")
            self.counts["outages"] += 1
            self.status = None
            self._steady = Steady()
        if self.connected and now - max(self._heard, self._connected_at) > DROP_AFTER:
            self.note("closed a silent connection")
            self.broker.drop(self.link)
        self._notify()

    @callback
    def _check_subscribed(self, _now: datetime) -> None:
        """Connected but never subscribed to the command topic: controls cannot work, say so."""
        self._cancel_subscribe_check = None
        if self.connected and not self.link.ready:
            _LOGGER.warning("Mat %s is connected but not listening for commands; run Reconfigure", self.entry.title)
            self._set_issue("not_subscribed", True)

    def _cancel_check(self) -> None:
        if self._cancel_subscribe_check is not None:
            self._cancel_subscribe_check()
            self._cancel_subscribe_check = None

    @callback
    def _set_issue(self, key: str, active: bool) -> None:
        issue_id = f"{key}_{self.entry.entry_id}"
        if not active:
            ir.async_delete_issue(self.hass, DOMAIN, issue_id)
            return
        ir.async_create_issue(
            self.hass,
            DOMAIN,
            issue_id,
            is_fixable=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key=key,
            translation_placeholders={"name": self.entry.title},
        )

    @callback
    def _controls_changed(self) -> None:
        self._notify()
        self._upkeep()

    # -- reports ------------------------------------------------------------------------------

    @callback
    def _on_message(self, topic: str, payload: bytes) -> None:
        _LOGGER.debug("RX %s", payload.hex().upper())
        status = protocol.parse_status(payload)
        if status is None:
            _LOGGER.debug("Ignoring a %d-byte message from the mat that is not a status frame", len(payload))
            return
        self._heard = monotonic()
        self.controls.heard()
        if not status.timer_plausible:
            if self._heard - self._taken < _ONE_REPORT:
                return  # the one garbled report at the end of a run; the next one, 6 s later, is right
            status = replace(status, timer_hours=0, timer_minutes=0)
        self._taken = self._heard
        self.status = status
        self._steady.update(status, self._heard)
        if self._samples is not None:
            if status.running:
                self._samples.append((self._heard, status.measured_c))
        elif (reading := self._steady.temperature) is not None:
            self._read(reading)
        for change in self._changes.values():
            if change.done is not None and change.done(status):
                change.confirmed = True
        self._remember(status)
        self._notify()
        self._upkeep()

    def _read(self, celsius: int) -> None:
        self._reading, self._read_at, self._read_time = celsius, self._heard, dt_util.now()

    def _remember(self, status: MatStatus) -> None:
        """Keep what a power cut wipes, and notice when it did."""
        memory = self.memory.data
        now = dt_util.now()
        if self._first_report:
            self._first_report = False
            self._check_power_cut(status, now)
            if memory.schedule is not None and status.schedule_blank:
                memory.restoring = True
        self._last_report = now

        if not memory.restoring:
            if not status.schedule_blank:
                memory.schedule = status.schedule
            memory.fahrenheit = status.fahrenheit

        # After Fast heat the mat stays at 50 degrees, or at 55 when it was stopped, and then even starts in Fast heat.
        if status.fast_heat:
            memory.fast = True
        elif memory.fast and (
            status.sleep_mode  # the mat puts the target back itself when Sleep ends
            or memory.target is None
            or status.target_c not in (FAST_HEAT_C, AFTER_FAST_HEAT_C)
            or status.target_c <= memory.target
        ):
            memory.fast = False
        if not (memory.fast or status.fast_heat or status.sleep_mode):
            memory.target = status.target_c
        self.memory.save()

    def _check_power_cut(self, status: MatStatus, now: datetime) -> None:
        """After a power cut the mat is off, has measured nothing yet, and its clock counts from midnight."""
        memory = self.memory.data
        last_seen = self._last_report or (dt_util.parse_datetime(memory.last_seen) if memory.last_seen else None)
        running_for = timedelta(hours=status.clock_hour, minutes=status.clock_minute)
        if (
            last_seen is None
            or status.running
            or status.measured_c
            or not protocol.clock_is_wrong(status, now)
            or running_for > now - last_seen + timedelta(minutes=2)
        ):
            return
        back = now - running_for
        memory.power_back = back.isoformat(timespec="seconds")
        memory.power_cut = (self._last_report or back).isoformat(timespec="seconds")
        memory.restored = None
        memory.restoring = memory.schedule is not None or memory.fahrenheit is not None
        self.counts["power_cuts"] += 1
        self.note("power was cut")

    # -- what the integration does by itself -----------------------------------------------------

    @callback
    def _upkeep(self) -> None:
        """Put right what the mat lost or got wrong, one thing at a time. Nothing in here starts the heater."""
        if self._job is not None or self.status is None or not self.controls.ready:
            return
        if (job := self._next_job(self.status)) is not None:
            # Not eager: a job that ends before it is assigned here would block all later ones.
            self._job = self.entry.async_create_background_task(
                self.hass, self._async_do(job), f"{DOMAIN} upkeep", eager_start=False
            )

    def _next_job(self, status: MatStatus) -> Callable[[], Awaitable[None]] | None:
        memory = self.memory.data
        if self._left_on(status):
            return lambda: self._async_power(False)
        if "run" not in self._changes:
            memory.looking = False
        clock_is_wrong = protocol.clock_is_wrong(status, dt_util.now())
        if self._clock_is_due(status) and monotonic() - self._last_clock_sync > CLOCK_SYNC_MIN_INTERVAL:
            return self._async_set_clock
        # Clock first: after a power cut it counts from 00:00, and a schedule that starts at 00:00 would start right away.
        if memory.restoring and not clock_is_wrong:
            if memory.schedule is not None and status.schedule != memory.schedule and "schedule" not in self._changes:
                return lambda: self._async_send_schedule(memory.schedule)
            if memory.fahrenheit not in (None, status.fahrenheit) and "unit" not in self._changes:
                return lambda: self.async_set_fahrenheit(memory.fahrenheit)
            self._finish_restoring(True)
        if memory.fast and not status.fast_heat and not self._changes.keys() & {"target", "run"}:
            return lambda: self._async_send_target(memory.target)
        if memory.usual_hours is not None and (job := self._after_warm_up(status)) is not None:
            return job
        since = monotonic() - max(self._read_at, self._looked)
        if memory.look_minutes and since >= memory.look_minutes * 60 and self._may_look(status):
            return self._async_look
        return None

    async def _async_do(self, job: Callable[[], Awaitable[None]]) -> None:
        try:
            await job()
        except HomeAssistantError as err:
            if self.talking:  # a lost connection is no refusal
                self._job_failures += 1
            self.note(f"upkeep failed: {err}")
            if self._job_failures >= _GIVE_UP_AFTER:
                self._job_failures = 0
                self.memory.data.fast = False
                self._forget_warm_up()
                if self.memory.data.restoring:
                    self._finish_restoring(False)
            self._job = None  # the next report tries again
        else:
            self._job_failures = 0
            self._job = None
            self._upkeep()

    def _finish_restoring(self, worked: bool) -> None:
        self.memory.data.restoring = False
        self.memory.data.restored = worked
        self.memory.save()
        self.note("settings put back" if worked else "could not put the settings back")
        if not worked:
            _LOGGER.warning("%s lost its schedule in a power cut and did not take it back", self.entry.title)
        self._notify()

    def _after_warm_up(self, status: MatStatus) -> Callable[[], Awaitable[None]] | None:
        """The user's own target and run length come back when a warm-up is over. A scheduled run that takes over keeps its
        own length, but gets the target back at once.
        """
        memory = self.memory.data
        if self._changes or status.fast_heat or status.sleep_mode:
            return None
        if status.running and not self._schedule_took_over(status):
            return None
        if memory.usual_target not in (None, status.target_c):
            return lambda: self._async_send_target(memory.usual_target)
        if status.running:
            return None
        if status.timer_hours_up != memory.usual_hours:
            return lambda: self._async_send_timer(memory.usual_hours)
        self._forget_warm_up()
        return None

    def _schedule_took_over(self, status: MatStatus) -> bool:
        """When the scheduled start comes during a warm-up, the mat runs on for the schedule's length with the target it has."""
        since = dt_util.parse_datetime(self.memory.data.warm_since or "")
        return since is not None and protocol.schedule_began_within(status, dt_util.now() - since)

    def _forget_warm_up(self) -> None:
        memory = self.memory.data
        memory.usual_target = memory.usual_hours = memory.warm_since = None
        self.memory.save()

    def _may_look(self, status: MatStatus) -> bool:
        memory = self.memory.data
        busy = status.running or self._changes or memory.fast or memory.restoring or memory.usual_hours is not None
        return not busy and not protocol.schedule_is_near(status)

    def _left_on(self, status: MatStatus) -> bool:
        """A look went wrong, and the mat is still on because of it. A scheduled run that began meanwhile is none of that."""
        looking = self.memory.data.looking and "run" not in self._changes
        return looking and status.running and not protocol.schedule_is_on(status)

    async def _async_look(self) -> None:
        """Switch the mat on for the two seconds it takes to measure. The entities keep showing it as off.

        `looking` is on disk before the mat is on. Whatever goes wrong in between, `_next_job` switches it off again, and
        until then `_notify` hides it. A command of the user replaces the look, and then nothing is switched off.
        """
        self._looked = monotonic()
        self.memory.data.looking = True
        await self.memory.async_flush()
        self._samples = []
        try:
            await self._async_change(
                "run",
                [
                    self._START,
                    _Step(protocol.build_query, self._has_settled, waits=LOOK_WAITS),
                    _Step(lambda: protocol.build_power(False), lambda s: not s.running),
                ],
                lambda s: replace(s, running=False),
            )
        except HomeAssistantError as err:
            self.note(f"look failed: {err}")
            return
        finally:
            self._samples = None
        self.memory.data.looking = False
        await self.memory.async_flush()

    def _has_settled(self, status: MatStatus) -> bool:
        """The reading has arrived at the true one: it is taken over."""
        samples = self._samples or []
        last = [celsius for _, celsius in samples[-LOOK_SAMPLES:]]
        if len(last) < LOOK_SAMPLES or samples[-1][0] - samples[0][0] < LOOK_AT_LEAST or max(last) - min(last) > 1:
            return False
        self._read(status.measured_c)
        return True

    @staticmethod
    def _clock_is_due(status: MatStatus) -> bool:
        now = dt_util.now()
        return protocol.clock_is_wrong(status, now) and not protocol.clock_jumps_schedule(status, now)

    async def _async_set_clock(self) -> None:
        self._last_clock_sync = monotonic()
        await self._async_publish(self._clock_frame())

    @staticmethod
    def _clock_frame() -> bytes:
        return protocol.build_clock(*protocol.clock_to_send(dt_util.now()))

    # -- sending ------------------------------------------------------------------------------

    async def _async_publish(
        self, frame: bytes, qos: int = 1, topic: str | None = None, wanted: Callable[[], bool] = lambda: True
    ) -> None:
        async with self._lock:
            pause = COMMAND_GAP - (monotonic() - self._last_send)
            if pause > 0:
                await asyncio.sleep(pause)
            if not wanted():
                raise _Replaced
            _LOGGER.debug("TX %s", frame.hex().upper())
            if not self.connected or not self.broker.publish(self.link, frame, qos, topic):
                raise HomeAssistantError(translation_domain=DOMAIN, translation_key="not_connected")
            self._last_send = monotonic()

    async def _async_ask(self) -> None:
        """Ask for a status frame. Without a connection there is nobody to ask, which is fine."""
        try:
            await self._async_publish(protocol.build_query())
        except HomeAssistantError:
            pass

    async def async_send_raw(self, payload: bytes, qos: int, topic: str | None = None) -> None:
        """Advanced: send any payload to the mat's command topic or `topic`, without checks."""
        await self._async_publish(payload, qos, topic)

    async def async_refresh(self) -> None:
        """The Refresh button: a fresh temperature, a fresh status, or no more waiting between the attempts to get the
        controls working.
        """
        if self.controls.ready:
            if self.status is not None and self._may_look(self.status):
                await self._async_look()
            else:
                await self._async_publish(protocol.build_query())
        elif self.connected:
            self.controls.hurry()
        else:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="not_connected")

    async def _async_change(
        self, key: str, steps: Sequence[_Step], apply: Callable[[MatStatus], MatStatus]
    ) -> None:
        """Make the mat do something, and return when it reports that it did.

        A frame is sent at most twice, within `COMMAND_TIMEOUT` of the user's action, and never after a newer change of
        the same thing.
        """
        if self.status is None:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="not_connected")
        change = _Change(apply)
        self._replace(key)
        self._changes[key] = change
        self.counts["commands"] += 1
        self._notify()
        try:
            async with asyncio.timeout(COMMAND_TIMEOUT):
                for attempt in range(COMMAND_TRIES):
                    if attempt:
                        self.counts["second_tries"] += 1
                        self.note(f"no answer to {key}, trying again")
                        self.controls.doubt()
                    if await self._async_steps(key, change, steps):
                        return
        except _Replaced:
            return
        except TimeoutError:
            pass
        finally:
            if self._changes.get(key) is change:
                del self._changes[key]
                self._notify()
                self._upkeep()
        self.counts["failed"] += 1
        self.note(f"{key} failed")
        reason = "not_connected" if not self.talking else "not_confirmed" if self.controls.ready else "controls_not_ready"
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key=reason)

    def _replace(self, key: str) -> None:
        """End a change that is still under way: something newer decides now."""
        if (older := self._changes.pop(key, None)) is not None:
            older.wake.set()

    async def _async_steps(self, key: str, change: _Change, steps: Sequence[_Step]) -> bool:
        """Send the steps one after the other. False when the mat did not confirm one of them."""

        async def until(condition: Callable[[], bool]) -> None:
            while self._changes.get(key) is change:
                if condition():
                    return
                change.wake.clear()
                await change.wake.wait()
            raise _Replaced

        for step in steps:
            await until(lambda: self.talking and self.controls.ready)
            if self.status is not None and not step.needed(self.status):
                continue
            change.done, change.confirmed = step.done, False
            try:
                await self._async_publish(step.frame(), wanted=lambda: self._changes.get(key) is change)
            except HomeAssistantError:
                return False
            for number, wait in enumerate(step.waits):
                if number:
                    await self._async_ask()
                with contextlib.suppress(TimeoutError):
                    async with asyncio.timeout(wait):
                        await until(lambda: change.confirmed)
                if change.confirmed:
                    break
            else:
                return False
        return True

    # -- commands -----------------------------------------------------------------------------

    _START = _Step(lambda: protocol.build_power(True), lambda s: s.running, needed=lambda s: not s.running)

    async def async_set_running(self, on: bool) -> None:
        self.memory.data.looking = False
        await self._async_power(on)

    async def _async_power(self, on: bool) -> None:
        def apply(status: MatStatus) -> MatStatus:
            if on:
                return replace(status, running=True)
            target = self._normal_target(status) if status.fast_heat or status.sleep_mode else status.target_c
            return replace(status, running=False, fast_heat=False, sleep_mode=False, target_c=target)

        await self._async_change("run", [_Step(lambda: protocol.build_power(on), lambda s: s.running is on)], apply)

    async def async_warm_up(self, celsius: int, hours: int) -> None:
        """One run with its own target and length. `_after_warm_up` puts the user's own ones back; they are on disk first."""
        target = self._checked(protocol.build_set_temperature, celsius)
        timer = self._checked(protocol.build_timer, hours)
        view = self._require_view()
        if view.running:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="already_on")
        memory = self.memory.data
        memory.looking = False
        if memory.usual_hours is None:  # else those of the last warm-up have not come back yet
            memory.usual_target = self._normal_target(view) if memory.fast else view.target_c
            memory.usual_hours = view.timer_hours_up
        memory.warm_since = dt_util.now().isoformat(timespec="seconds")
        for key in ("target", "timer"):
            self._replace(key)
        await self.memory.async_flush()
        # Always all three frames. A quick look may be switching the mat off at this very moment, and only a start that
        # comes after that counts; and a target that is set ends what Fast heat left behind.
        await self._async_change(
            "run",
            [
                _Step(lambda: target, lambda s: s.target_c == celsius),
                _Step(lambda: timer, lambda s: s.timer_hours_up == hours),
                _Step(lambda: protocol.build_power(True), lambda s: s.running),
            ],
            lambda s: replace(s, running=True, target_c=celsius, timer_hours=hours, timer_minutes=0),
        )

    async def async_set_fast_heat(self, on: bool) -> None:
        """On starts the mat if it is off: a mat that is off would only take over the 55 degrees, for its next run."""
        if on:
            self.memory.data.looking = False
            await self._async_change(
                "run",
                [self._START, _Step(lambda: protocol.build_fast_heat(True), lambda s: s.fast_heat)],
                lambda s: replace(s, running=True, fast_heat=True, sleep_mode=False, target_c=FAST_HEAT_C),
            )
        elif self.view is not None and self.view.fast_heat:
            await self._async_change(
                "run",
                [
                    _Step(lambda: protocol.build_fast_heat(False), lambda s: not s.fast_heat),
                    _Step(
                        lambda: protocol.build_set_temperature(self.memory.data.target),
                        lambda s: s.target_c == self.memory.data.target,
                        needed=lambda s: self._normal_target(s) < s.target_c,
                    ),
                ],
                lambda s: replace(s, fast_heat=False, target_c=self._normal_target(s)),
            )

    async def async_set_sleep_mode(self, on: bool) -> None:
        """On starts the mat if it is off. Off lets the mat put its own target and timer back."""
        if on:
            self.memory.data.looking = False
            await self._async_change(
                "run",
                [self._START, _Step(lambda: protocol.build_sleep_mode(True), lambda s: s.sleep_mode)],
                lambda s: replace(s, running=True, sleep_mode=True, fast_heat=False, target_c=s.sleep_stages[0]),
            )
        elif self.view is not None and self.view.sleep_mode:
            await self._async_change(
                "run",
                [_Step(lambda: protocol.build_sleep_mode(False), lambda s: not s.sleep_mode)],
                lambda s: replace(s, sleep_mode=False, target_c=self._normal_target(s)),
            )

    @property
    def after_fast_heat(self) -> int | None:
        """The target Fast heat ends with, now or when switched on."""
        target = self.memory.data.target
        return None if target is None else min(target, AFTER_FAST_HEAT_C)

    def _normal_target(self, status: MatStatus) -> int:
        """The target to go back to after Fast heat or Sleep; after Fast heat never a higher one than the mat's own."""
        target = self.memory.data.target
        if target is None:
            return status.target_c
        return min(target, AFTER_FAST_HEAT_C) if status.fast_heat or self.memory.data.fast else target

    async def async_set_target(self, celsius: int) -> None:
        """Also while off, for the next run. During Fast heat or Sleep the mat leaves that mode by itself."""
        self._checked(protocol.build_set_temperature, celsius)
        self.memory.data.usual_target = None  # newer than what a warm-up would put back
        await self._async_send_target(celsius)

    async def _async_send_target(self, celsius: int) -> None:
        frame = protocol.build_set_temperature(celsius)
        self.memory.data.target = celsius
        await self._async_change(
            "target",
            [_Step(lambda: frame, lambda s: s.target_c == celsius)],
            lambda s: replace(s, target_c=celsius, fast_heat=False, sleep_mode=False),
        )

    async def async_set_timer(self, hours: int) -> None:
        self._checked(protocol.build_timer, hours)
        if self.memory.data.usual_hours is not None and self.view is not None and not self.view.running:
            self.memory.data.usual_hours = hours  # during a warm-up it is only the length of that run
        await self._async_send_timer(hours)

    async def _async_send_timer(self, hours: int) -> None:
        frame = protocol.build_timer(hours)
        await self._async_change(
            "timer",
            [_Step(lambda: frame, lambda s: s.timer_hours_up == hours)],
            lambda s: replace(s, timer_hours=hours, timer_minutes=0),
        )

    async def async_set_look(self, minutes: int) -> None:
        """How often to measure while off; 0 for never. The first look follows at once."""
        self.memory.data.look_minutes = minutes
        self.memory.save()
        self._read_at = self._looked = float("-inf")
        self._notify()
        self._upkeep()

    async def async_set_fahrenheit(self, fahrenheit: bool) -> None:
        self.memory.data.fahrenheit = fahrenheit
        await self._async_change(
            "unit",
            [_Step(lambda: protocol.build_unit(fahrenheit), lambda s: s.fahrenheit is fahrenheit)],
            lambda s: replace(s, fahrenheit=fahrenheit),
        )

    async def async_set_schedule(
        self,
        *,
        start: time | None = None,
        duration_hours: int | None = None,
        daily: bool | None = None,
        enabled: bool | None = None,
    ) -> None:
        """Change one or more fields. The mat takes them all in one frame, so the others go along as they are."""
        base = self._require_view()
        hour, minute, hours, minutes, repeats, on = (
            base.schedule if not base.schedule_blank else self.memory.data.schedule or (0, 0, 0, 0, False, False)
        )
        if not hours and not minutes:
            hours = DEFAULT_SCHEDULE_HOURS
        if start is not None:
            hour, minute = start.hour, start.minute
        if duration_hours is not None:
            hours, minutes = duration_hours, 0
        schedule = (
            hour,
            minute,
            hours,
            minutes,
            repeats if daily is None else daily,
            on if enabled is None else enabled,
        )
        self.memory.data.schedule = schedule
        await self._async_send_schedule(schedule)

    async def _async_send_schedule(self, schedule: Schedule) -> None:
        """With a wrong clock the mat would start at the wrong time, even right away, so the clock goes first."""
        frame = self._checked(protocol.build_schedule, *schedule)
        await self._async_change(
            "schedule",
            [
                _Step(self._clock_frame, lambda s: not self._clock_is_due(s), needed=self._clock_is_due),
                _Step(lambda: frame, lambda s: s.schedule == schedule),
            ],
            lambda s: replace(
                s,
                schedule_start_hour=schedule[0],
                schedule_start_minute=schedule[1],
                schedule_duration_hours=schedule[2],
                schedule_duration_minutes=schedule[3],
                schedule_daily=schedule[4],
                schedule_enabled=schedule[5],
            ),
        )

    async def async_set_sleep_stage(self, index: int, celsius: int) -> None:
        """Set stage `index` (0..3); the mat takes all four in one frame."""
        stages = list(self._require_view().sleep_stages)
        stages[index] = celsius
        frame = self._checked(protocol.build_sleep_stages, stages)
        expected = tuple(stages)
        await self._async_change(
            "stages",
            [_Step(lambda: frame, lambda s: s.sleep_stages == expected)],
            lambda s: replace(s, sleep_stages=expected),
        )

    def _require_view(self) -> MatStatus:
        if self.view is None:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="not_connected")
        return self.view

    @staticmethod
    def _checked(build: Callable[..., bytes], *args: object) -> bytes:
        try:
            return build(*args)
        except ValueError as err:
            raise ServiceValidationError(str(err)) from err
