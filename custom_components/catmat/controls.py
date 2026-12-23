"""Does a command reach the heater? Proven with status requests, repaired over Bluetooth.

The mat's Wi-Fi module (ESP32-C2, vendor ESP-AT 1.0.2) hands MQTT messages to the heater controller only after an
`AT+MQTTSUB` sent over Bluetooth in the current MQTT session. The subscription it restores by itself after a reconnect
is acknowledged, but nothing is passed on (live, 2026-12-15). So after every connect this class asks the mat for its
status. An answer proves the path; silence means subscribing again over Bluetooth. Later it keeps checking, so a path
that broke is repaired before somebody needs it.
"""

from __future__ import annotations

import asyncio
from collections.abc import Awaitable, Callable
import contextlib
import logging
from time import monotonic
from typing import TYPE_CHECKING

from homeassistant.components import bluetooth
from homeassistant.const import CONF_ADDRESS
from homeassistant.core import HomeAssistant, callback

from . import protocol
from .const import (
    AT_REPLY_TIMEOUT,
    BLOCKED_AFTER,
    CONF_COMMAND_TOPIC,
    DOMAIN,
    ENABLE_TIMEOUT,
    HEALTH_EVERY,
    OWN_SUBSCRIPTION,
    PROOF_TIMEOUT,
    RETRY_DELAYS,
    SETTLE,
    UNSEEN_DELAYS,
)
from .memory import MemoryStore
from .provisioning import ProvisioningError, async_at_dialogue

if TYPE_CHECKING:
    from homeassistant.config_entries import ConfigEntry

_LOGGER = logging.getLogger(__name__)

# The only reply that switches the path on. `ALREADY SUBSCRIBE` does not (live, 2026-12-15), and `+MQTTAUTOSUB:OK` is
# the module's own subscription after a reconnect.
_SUBSCRIBED = "+MQTTSUB:OK"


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
        *,
        ask: Callable[[], Awaitable[None]],
        talking: Callable[[], bool],
        changed: Callable[[], None],
        note: Callable[[str], None],
    ) -> None:
        self.ready = False
        self.blocked = False  # not working for so long that the user should know
        self._hass = hass
        self._entry = entry
        self._memory = memory
        self._ask = ask
        self._talking = talking
        self._changed = changed
        self._note = note
        self._subscribed = asyncio.Event()
        self._heard = asyncio.Event()
        self._wake = asyncio.Event()
        self._task: asyncio.Task[None] | None = None

    @callback
    def start(self) -> None:
        """A new MQTT session: nothing is known about the path. Not to be called again within one, because renewing the
        subscription is part of the work.
        """
        self.stop()
        self._subscribed.clear()
        self._task = self._entry.async_create_background_task(self._hass, self._run(), f"{DOMAIN} controls")

    @callback
    def stop(self) -> None:
        self.ready = self.blocked = False
        task, self._task = self._task, None
        if task is not None:
            task.cancel()

    @callback
    def subscribed(self) -> None:
        """The mat subscribed to its command topic, by itself or because `_subscribe` made it."""
        self._subscribed.set()

    @callback
    def heard(self) -> None:
        """A status frame arrived."""
        self._heard.set()

    @callback
    def doubt(self) -> None:
        """A command went unanswered: prove the path again before the next one."""
        self.ready = False
        self._wake.set()
        self._changed()

    @callback
    def hurry(self) -> None:
        """The user is waiting: do not sleep between attempts."""
        self._wake.set()

    # -- the work of one MQTT session -----------------------------------------------------------

    async def _run(self) -> None:
        with contextlib.suppress(TimeoutError):
            async with asyncio.timeout(OWN_SUBSCRIPTION):
                await self._subscribed.wait()
        await self._pause(SETTLE)
        while True:
            await self._make_work()
            self.ready, self.blocked = True, False
            self._changed()
            while self.ready:
                await self._pause(HEALTH_EVERY)
                if self.ready and self._talking() and not await self._proven():
                    self._note("controls stopped working")
                    self.ready = False
                    self._changed()

    async def _make_work(self) -> None:
        since = monotonic()
        failed = unseen = subscribed = 0
        while not await self._proven():
            address = self._entry.data[CONF_ADDRESS]
            if not self._talking():
                delay = RETRY_DELAYS[0]
            elif bluetooth.async_ble_device_from_address(self._hass, address, connectable=True) is None:
                delay = UNSEEN_DELAYS[min(unseen, len(UNSEEN_DELAYS) - 1)]
                unseen += 1
            elif await self._subscribe(address):
                subscribed += 1
                if subscribed == 3:
                    self._note("controls subscribed, but status requests stay unanswered")
                    return  # a firmware that does not answer requests may still obey
                delay = 0.0
            else:
                delay = RETRY_DELAYS[min(failed, len(RETRY_DELAYS) - 1)]
                failed += 1
            if not self.blocked and monotonic() - since > BLOCKED_AFTER:
                self.blocked = True
                self._note("controls blocked")
                self._changed()
            await self._pause(delay)
        self._note(f"controls work after {monotonic() - since:.1f} s, {subscribed} Bluetooth subscriptions, {failed} failures")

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

    async def _subscribe(self, address: str) -> bool:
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
                transcript = await async_at_dialogue(self._hass, address, lines, AT_REPLY_TIMEOUT, done=_answered)
        except (ProvisioningError, TimeoutError) as err:
            _LOGGER.debug("Bluetooth subscription failed: %s", err or type(err).__name__)
            self._note(f"Bluetooth failed: {err or type(err).__name__}")
            return False
        replies = {step["sent"]: step["reply"] for step in transcript}
        if (reply := replies.get(protocol.AT_WIFI_RETRY)) is not None:
            memory.wifi_retry = protocol.has_ok_line(reply)
        if (reply := replies.get(protocol.AT_VERSION)) is not None:
            memory.radio = protocol.radio_version(reply) or ""
        self._memory.save()
        if _SUBSCRIBED in replies[lines[1]]:
            return True
        _LOGGER.debug("Unexpected reply to the Bluetooth subscription: %r", replies[lines[1]])
        return False

    async def _pause(self, seconds: float) -> None:
        """Sleep, unless `doubt` or `hurry` ends it."""
        self._wake.clear()
        try:
            async with asyncio.timeout(seconds):
                await self._wake.wait()
        except TimeoutError:
            pass
