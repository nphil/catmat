"""Does a command reach the heater? Proven with status requests, repaired by letting the mat subscribe again.

After every connect the mat subscribes to its command topic by itself, in several rounds about a second apart. While that
goes on, a message from this side makes it miss its own confirmation: it stays connected, reports, acknowledges every
message, and obeys none, until it subscribes again (measured 2026-12-23, docs/wifi-cloud.md). So:

1. Say nothing until the mat has been done with subscribing for `QUIET` seconds.
2. Ask for its status. An answer proves the path.
3. No answer: close the connection. The mat opens a new one within seconds and starts over.
4. Still no answer: subscribe it over Bluetooth, the way the vendor's app does.

Later the path is checked again now and then, so it is repaired before somebody needs it.
"""

from __future__ import annotations

import asyncio
from collections.abc import Awaitable, Callable
import logging
from time import monotonic
from typing import TYPE_CHECKING

from homeassistant.components import bluetooth
from homeassistant.const import CONF_ADDRESS
from homeassistant.core import HomeAssistant, callback

from . import protocol
from .broker import DeviceLink
from .const import (
    AT_REPLY_TIMEOUT,
    BLOCKED_AFTER,
    CONF_COMMAND_TOPIC,
    DOMAIN,
    ENABLE_TIMEOUT,
    HEALTH_EVERY,
    PROOF_TIMEOUT,
    QUIET,
    RECONNECTS,
    RETRY_DELAYS,
    SUBSCRIBES_WITHIN,
)
from .memory import MemoryStore
from .provisioning import ProvisioningError, async_at_dialogue

if TYPE_CHECKING:
    from homeassistant.config_entries import ConfigEntry

_LOGGER = logging.getLogger(__name__)

_SUBSCRIBED = "+MQTTSUB:OK"  # `ALREADY SUBSCRIBE` would mean that nothing was renewed


def _answered(text: str) -> bool:
    return (
        "ERROR" in text or _SUBSCRIBED in text or "ALREADY SUBSCRIBE" in text or protocol.has_ok_line(text)
    )


class Controls:
    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        memory: MemoryStore,
        link: DeviceLink,
        *,
        ask: Callable[[], Awaitable[None]],
        reconnect: Callable[[], None],
        changed: Callable[[], None],
        note: Callable[[str], None],
    ) -> None:
        self.ready = False
        self.blocked = False  # not working for so long that the user should know
        self._hass = hass
        self._entry = entry
        self._memory = memory
        self._link = link
        self._ask = ask
        self._reconnect = reconnect
        self._changed = changed
        self._note = note
        self._heard = asyncio.Event()
        self._wake = asyncio.Event()
        self._task: asyncio.Task[None] | None = None
        # These outlive a connection, because closing it is one of the repairs.
        self._attempts = 0  # repairs since the controls last worked
        self._since = monotonic()  # when that was
        self._visited = 0.0  # end of the last Bluetooth visit

    @callback
    def start(self) -> None:
        """A new MQTT session: nothing is known about the path."""
        self.stop()
        self._task = self._entry.async_create_background_task(self._hass, self._run(), f"{DOMAIN} controls")

    @callback
    def stop(self) -> None:
        if self.ready:
            self._since = monotonic()
        self.ready = self.blocked = False
        task, self._task = self._task, None
        if task is not None:
            task.cancel()

    @callback
    def heard(self) -> None:
        """A status frame arrived."""
        self._heard.set()

    @callback
    def doubt(self) -> None:
        """A command went unanswered: prove the path again before the next one."""
        self._lost()
        self._wake.set()

    @callback
    def hurry(self) -> None:
        """The user is waiting: do not sleep between attempts."""
        self._wake.set()

    def _lost(self) -> None:
        if self.ready:
            self.ready, self._since = False, monotonic()
            self._changed()

    # -- the work of one MQTT session -----------------------------------------------------------

    async def _run(self) -> None:
        while True:
            await self._make_work()
            self._note(f"controls work, {monotonic() - self._since:.1f} s and {self._attempts} repairs later")
            self.ready, self.blocked, self._attempts = True, False, 0
            self._changed()
            while self.ready:
                await self._pause(HEALTH_EVERY)
                if self.ready and not await self._proven():
                    self._note("controls stopped working")
                    self._lost()

    async def _make_work(self) -> None:
        while True:
            await self._mat_is_done()
            if await self._proven():
                return
            attempt, self._attempts = self._attempts, self._attempts + 1
            if not self.blocked and monotonic() - self._since > BLOCKED_AFTER:
                self.blocked = True
                self._note("controls blocked")
                self._changed()
            if attempt >= RECONNECTS:
                await self._pause(RETRY_DELAYS[min(attempt - RECONNECTS, len(RETRY_DELAYS) - 1)])
                if self._in_bluetooth_range() and await self._subscribe():
                    continue
            self._note("no answer, starting a new connection")
            self._reconnect()  # ends this task, too
            await asyncio.sleep(ENABLE_TIMEOUT)

    async def _mat_is_done(self) -> None:
        """Wait until the mat has subscribed and then stayed quiet for a while; not for ever, if it never subscribes."""
        give_up = monotonic() + SUBSCRIBES_WITHIN
        while (now := monotonic()) < give_up:
            # The mat calls itself subscribed over Bluetooth before its SUBSCRIBE has even arrived here.
            wait = max(self._link.subscribed_at, self._visited) + QUIET - now
            if wait <= 0 and self._link.ready:
                return
            await asyncio.sleep(max(wait, QUIET / 10))

    async def _proven(self) -> bool:
        """Two requests, two quick answers. A single one could be the mat's own report, which comes every 6 s."""
        for _ in range(2):
            self._heard.clear()
            await self._ask()
            try:
                async with asyncio.timeout(PROOF_TIMEOUT):
                    await self._heard.wait()
            except TimeoutError:
                return False
        return True

    def _in_bluetooth_range(self) -> bool:
        address = self._entry.data[CONF_ADDRESS]
        return bluetooth.async_ble_device_from_address(self._hass, address, connectable=True) is not None

    async def _subscribe(self) -> bool:
        """Renew the subscription over Bluetooth. The first time also set up the module (docs/hardware.md)."""
        topic = protocol.at_quote(self._entry.data[CONF_COMMAND_TOPIC])
        memory = self._memory.data
        lines = [f"AT+MQTTUNSUB=0,{topic}", f"AT+MQTTSUB=0,{topic},1,1000"]
        if not memory.wifi_retry:
            lines.append(protocol.AT_WIFI_RETRY)
        if memory.radio is None:
            lines.append(protocol.AT_VERSION)
        try:
            async with asyncio.timeout(ENABLE_TIMEOUT):
                transcript = await async_at_dialogue(
                    self._hass, self._entry.data[CONF_ADDRESS], lines, AT_REPLY_TIMEOUT, done=_answered
                )
        except (ProvisioningError, TimeoutError) as err:
            self._note(f"Bluetooth failed: {err or type(err).__name__}")
            return False
        finally:
            self._visited = monotonic()
        replies = {step["sent"]: step["reply"] for step in transcript}
        if (reply := replies.get(protocol.AT_WIFI_RETRY)) is not None:
            memory.wifi_retry = protocol.has_ok_line(reply)
        if (reply := replies.get(protocol.AT_VERSION)) is not None:
            memory.radio = protocol.radio_version(reply) or ""
        self._memory.save()
        worked = _SUBSCRIBED in replies[lines[1]]
        self._note("subscribed over Bluetooth" if worked else f"Bluetooth: unexpected reply {replies[lines[1]]!r}")
        return worked

    async def _pause(self, seconds: float) -> None:
        """Sleep, unless `doubt` or `hurry` ends it."""
        self._wake.clear()
        try:
            async with asyncio.timeout(seconds):
                await self._wake.wait()
        except TimeoutError:
            pass
