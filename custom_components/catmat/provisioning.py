"""Talk to the mat's Wi-Fi module over Bluetooth (ESP-AT lines on ffc3): provisioning, and the dialogue behind `Controls`.

This is the only place that opens a GATT link. One at a time per mat, always released in `finally`. The Wi-Fi password
and the MQTT password are never logged.
"""

from __future__ import annotations

import asyncio
from collections import defaultdict
from collections.abc import Awaitable, Callable
import contextlib
from dataclasses import dataclass, field
import logging

from bleak import BleakClient
from bleak.exc import BleakError
from bleak_retry_connector import BleakClientWithServiceCache, establish_connection
from homeassistant.components import bluetooth
from homeassistant.core import HomeAssistant
from homeassistant.util.hass_dict import HassKey

from . import protocol
from .broker import DeviceLink
from .protocol import AtVerdict, MatIdentity

_LOGGER = logging.getLogger(__name__)

SERVICE_UUID = "0000ffc0-0000-1000-8000-00805f9b34fb"
CHAR_UUID = "0000ffc3-0000-1000-8000-00805f9b34fb"

BLE_CONNECT_TIMEOUT = 20.0
DISCONNECT_TIMEOUT = 5.0
POLL_TICK = 0.25

# Per-step reply timeouts from docs/wifi-cloud.md section 1.2 (seconds).
TIMEOUT_MAC = 5.0
TIMEOUT_WIFI = 30.0
TIMEOUT_MQTT_USER = 5.0
TIMEOUT_MQTT_CONNECT = 15.0
TIMEOUT_SUBSCRIBE = 10.0
TIMEOUT_PUBSET = 5.0

STAGE_CONNECT = "connect"
STAGE_MAC = "mac"
STAGE_WIFI = "wifi"
STAGE_MQTT_USER = "mqtt_user"
STAGE_MQTT_CONNECT = "mqtt_connect"
STAGE_SUBSCRIBE = "subscribe"
STAGE_PUBSET = "publish_topic"


_LOCKS: HassKey[defaultdict[str, asyncio.Lock]] = HassKey("catmat_bluetooth_locks")


def _bluetooth_lock(hass: HomeAssistant, address: str) -> asyncio.Lock:
    """The module takes one Bluetooth connection: setup, the control path and the `send_at` action take turns."""
    return hass.data.setdefault(_LOCKS, defaultdict(asyncio.Lock))[address]


class ProvisioningError(Exception):
    """Provisioning stopped. `code` is a config-flow error key; `stage` is the step that failed."""

    def __init__(self, code: str, stage: str) -> None:
        super().__init__(f"{code} during {stage}")
        self.code = code
        self.stage = stage


@dataclass(frozen=True, slots=True)
class ProvisionRequest:
    address: str
    ssid: str
    wifi_password: str = field(repr=False)
    host: str
    port: int
    mqtt_password: str = field(repr=False)
    expected_mac: str | None = None  # set when re-provisioning a known mat
    ble_name: str = "SK-PetPad-01"  # advertised name; part of the vendor-shaped MQTT topics


@dataclass(frozen=True, slots=True)
class ProvisionResult:
    identity: MatIdentity
    wifi_mac: str  # colon-separated, lower case


PrepareLink = Callable[[MatIdentity], DeviceLink]
StageDone = Callable[[str], None]


class _Dialog:
    """Accumulates the text the module notifies and waits until a step's matcher is satisfied."""

    def __init__(self) -> None:
        self._buffer = ""
        self._event = asyncio.Event()

    def feed(self, data: bytes | bytearray) -> None:
        self._buffer += bytes(data).decode("utf-8", "replace")
        self._event.set()

    def reset(self) -> None:
        self._buffer = ""
        self._event.clear()

    async def wait(
        self, evaluate: Callable[[str], AtVerdict], timeout: float, external: Callable[[], bool] | None = None
    ) -> AtVerdict:
        """Return the first done verdict; `external` is a second success signal (the broker saw the mat)."""
        loop = asyncio.get_running_loop()
        deadline = loop.time() + timeout
        while True:
            verdict = evaluate(self._buffer)
            if verdict.done:
                return verdict
            if external is not None and external():
                return AtVerdict(True, True)
            remaining = deadline - loop.time()
            if remaining <= 0:
                raise TimeoutError
            self._event.clear()
            try:
                await asyncio.wait_for(self._event.wait(), min(remaining, POLL_TICK))
            except TimeoutError:
                pass

    async def wait_until(self, done: Callable[[str], bool], timeout: float) -> str:
        """Wait until `done(buffer)` is True or `timeout` elapses; always returns the accumulated text."""
        loop = asyncio.get_running_loop()
        deadline = loop.time() + timeout
        while True:
            if done(self._buffer):
                return self._buffer
            remaining = deadline - loop.time()
            if remaining <= 0:
                return self._buffer
            self._event.clear()
            try:
                await asyncio.wait_for(self._event.wait(), min(remaining, POLL_TICK))
            except TimeoutError:
                pass


async def async_connect_client(hass: HomeAssistant, address: str) -> BleakClient:
    """Connect through Home Assistant's Bluetooth stack (local adapters and proxies)."""

    def _device():  # looked up again on every retry so a different proxy can be used
        return bluetooth.async_ble_device_from_address(hass, address, connectable=True)

    device = _device()
    if device is None:
        raise ProvisioningError("mat_not_found", STAGE_CONNECT)
    try:
        async with asyncio.timeout(BLE_CONNECT_TIMEOUT):
            return await establish_connection(
                BleakClientWithServiceCache,
                device,
                device.name or address,
                max_attempts=3,
                ble_device_callback=_device,
            )
    except (TimeoutError, BleakError) as err:
        _LOGGER.debug("Bluetooth connection to the mat failed: %s", type(err).__name__)
        raise ProvisioningError("mat_not_found", STAGE_CONNECT) from err


async def _write_line(client: BleakClient, line: bytes, stage: str) -> None:
    """One whole line per write without response, like the vendor app; split only if it cannot fit."""
    limit = 0
    try:
        limit = client.services.get_characteristic(CHAR_UUID).max_write_without_response_size
    except Exception:  # noqa: BLE001 - unknown size: send the line whole, as the app does
        limit = 0
    chunks = [line] if limit < 20 or len(line) <= limit else [line[i : i + limit] for i in range(0, len(line), limit)]
    try:
        for chunk in chunks:
            await client.write_gatt_char(CHAR_UUID, chunk, response=False)
    except (BleakError, TimeoutError) as err:
        raise ProvisioningError("ble_error", stage) from err


async def async_provision(
    hass: HomeAssistant,
    request: ProvisionRequest,
    prepare: PrepareLink,
    on_stage_done: StageDone | None = None,
    connect: Callable[[HomeAssistant, str], Awaitable[BleakClient]] | None = None,
) -> ProvisionResult:
    """Run the six provisioning steps. `prepare(identity)` must register the broker link and return it
    before `AT+MQTTCONN` is sent, so the broker already accepts the mat when it connects.
    """
    async with _bluetooth_lock(hass, request.address):
        return await _async_provision(hass, request, prepare, on_stage_done, connect or async_connect_client)


async def _async_provision(
    hass: HomeAssistant,
    request: ProvisionRequest,
    prepare: PrepareLink,
    on_stage_done: StageDone | None,
    connect: Callable[[HomeAssistant, str], Awaitable[BleakClient]],
) -> ProvisionResult:
    client = await connect(hass, request.address)
    dialog = _Dialog()
    try:
        try:
            await client.start_notify(CHAR_UUID, lambda _char, data: dialog.feed(data))
        except (BleakError, KeyError, TimeoutError) as err:
            raise ProvisioningError("ble_error", STAGE_CONNECT) from err
        if on_stage_done:
            on_stage_done(STAGE_CONNECT)

        async def step(
            stage: str,
            line: bytes,
            timeout: float,
            evaluate: Callable[[str], AtVerdict],
            *,
            fail_code: str = "mat_error",
            timeout_code: str = "timeout",
            external: Callable[[], bool] | None = None,
        ) -> AtVerdict:
            dialog.reset()
            await _write_line(client, line, stage)
            try:
                verdict = await dialog.wait(evaluate, timeout, external)
            except TimeoutError:
                raise ProvisioningError(timeout_code, stage) from None
            if not verdict.ok:
                raise ProvisioningError(fail_code, stage)
            if on_stage_done:
                on_stage_done(stage)
            return verdict

        verdict = await step(STAGE_MAC, protocol.at_mac_query(), TIMEOUT_MAC, protocol.eval_mac)
        mac = protocol.normalize_mac(verdict.value or "")
        if mac is None:
            raise ProvisioningError("mat_error", STAGE_MAC)
        if request.expected_mac is not None and mac != request.expected_mac:
            raise ProvisioningError("mac_mismatch", STAGE_MAC)
        identity = protocol.identity_for_mac(mac, request.ble_name)
        link = prepare(identity)
        connects, subscribes = link.connects, link.subscribes

        await step(
            STAGE_WIFI,
            protocol.at_wifi_join(request.ssid, request.wifi_password),
            TIMEOUT_WIFI,
            protocol.eval_wifi,
            fail_code="wifi_failed",
            timeout_code="wifi_failed",
        )
        await step(
            STAGE_MQTT_USER,
            protocol.at_mqtt_user(identity.client_id, identity.username, request.mqtt_password),
            TIMEOUT_MQTT_USER,
            protocol.eval_ok,
        )
        await step(
            STAGE_MQTT_CONNECT,
            protocol.at_mqtt_connect(request.host, request.port),
            TIMEOUT_MQTT_CONNECT,
            protocol.eval_mqtt_connect,
            fail_code="broker_unreachable",
            timeout_code="broker_unreachable",
            external=lambda: link.connects > connects,
        )
        await step(
            STAGE_SUBSCRIBE,
            protocol.at_mqtt_subscribe(identity.command_topic),
            TIMEOUT_SUBSCRIBE,
            lambda text: protocol.eval_subscribe(text, identity.command_topic),
            external=lambda: link.subscribes > subscribes,
        )
        await step(STAGE_PUBSET, protocol.at_mqtt_pubset(identity.status_topic), TIMEOUT_PUBSET, protocol.eval_ok)
        with contextlib.suppress(ProvisioningError):  # joining a network resets this; setup works without it
            await step("wifi_retry", protocol.AT_WIFI_RETRY.encode() + b"\r\n", TIMEOUT_PUBSET, protocol.eval_ok)
        return ProvisionResult(identity, ":".join(mac[i : i + 2] for i in range(0, 12, 2)))
    finally:
        await _release(client)


async def async_at_dialogue(
    hass: HomeAssistant,
    address: str,
    lines: list[str],
    wait: float,
    *,
    done: Callable[[str], bool] | None = None,
) -> list[dict[str, str]]:
    """Send AT lines to the mat over Bluetooth and return what it answered to each.

    Each answer is collected for `wait` seconds, or until `done(answer)` holds.
    """
    async with _bluetooth_lock(hass, address):
        client = await async_connect_client(hass, address)
        dialog = _Dialog()
        transcript: list[dict[str, str]] = []
        try:
            try:
                await client.start_notify(CHAR_UUID, lambda _char, data: dialog.feed(data))
            except (BleakError, KeyError, TimeoutError) as err:
                raise ProvisioningError("ble_error", STAGE_CONNECT) from err
            for line in lines:
                dialog.reset()
                await _write_line(client, line.encode() + b"\r\n", STAGE_CONNECT)
                reply = await dialog.wait_until(done or (lambda _text: False), wait)
                transcript.append({"sent": line, "reply": reply})
            return transcript
        finally:
            await _release(client)


async def _release(client: BleakClient) -> None:
    """Always give the GATT link back; never raise."""
    try:
        async with asyncio.timeout(DISCONNECT_TIMEOUT):
            try:
                await client.stop_notify(CHAR_UUID)
            except Exception:  # noqa: BLE001 - the link may already be gone
                pass
            await client.disconnect()
    except Exception as err:  # noqa: BLE001
        _LOGGER.debug("Releasing the Bluetooth link failed: %s", type(err).__name__)
