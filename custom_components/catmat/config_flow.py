"""Config flow: discover the mat over Bluetooth, then provision its Wi-Fi and broker settings."""

from __future__ import annotations

import asyncio
import logging
import secrets
from typing import Any

import voluptuous as vol

from homeassistant.components import bluetooth
from homeassistant.components.bluetooth import BluetoothServiceInfoBleak
from homeassistant.components.network import async_get_source_ip
from homeassistant.config_entries import ConfigFlow, ConfigFlowResult
from homeassistant.const import CONF_ADDRESS, CONF_HOST, CONF_NAME, CONF_PASSWORD, CONF_PORT
from homeassistant.core import callback
from homeassistant.helpers import selector

from . import protocol
from .broker import DeviceLink
from .const import (
    BLE_NAME_PREFIX,
    CONF_BROKER_HOST,
    CONF_BROKER_PORT,
    CONF_COMMAND_TOPIC,
    CONF_NAME_BLE,
    CONF_PASSWORD_MQTT,
    CONF_STATUS_TOPIC,
    CONF_USERNAME,
    CONF_WIFI_MAC,
    DEFAULT_BROKER_PORT,
    DEFAULT_TITLE,
    DOMAIN,
)
from .protocol import MatIdentity
from .provisioning import (
    STAGE_CONNECT,
    STAGE_MAC,
    STAGE_MQTT_CONNECT,
    STAGE_MQTT_USER,
    STAGE_PUBSET,
    STAGE_SUBSCRIBE,
    STAGE_WIFI,
    ProvisionRequest,
    ProvisionResult,
    ProvisioningError,
    async_provision,
)
from .shared import PortMismatchError, async_acquire_broker, async_get_broker, async_release_broker, async_running_port

_LOGGER = logging.getLogger(__name__)

CONF_SSID = "ssid"

# Plain-English stage names for the "last step that worked" line of the error screen.
STAGE_LABELS = {
    STAGE_CONNECT: "Bluetooth connection",
    STAGE_MAC: "reading the mat's Wi-Fi address",
    STAGE_WIFI: "joining Wi-Fi",
    STAGE_MQTT_USER: "storing the broker login",
    STAGE_MQTT_CONNECT: "connecting to Home Assistant",
    STAGE_SUBSCRIBE: "subscribing to commands",
    STAGE_PUBSET: "setting the status topic",
}


def _mqtt_password() -> str:
    """URL-safe, so it never contains the `"` or `,` that need escaping on the AT line."""
    return secrets.token_urlsafe(18)


def _validate_wifi(ssid: str, password: str) -> dict[str, str]:
    errors: dict[str, str] = {}
    try:
        protocol.at_wifi_join(ssid, "x")
    except ValueError:
        errors[CONF_SSID] = "invalid_ssid"
    try:
        protocol.at_wifi_join("x", password)
    except ValueError:
        errors[CONF_PASSWORD] = "invalid_password"
    return errors


def _valid_host(host: str) -> bool:
    return bool(host) and len(host) <= 253 and all(ch.isprintable() and not ch.isspace() for ch in host)


class CatMatConfigFlow(ConfigFlow, domain=DOMAIN):
    """Bluetooth discovery or manual pick -> confirm -> Wi-Fi -> broker -> provisioning progress."""

    VERSION = 1
    MINOR_VERSION = 2

    def __init__(self) -> None:
        self._address: str | None = None
        self._ble_name = BLE_NAME_PREFIX
        self._title = DEFAULT_TITLE
        self._ssid = ""
        self._wifi_password = ""
        self._host = ""
        self._port = DEFAULT_BROKER_PORT
        self._mqtt_password: str | None = None
        self._expected_mac: str | None = None
        self._reconfiguring = False
        self._task: asyncio.Task[None] | None = None
        self._started = False
        self._result: ProvisionResult | None = None
        self._error: ProvisioningError | None = None
        self._completed: list[str] = []
        self._held_port: int | None = None
        self._link: DeviceLink | None = None

    # -- discovery / selection ------------------------------------------------------------------

    async def async_step_bluetooth(self, discovery_info: BluetoothServiceInfoBleak) -> ConfigFlowResult:
        await self.async_set_unique_id(discovery_info.address.upper())
        self._abort_if_unique_id_configured()
        self._address = discovery_info.address.upper()
        self._ble_name = discovery_info.name or BLE_NAME_PREFIX
        self.context["title_placeholders"] = {"name": self._ble_name}
        return await self.async_step_confirm()

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        configured = self._async_current_ids()
        found = {
            info.address.upper(): info.name
            for info in bluetooth.async_discovered_service_info(self.hass, connectable=True)
            if (info.name or "").startswith(BLE_NAME_PREFIX) and info.address.upper() not in configured
        }
        if user_input is not None:
            address = user_input[CONF_ADDRESS].upper()
            await self.async_set_unique_id(address, raise_on_progress=False)
            self._abort_if_unique_id_configured()
            self._address = address
            self._ble_name = found.get(address) or BLE_NAME_PREFIX
            return await self.async_step_confirm()
        if not found:
            return self.async_abort(reason="no_devices_found")
        options = [selector.SelectOptionDict(value=addr, label=f"{name} ({addr})") for addr, name in found.items()]
        schema = vol.Schema(
            {
                vol.Required(CONF_ADDRESS): selector.SelectSelector(
                    selector.SelectSelectorConfig(options=options, mode=selector.SelectSelectorMode.DROPDOWN)
                )
            }
        )
        return self.async_show_form(step_id="user", data_schema=schema)

    async def async_step_confirm(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            self._title = user_input[CONF_NAME].strip() or DEFAULT_TITLE
            return await self.async_step_wifi()
        schema = vol.Schema({vol.Required(CONF_NAME, default=self._title): str})
        return self.async_show_form(
            step_id="confirm",
            data_schema=schema,
            description_placeholders={"name": self._ble_name, "address": self._address or ""},
        )

    # -- reconfigure ----------------------------------------------------------------------------

    async def async_step_reconfigure(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Re-run Wi-Fi and broker provisioning for a mat that is already set up."""
        entry = self._get_reconfigure_entry()
        self._reconfiguring = True
        self._address = entry.unique_id
        self._ble_name = entry.data.get(CONF_NAME_BLE, BLE_NAME_PREFIX)
        self._title = entry.title
        self._host = entry.data[CONF_BROKER_HOST]
        self._port = entry.data[CONF_BROKER_PORT]
        self._mqtt_password = entry.data[CONF_PASSWORD_MQTT]
        self._expected_mac = protocol.normalize_mac(entry.data[CONF_WIFI_MAC])
        return await self.async_step_wifi()

    # -- Wi-Fi and broker -----------------------------------------------------------------------

    async def async_step_wifi(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            self._ssid = user_input[CONF_SSID]
            self._wifi_password = user_input[CONF_PASSWORD]
            errors = _validate_wifi(self._ssid, self._wifi_password)
            if not errors:
                return await self.async_step_broker()
        schema = vol.Schema(
            {
                vol.Required(CONF_SSID): selector.TextSelector(),
                vol.Required(CONF_PASSWORD): selector.TextSelector(
                    selector.TextSelectorConfig(type=selector.TextSelectorType.PASSWORD)
                ),
            }
        )
        return self.async_show_form(
            step_id="wifi",
            data_schema=self.add_suggested_values_to_schema(schema, {CONF_SSID: self._ssid}),
            errors=errors,
        )

    async def async_step_broker(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        placeholders: dict[str, str] = {}
        if user_input is not None:
            host = user_input[CONF_HOST].strip()
            port = int(user_input[CONF_PORT])
            if not _valid_host(host):
                errors[CONF_HOST] = "invalid_host"
            else:
                try:
                    await self._async_hold_broker(port)
                except PortMismatchError as err:
                    errors[CONF_PORT] = "port_mismatch"
                    placeholders["port"] = str(err.running_port)
                except OSError:
                    errors[CONF_PORT] = "port_in_use"
                else:
                    self._host, self._port = host, port
                    self._started = False
                    self._task = None
                    return await self.async_step_provision()
        if not self._host:
            try:
                self._host = await async_get_source_ip(self.hass)
            except Exception:  # noqa: BLE001 - a missing default must not block the form
                _LOGGER.debug("Could not determine this host's LAN address", exc_info=True)
        port_default = async_running_port(self.hass) or self._port
        schema = vol.Schema(
            {
                vol.Required(CONF_HOST, default=self._host): selector.TextSelector(),
                vol.Required(CONF_PORT, default=port_default): selector.NumberSelector(
                    selector.NumberSelectorConfig(min=1, max=65535, step=1, mode=selector.NumberSelectorMode.BOX)
                ),
            }
        )
        return self.async_show_form(
            step_id="broker", data_schema=schema, errors=errors, description_placeholders=placeholders
        )

    async def _async_hold_broker(self, port: int) -> None:
        """Make sure the broker listens on `port` for as long as this flow runs."""
        if self._held_port == port:
            return
        if self._held_port is not None:
            self._held_port = None
            await async_release_broker(self.hass)
        await async_acquire_broker(self.hass, port)
        self._held_port = port

    # -- provisioning ---------------------------------------------------------------------------

    async def async_step_provision(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        # The engine re-enters this step when the task ends, and a client may do so too: start once only.
        if not self._started:
            self._started = True
            self._error = None
            self._result = None
            self._completed = []
            self._task = self.hass.async_create_task(self._async_run_provisioning(), eager_start=False)
        if self._task is not None and not self._task.done():
            return self.async_show_progress(
                step_id="provision",
                progress_action="provision",
                progress_task=self._task,
                description_placeholders={"name": self._ble_name},
            )
        return self.async_show_progress_done(next_step_id="provision_failed" if self._error else "finish")

    @callback
    def _prepare_link(self, identity: MatIdentity) -> DeviceLink:
        """Register the mat's login on the broker before it is told to connect."""
        broker = async_get_broker(self.hass)
        assert broker is not None and self._mqtt_password is not None
        for existing in broker.links:  # a loaded entry already owns this login: leave its link in place
            if existing.username == identity.username:
                return existing
        self._link = DeviceLink(identity.username, self._mqtt_password, identity.command_topic)
        broker.register(self._link)
        return self._link

    async def _async_run_provisioning(self) -> None:
        if self._mqtt_password is None:
            self._mqtt_password = _mqtt_password()
        request = ProvisionRequest(
            address=self._address or "",
            ssid=self._ssid,
            wifi_password=self._wifi_password,
            host=self._host,
            port=self._port,
            mqtt_password=self._mqtt_password,
            expected_mac=self._expected_mac,
            ble_name=self._ble_name,
        )
        try:
            self._result = await async_provision(self.hass, request, self._prepare_link, self._completed.append)
        except ProvisioningError as err:
            _LOGGER.warning("Provisioning stopped at stage %s: %s", err.stage, err.code)
            self._error = err
        except asyncio.CancelledError:
            raise
        except Exception:
            _LOGGER.exception("Unexpected error while provisioning the mat")
            self._error = ProvisioningError("unknown", self._completed[-1] if self._completed else STAGE_CONNECT)

    async def async_step_provision_failed(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return await self.async_step_wifi()
        error = self._error or ProvisioningError("unknown", STAGE_CONNECT)
        return self.async_show_form(
            step_id="provision_failed",
            errors={"base": error.code},
            description_placeholders={
                "failed": STAGE_LABELS.get(error.stage, error.stage),
                "last_ok": STAGE_LABELS.get(self._completed[-1], self._completed[-1]) if self._completed else "none",
            },
        )

    async def async_step_finish(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        result = self._result
        assert result is not None and self._mqtt_password is not None
        updates = {CONF_BROKER_HOST: self._host, CONF_BROKER_PORT: self._port}
        if self._reconfiguring:
            return self.async_update_reload_and_abort(
                self._get_reconfigure_entry(), data_updates=updates, reason="reconfigure_successful"
            )
        identity = result.identity
        return self.async_create_entry(
            title=self._title,
            data={
                CONF_ADDRESS: self._address,
                CONF_NAME_BLE: self._ble_name,
                CONF_WIFI_MAC: result.wifi_mac,
                CONF_USERNAME: identity.username,
                CONF_PASSWORD_MQTT: self._mqtt_password,
                CONF_COMMAND_TOPIC: identity.command_topic,
                CONF_STATUS_TOPIC: identity.status_topic,
                **updates,
            },
        )

    # -- cleanup --------------------------------------------------------------------------------

    @callback
    def async_remove(self) -> None:
        """The flow is over (finished, aborted or discarded): stop work and give back the broker."""
        if self._task is not None and not self._task.done():
            self._task.cancel()
        broker = async_get_broker(self.hass)
        if self._link is not None and broker is not None:
            broker.unregister(self._link)  # no-op once the entry has registered its own link
        if self._held_port is not None:
            self._held_port = None
            self.hass.async_create_task(async_release_broker(self.hass), eager_start=True)
