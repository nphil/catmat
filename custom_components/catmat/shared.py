"""The one MQTT broker shared by every mat entry (and by a running config flow), with reference counting."""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field
import logging

from homeassistant.const import EVENT_HOMEASSISTANT_STOP
from homeassistant.core import CALLBACK_TYPE, Event, HassJob, HomeAssistant
from homeassistant.util.hass_dict import HassKey

from .broker import CatMatBroker

_LOGGER = logging.getLogger(__name__)


class PortMismatchError(Exception):
    """A broker is already running on another port; all mats share one listening port."""

    def __init__(self, running_port: int) -> None:
        super().__init__(f"broker already listening on port {running_port}")
        self.running_port = running_port


@dataclass
class _Shared:
    broker: CatMatBroker
    requested_port: int
    refs: int = 0
    cleanups: list[CALLBACK_TYPE] = field(default_factory=list)


_SHARED: HassKey[_Shared] = HassKey("catmat_broker")
_LOCK: HassKey[asyncio.Lock] = HassKey("catmat_broker_lock")


def async_get_broker(hass: HomeAssistant) -> CatMatBroker | None:
    """The running broker, if any (for diagnostics and the config flow)."""
    shared = hass.data.get(_SHARED)
    return shared.broker if shared else None


def async_running_port(hass: HomeAssistant) -> int | None:
    shared = hass.data.get(_SHARED)
    return shared.broker.port if shared else None


async def async_acquire_broker(hass: HomeAssistant, port: int) -> CatMatBroker:
    """Start the broker on first use and add a reference. Raises OSError if the port cannot be bound."""
    lock = hass.data.setdefault(_LOCK, asyncio.Lock())
    async with lock:
        shared = hass.data.get(_SHARED)
        if shared is not None:
            if shared.requested_port != port:
                raise PortMismatchError(shared.broker.port)
            shared.refs += 1
            return shared.broker
        broker = CatMatBroker(port=port)
        await broker.async_start()
        shared = _Shared(broker, port, refs=1)

        async def _close_for_shutdown() -> None:
            await broker.async_close()

        async def _close_on_stop(_event: Event) -> None:
            await broker.async_close()

        # Stage-1 shutdown job (before the stop event) and the stop event as a backstop; both are idempotent.
        shared.cleanups.append(hass.async_add_shutdown_job(HassJob(_close_for_shutdown, "catmat close broker")))
        shared.cleanups.append(hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, _close_on_stop))
        hass.data[_SHARED] = shared
        return broker


async def async_release_broker(hass: HomeAssistant) -> None:
    """Drop a reference; the last one stops the broker."""
    lock = hass.data.setdefault(_LOCK, asyncio.Lock())
    async with lock:
        shared = hass.data.get(_SHARED)
        if shared is None:
            return
        shared.refs -= 1
        if shared.refs > 0:
            return
        del hass.data[_SHARED]
        for cleanup in shared.cleanups:
            cleanup()
        await shared.broker.async_close()
