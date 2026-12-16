"""Runtime model of one mat: link state, latest status frame, command pipeline."""

from __future__ import annotations

import asyncio
from collections.abc import Callable, Coroutine
from dataclasses import replace
from functools import partial
from datetime import datetime, time
import logging
from time import monotonic
from typing import TYPE_CHECKING, Any

from homeassistant.const import CONF_ADDRESS
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_call_later
from homeassistant.util import dt as dt_util

from . import protocol
from .broker import CatMatBroker, DeviceLink
from .const import (
    ARM_INITIAL_DELAY,
    ARM_REARM_COOLDOWN,
    ARM_RETRY_DELAYS,
    ARM_TIMEOUT,
    ARM_WAIT,
    CLOCK_SYNC_MIN_INTERVAL,
    COMMAND_GAP,
    CONF_COMMAND_TOPIC,
    CONF_PASSWORD_MQTT,
    CONF_USERNAME,
    DOMAIN,
    INITIAL_QUERY_RETRY,
    OPTIMISTIC_STALE_GRACE,
    OPTIMISTIC_WINDOW,
    QUERY_AFTER_COMMAND,
    SUBSCRIBE_GRACE,
    UNCONFIRMED_STATUS_LIMIT,
)
from .protocol import MatStatus
from .provisioning import ProvisioningError, async_at_dialogue

if TYPE_CHECKING:
    from homeassistant.config_entries import ConfigEntry

_LOGGER = logging.getLogger(__name__)

_ARM_SUCCESS_MARKERS = ("+MQTTSUB:OK", "+MQTTAUTOSUB:OK", "ALREADY SUBSCRIBE")


def _arm_unsub_done(text: str) -> bool:
    return "ERROR" in text or any(line.strip() == "OK" for line in text.splitlines())


def _arm_sub_done(text: str) -> bool:
    return "ERROR" in text or any(marker in text for marker in _ARM_SUCCESS_MARKERS)


class CatMatDevice:
    """One mat. Push model: the mat's MQTT session is the availability, its status frames are the state.

    Nothing here ever starts heating by itself: the only frames sent without a user action are the
    status query (`55AA070000CC`) and the clock sync (`55AA10..`).
    """

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, broker: CatMatBroker) -> None:
        self.hass = hass
        self.entry = entry
        self.broker = broker
        data = entry.data
        self.link = DeviceLink(
            data[CONF_USERNAME],
            data[CONF_PASSWORD_MQTT],
            data[CONF_COMMAND_TOPIC],
            on_connected=self._on_connected,
            on_ready=self._on_ready,
            on_disconnected=self._on_disconnected,
            on_message=self._on_message,
        )
        self.connected = False
        self.status: MatStatus | None = None
        self.frames_sent = 0
        self._optimistic: MatStatus | None = None
        self._optimistic_apply: Callable[[MatStatus], MatStatus] | None = None
        self._pending_expect: Callable[[MatStatus], bool] | None = None
        self._pending_sent_at = 0.0
        self._pending_unconfirmed = 0
        self._pending_check_armed = False
        self._last_rearm: float | None = None
        self._status_seq = 0
        self._listeners: list[CALLBACK_TYPE] = []
        self._lock = asyncio.Lock()
        self._last_send = 0.0
        self._last_clock_sync: float | None = None
        self._stopped = False
        self._cancel_expire: CALLBACK_TYPE | None = None
        self._cancel_check: CALLBACK_TYPE | None = None
        self._cancel_retry: CALLBACK_TYPE | None = None
        self._cancel_sub_check: CALLBACK_TYPE | None = None
        self.commands_ready = False  # command path armed over Bluetooth in the current MQTT session
        self._session = 0
        self._arm_task: asyncio.Task[None] | None = None
        self._arm_wake = asyncio.Event()

    @property
    def _issue_id(self) -> str:
        return f"not_subscribed_{self.entry.entry_id}"

    @callback
    def _check_subscribed(self, _now: datetime) -> None:
        """Connected but never subscribed to the command topic: controls cannot work, say so."""
        self._cancel_sub_check = None
        if self.connected and not self.link.ready:
            _LOGGER.warning("Mat %s is connected but not listening for commands; run Reconfigure", self.entry.title)
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                self._issue_id,
                is_fixable=False,
                severity=ir.IssueSeverity.WARNING,
                translation_key="not_subscribed",
                translation_placeholders={"name": self.entry.title},
            )

    # -- lifecycle ----------------------------------------------------------------------------

    def start(self) -> None:
        self.broker.register(self.link)

    def stop(self) -> None:
        self._stopped = True
        self._cancel_arm()
        self._cancel_timers()
        self._cancel(self._cancel_sub_check)
        self._cancel_sub_check = None
        self._clear_pending_expect()
        self.broker.unregister(self.link)
        self.connected = False
        self._listeners.clear()

    # -- state for entities -------------------------------------------------------------------

    @property
    def state(self) -> MatStatus | None:
        """What entities show: the optimistic overlay (at most 3 s) over the last status frame."""
        return self._optimistic or self.status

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
        for update in list(self._listeners):
            update()

    # -- broker callbacks ---------------------------------------------------------------------

    @callback
    def _on_connected(self) -> None:
        _LOGGER.info("Mat %s connected", self.entry.title)
        self._reset_state()
        self.connected = True
        self.commands_ready = False
        self._session += 1
        self._cancel_arm()
        self._cancel(self._cancel_sub_check)
        self._cancel_sub_check = async_call_later(self.hass, SUBSCRIBE_GRACE, self._check_subscribed)
        self._notify()
        # Brief settle delay so MQTT CONNECT + SUBSCRIBE finish before BLE opens; also subscribes if needed.
        self.async_arm(delay=ARM_INITIAL_DELAY)

    @callback
    def _on_ready(self) -> None:
        """The mat subscribed to its command topic: ask for the first status frame."""
        ir.async_delete_issue(self.hass, DOMAIN, self._issue_id)
        self._spawn(self._async_publish_quietly(protocol.build_query()), "initial query")
        self._cancel(self._cancel_retry)
        self._cancel_retry = async_call_later(self.hass, INITIAL_QUERY_RETRY, self._initial_retry)

    # -- command path ---------------------------------------------------------------------------
    #
    # The mat's Wi-Fi module (ESP32-C2, AT firmware 1.0.2) hands MQTT commands to the heater controller only
    # after an `AT+MQTTSUB` sent over Bluetooth in the current MQTT session. Subscriptions it restores by itself
    # after a reconnect (HA restart, power cut, Wi-Fi blip) are acknowledged but not forwarded (live, 2026-12-15).
    # So after every (re)connect, re-subscribe the command topic once over Bluetooth.

    @callback
    def async_arm(self, *, delay: float = 0.0) -> None:
        """Start arming the command path for the current session, or wake a pending retry sleep immediately."""
        if self._arm_task is not None and not self._arm_task.done():
            if delay == 0.0:
                self._arm_wake.set()
            return
        if self._stopped or not self.connected:
            return
        self._arm_wake.clear()
        self._arm_task = self._spawn(self._async_arm(self._session, delay), "arm command path")

    async def _sleep_or_wake(self, seconds: float) -> None:
        if seconds <= 0:
            return
        self._arm_wake.clear()
        try:
            await asyncio.wait_for(self._arm_wake.wait(), timeout=seconds)
        except TimeoutError:
            pass
        finally:
            self._arm_wake.clear()

    @callback
    def _cancel_arm(self) -> None:
        task, self._arm_task = self._arm_task, None
        if task is not None and not task.done():
            task.cancel()

    async def _async_arm(self, session: int, delay: float) -> None:
        topic = self.link.command_topic
        lines = [f"AT+MQTTUNSUB=0,{protocol.at_quote(topic)}", f"AT+MQTTSUB=0,{protocol.at_quote(topic)},1,1000"]
        matchers = (_arm_unsub_done, _arm_sub_done)
        total_attempts = len(ARM_RETRY_DELAYS) + 1
        current = asyncio.current_task()
        try:
            if delay > 0:
                await self._sleep_or_wake(delay)
            for attempt in range(1, total_attempts + 1):
                if self._stopped or not self.connected or session != self._session:
                    return
                try:
                    async with asyncio.timeout(ARM_TIMEOUT):
                        transcript = await async_at_dialogue(
                            self.hass, self.entry.data[CONF_ADDRESS], lines, ARM_WAIT, matchers=matchers
                        )
                except (ProvisioningError, TimeoutError) as err:
                    _LOGGER.debug("Arming the command path failed (attempt %d/%d): %s", attempt, total_attempts, err)
                else:
                    reply = transcript[-1]["reply"]
                    if any(marker in reply for marker in _ARM_SUCCESS_MARKERS):
                        if session == self._session and self.connected:
                            self.commands_ready = True
                            ir.async_delete_issue(self.hass, DOMAIN, self._arm_issue_id)
                            _LOGGER.debug("Command path armed for %s", self.entry.title)
                            self._notify()
                        return
                    _LOGGER.debug("Unexpected reply while arming: %r", reply)
                if attempt <= len(ARM_RETRY_DELAYS):
                    await self._sleep_or_wake(ARM_RETRY_DELAYS[attempt - 1])
            if session == self._session and self.connected and not self._stopped:
                _LOGGER.warning("Could not reach %s over Bluetooth to enable its controls", self.entry.title)
                ir.async_create_issue(
                    self.hass,
                    DOMAIN,
                    self._arm_issue_id,
                    is_fixable=False,
                    severity=ir.IssueSeverity.WARNING,
                    translation_key="commands_not_armed",
                    translation_placeholders={"name": self.entry.title},
                )
        except asyncio.CancelledError:
            _LOGGER.debug("Arming task cancelled for %s", self.entry.title)
            raise
        finally:
            if self._arm_task is current:
                self._arm_task = None
            if session != self._session and self.connected and not self.commands_ready and not self._stopped:
                self.async_arm(delay=ARM_INITIAL_DELAY)  # the mat reconnected while this attempt ran: arm the new session

    @property
    def _arm_issue_id(self) -> str:
        return f"commands_not_armed_{self.entry.entry_id}"

    @callback
    def _on_disconnected(self) -> None:
        if self.connected:
            _LOGGER.info("Mat %s disconnected", self.entry.title)
        self._reset_state()
        self.connected = False
        self.commands_ready = False
        self._session += 1
        self._cancel_arm()
        self._notify()

    @callback
    def _on_message(self, topic: str, payload: bytes) -> None:
        _LOGGER.debug("RX %s", payload.hex().upper())
        status = protocol.parse_status(payload)
        if status is None:
            _LOGGER.debug("Ignoring a %d-byte message from the mat that is not a status frame", len(payload))
            return
        self._status_seq += 1
        self.status = status
        expect = self._pending_expect
        if expect is not None and expect(status):
            self._clear_optimistic()
            self._cancel(self._cancel_check)
            self._cancel_check = None
            self._clear_pending_expect()
        elif expect is not None and monotonic() - self._pending_sent_at < OPTIMISTIC_STALE_GRACE:
            if self._optimistic is not None and self._optimistic_apply is not None:
                self._optimistic = self._optimistic_apply(status)
        else:
            self._clear_optimistic()
            self._cancel(self._cancel_check)
            self._cancel_check = None
            if expect is not None:
                if self._pending_check_armed and self.commands_ready:
                    self._pending_unconfirmed += 1
                    if self._pending_unconfirmed >= UNCONFIRMED_STATUS_LIMIT:
                        self._clear_pending_expect()
                        self._maybe_rearm_unconfirmed()
                else:
                    self._clear_pending_expect()
        self._notify()
        self._maybe_sync_clock(status)

    @callback
    def _maybe_rearm_unconfirmed(self) -> None:
        now = monotonic()
        if self._last_rearm is not None and now - self._last_rearm < ARM_REARM_COOLDOWN:
            return
        self._last_rearm = now
        _LOGGER.warning("Command to %s was not confirmed; re-arming controls", self.entry.title)
        self.commands_ready = False
        self.async_arm()

    def _clear_optimistic(self) -> None:
        self._optimistic = None
        self._optimistic_apply = None
        self._cancel(self._cancel_expire)
        self._cancel_expire = None

    def _clear_pending_expect(self) -> None:
        self._pending_expect = None
        self._pending_sent_at = 0.0
        self._pending_unconfirmed = 0
        self._pending_check_armed = False

    def _reset_state(self) -> None:
        self.status = None
        self._optimistic = None
        self._optimistic_apply = None
        self._clear_pending_expect()
        self._cancel_timers()

    # -- timers / background work -------------------------------------------------------------

    @staticmethod
    def _cancel(cancel: CALLBACK_TYPE | None) -> None:
        if cancel is not None:
            cancel()

    def _cancel_timers(self) -> None:
        for cancel in (self._cancel_expire, self._cancel_check, self._cancel_retry):
            self._cancel(cancel)
        self._cancel_expire = self._cancel_check = self._cancel_retry = None

    def _spawn(self, coro: Coroutine[Any, Any, None], name: str) -> asyncio.Task[None] | None:
        if self._stopped:
            coro.close()
            return None
        return self.entry.async_create_background_task(self.hass, coro, f"{DOMAIN} {name}")

    @callback
    def _initial_retry(self, _now: datetime) -> None:
        self._cancel_retry = None
        if self.connected and self.status is None:
            self._spawn(self._async_publish_quietly(protocol.build_query()), "query retry")

    @callback
    def _expire_optimistic(self, _now: datetime) -> None:
        self._cancel_expire = None
        if self._optimistic is not None:
            self._optimistic = None
            self._optimistic_apply = None
            self._notify()

    @callback
    def _check_status(self, seq: int, _now: datetime) -> None:
        self._cancel_check = None
        if self.connected and (self._optimistic is not None or self._status_seq == seq):
            self._spawn(self._async_publish_quietly(protocol.build_query()), "query after command")

    async def _async_publish_quietly(self, frame: bytes) -> None:
        """Background frames (query, clock) fail silently when the mat has gone away."""
        try:
            await self._async_publish(frame)
        except HomeAssistantError as err:
            _LOGGER.debug("Background frame not sent: %s", err)

    # -- clock --------------------------------------------------------------------------------

    def _maybe_sync_clock(self, status: MatStatus) -> None:
        now = dt_util.now()
        if not protocol.clock_needs_sync(status.clock_hour, status.clock_minute, now):
            return
        stamp = monotonic()
        if self._last_clock_sync is not None and stamp - self._last_clock_sync < CLOCK_SYNC_MIN_INTERVAL:
            return
        self._last_clock_sync = stamp
        _LOGGER.debug("Mat clock %02d:%02d differs from local time; syncing", status.clock_hour, status.clock_minute)
        self._spawn(self._async_publish_quietly(protocol.build_clock(now.hour, now.minute)), "clock sync")

    # -- sending ------------------------------------------------------------------------------

    async def _async_publish(self, frame: bytes, qos: int = 1, topic: str | None = None) -> None:
        async with self._lock:
            wait = COMMAND_GAP - (monotonic() - self._last_send)
            if wait > 0:
                await asyncio.sleep(wait)
            _LOGGER.debug("TX %s", frame.hex().upper())
            if not self.connected or not self.broker.publish(self.link, frame, qos, topic):
                raise HomeAssistantError(translation_domain=DOMAIN, translation_key="not_connected")
            self._last_send = monotonic()
            self.frames_sent += 1

    async def async_send_raw(self, payload: bytes, qos: int, topic: str | None = None) -> None:
        """Advanced: send any payload to the mat's command topic or `topic` (no optimistic state, no checks)."""
        await self._async_publish(payload, qos, topic)

    async def async_query(self) -> None:
        """Ask the mat for a status frame (`55AA070000CC`)."""
        await self._async_publish(protocol.build_query())

    async def _async_command(
        self,
        frame_factory: Callable[[], bytes],
        optimistic: Callable[[MatStatus], MatStatus] | None,
        expect: Callable[[MatStatus], bool] | None = None,
    ) -> None:
        try:
            frame = frame_factory()
        except ValueError as err:
            raise ServiceValidationError(str(err)) from err
        await self._async_publish(frame)
        self._clear_pending_expect()
        if expect is not None:
            self._pending_expect = expect
            self._pending_sent_at = monotonic()
            self._pending_unconfirmed = 0
            self._pending_check_armed = self.commands_ready
        if optimistic is not None and (base := self.state) is not None:
            prev = self._optimistic_apply
            self._optimistic_apply = optimistic if prev is None else (lambda s, p=prev, o=optimistic: o(p(s)))
            self._optimistic = optimistic(base)
            self._cancel(self._cancel_expire)
            self._cancel_expire = async_call_later(self.hass, OPTIMISTIC_WINDOW, self._expire_optimistic)
            self._notify()
        self._cancel(self._cancel_check)
        self._cancel_check = async_call_later(
            self.hass, QUERY_AFTER_COMMAND, partial(self._check_status, self._status_seq)
        )

    def _require_status(self) -> MatStatus:
        if (status := self.state) is None:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="status_unknown")
        return status

    async def async_set_target(self, celsius: int) -> None:
        await self._async_command(
            lambda: protocol.build_set_temperature(celsius),
            lambda s: replace(s, target_c=celsius),
            lambda s: s.target_c == celsius,
        )

    async def async_set_running(self, on: bool) -> None:
        await self._async_command(
            lambda: protocol.build_power(on),
            lambda s: replace(s, running=on),
            lambda s: s.running is on,
        )

    async def async_set_fast_heat(self, on: bool) -> None:
        await self._async_command(
            lambda: protocol.build_fast_heat(on),
            lambda s: replace(s, fast_heat=on),
            lambda s: s.fast_heat is on,
        )

    async def async_set_sleep_mode(self, on: bool) -> None:
        await self._async_command(
            lambda: protocol.build_sleep_mode(on),
            lambda s: replace(s, sleep_mode=on),
            lambda s: s.sleep_mode is on,
        )

    async def async_set_fahrenheit(self, fahrenheit: bool) -> None:
        await self._async_command(
            lambda: protocol.build_unit(fahrenheit),
            lambda s: replace(s, fahrenheit=fahrenheit),
            lambda s: s.fahrenheit is fahrenheit,
        )

    async def async_set_timer(self, hours: int) -> None:
        await self._async_command(
            lambda: protocol.build_timer(hours),
            lambda s: replace(s, timer_hours=hours, timer_minutes=0),
            lambda s: s.timer_hours == hours or (s.timer_hours == hours - 1 and s.timer_minutes == 59),
        )

    async def async_set_schedule(
        self,
        *,
        start: time | None = None,
        duration_hours: int | None = None,
        daily: bool | None = None,
        enabled: bool | None = None,
    ) -> None:
        """Change one or more schedule fields; the others are re-sent as the mat reports them."""
        base = self._require_status()
        fields = {
            "schedule_start_hour": base.schedule_start_hour if start is None else start.hour,
            "schedule_start_minute": base.schedule_start_minute if start is None else start.minute,
            "schedule_duration_hours": base.schedule_duration_hours if duration_hours is None else duration_hours,
            "schedule_duration_minutes": base.schedule_duration_minutes if duration_hours is None else 0,
            "schedule_daily": base.schedule_daily if daily is None else daily,
            "schedule_enabled": base.schedule_enabled if enabled is None else enabled,
        }
        await self._async_command(
            lambda: protocol.build_schedule(
                fields["schedule_start_hour"],
                fields["schedule_start_minute"],
                fields["schedule_duration_hours"],
                fields["schedule_duration_minutes"],
                fields["schedule_daily"],
                fields["schedule_enabled"],
            ),
            lambda s: replace(s, **fields),
            lambda s: all(getattr(s, k) == v for k, v in fields.items()),
        )

    async def async_set_sleep_stage(self, index: int, celsius: int) -> None:
        """Set stage `index` (0..3); the other three are re-sent as the mat reports them."""
        stages = list(self._require_status().sleep_stages)
        stages[index] = celsius
        expected = tuple(stages)
        await self._async_command(
            lambda: protocol.build_sleep_stages(stages),
            lambda s: replace(s, sleep_stages=expected),
            lambda s: s.sleep_stages == expected,
        )
