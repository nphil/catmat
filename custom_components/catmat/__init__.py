"""CatMat: local control of the DiroPet PL45-45 heated cat mat (no vendor cloud).

The mat's Wi-Fi module is provisioned over Bluetooth to connect to an MQTT server that runs inside Home
Assistant (see broker.py). All control and status frames travel over that connection.
"""

from __future__ import annotations

import logging
from pathlib import Path

import voluptuous as vol

from homeassistant.components.climate import DOMAIN as CLIMATE_DOMAIN
from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL, add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.const import ATTR_TEMPERATURE, CONF_ADDRESS, EVENT_HOMEASSISTANT_STOP
from homeassistant.core import Event, HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse, callback
from homeassistant.exceptions import ConfigEntryError, ConfigEntryNotReady, HomeAssistantError, ServiceValidationError
from homeassistant.helpers import config_validation as cv, service
from homeassistant.helpers.typing import ConfigType
from homeassistant.util.hass_dict import HassKey

from . import protocol
from .const import (
    BLE_NAME_PREFIX,
    CARD_FILE,
    CARD_STATIC_BASE,
    CONF_BROKER_PORT,
    CONF_COMMAND_TOPIC,
    CONF_NAME_BLE,
    CONF_STATUS_TOPIC,
    CONF_WIFI_MAC,
    DOMAIN,
    PLATFORMS,
    VERSION,
)
from .mat import CatMatDevice
from .memory import MemoryStore
from .provisioning import ProvisioningError, async_at_dialogue
from .shared import PortMismatchError, async_acquire_broker, async_release_broker

_LOGGER = logging.getLogger(__name__)

type CatMatConfigEntry = ConfigEntry[CatMatDevice]

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

_CARD_REGISTERED: HassKey[bool] = HassKey("catmat_card_registered")

SERVICE_WARM_UP = "warm_up"
WARM_UP_SCHEMA = {
    vol.Required(ATTR_TEMPERATURE): vol.Coerce(float),
    # helpers give their number as text, "2.0"
    vol.Required("hours"): vol.All(vol.Coerce(float), vol.Coerce(int), vol.Range(min=1, max=23)),
}
SERVICE_SEND_FRAME = "send_frame"
SEND_FRAME_SCHEMA = vol.Schema(
    {
        vol.Required("config_entry_id"): cv.string,
        vol.Required("payload"): cv.string,
        vol.Optional("as_text", default=False): cv.boolean,
        vol.Optional("qos", default=1): vol.All(vol.Coerce(int), vol.In((0, 1))),
        vol.Optional("topic"): cv.string,
    }
)
SERVICE_SEND_AT = "send_at"
SEND_AT_SCHEMA = vol.Schema(
    {
        vol.Required("config_entry_id"): cv.string,
        vol.Required("lines"): vol.All(cv.ensure_list, [cv.string]),
        vol.Optional("wait", default=3.0): vol.All(vol.Coerce(float), vol.Range(min=0.5, max=30)),
    }
)


def _loaded_entry(hass: HomeAssistant, entry_id: str) -> CatMatConfigEntry:
    entry = hass.config_entries.async_get_entry(entry_id)
    if entry is None or entry.domain != DOMAIN or entry.state is not ConfigEntryState.LOADED:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="entry_not_loaded")
    return entry


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Serve the bundled Lovelace card and load it on every dashboard (once per Home Assistant run)."""
    await _async_register_card(hass)

    async def _send_frame(call: ServiceCall) -> None:
        entry = _loaded_entry(hass, call.data["config_entry_id"])
        text: str = call.data["payload"]
        if call.data["as_text"]:
            payload = text.encode()
        else:
            try:
                payload = bytes.fromhex(text.replace(" ", ""))
            except ValueError as err:
                raise ServiceValidationError(translation_domain=DOMAIN, translation_key="bad_hex") from err
        await entry.runtime_data.async_send_raw(payload, call.data["qos"], call.data.get("topic"))

    async def _send_at(call: ServiceCall) -> ServiceResponse:
        entry = _loaded_entry(hass, call.data["config_entry_id"])
        try:
            transcript = await async_at_dialogue(hass, entry.data[CONF_ADDRESS], call.data["lines"], call.data["wait"])
        except ProvisioningError as err:
            raise HomeAssistantError(f"Bluetooth dialogue failed: {err.code}") from err
        return {"transcript": transcript}

    service.async_register_platform_entity_service(
        hass, DOMAIN, SERVICE_WARM_UP, entity_domain=CLIMATE_DOMAIN, schema=WARM_UP_SCHEMA, func="async_warm_up"
    )
    hass.services.async_register(DOMAIN, SERVICE_SEND_FRAME, _send_frame, schema=SEND_FRAME_SCHEMA)
    hass.services.async_register(
        DOMAIN, SERVICE_SEND_AT, _send_at, schema=SEND_AT_SCHEMA, supports_response=SupportsResponse.ONLY
    )
    return True


async def _async_register_card(hass: HomeAssistant) -> None:
    if hass.data.get(_CARD_REGISTERED):
        return
    hass.data[_CARD_REGISTERED] = True
    www = Path(__file__).parent / "www"
    await hass.async_add_executor_job(lambda: www.mkdir(exist_ok=True))
    await hass.http.async_register_static_paths([StaticPathConfig(CARD_STATIC_BASE, str(www), cache_headers=False)])
    if DATA_EXTRA_MODULE_URL in hass.data:
        add_extra_js_url(hass, f"{CARD_STATIC_BASE}/{CARD_FILE}?v={VERSION}")
    else:
        _LOGGER.warning("The frontend is not loaded; add %s/%s as a dashboard resource by hand", CARD_STATIC_BASE, CARD_FILE)


async def async_migrate_entry(hass: HomeAssistant, entry: CatMatConfigEntry) -> bool:
    """1.1 -> 1.2: vendor-shaped topics (`device/<BLE name><mac>/...`).

    The mat is subscribed to the new topic over Bluetooth by the arming step after it connects.
    """
    if entry.version != 1:
        return False
    if entry.minor_version < 2:
        mac = protocol.normalize_mac(entry.data[CONF_WIFI_MAC]) or ""
        identity = protocol.identity_for_mac(mac, entry.data.get(CONF_NAME_BLE, BLE_NAME_PREFIX))
        hass.config_entries.async_update_entry(
            entry,
            data={**entry.data, CONF_COMMAND_TOPIC: identity.command_topic, CONF_STATUS_TOPIC: identity.status_topic},
            minor_version=2,
        )
    return True


async def async_setup_entry(hass: HomeAssistant, entry: CatMatConfigEntry) -> bool:
    """Start (or join) the shared MQTT broker and wait for the mat to connect; never waits on the mat."""
    memory = MemoryStore(hass, entry.entry_id)
    await memory.async_load()  # before the port opens: from then on the mat may connect at any moment
    try:
        broker = await async_acquire_broker(hass, entry.data[CONF_BROKER_PORT])
    except PortMismatchError as err:
        raise ConfigEntryError(
            translation_domain=DOMAIN,
            translation_key="port_mismatch",
            translation_placeholders={"port": str(err.running_port)},
        ) from err
    except OSError as err:
        raise ConfigEntryNotReady(
            translation_domain=DOMAIN,
            translation_key="port_in_use",
            translation_placeholders={"port": str(entry.data[CONF_BROKER_PORT]), "error": str(err)},
        ) from err

    device = CatMatDevice(hass, entry, broker, memory)
    entry.runtime_data = device
    device.start()
    try:
        await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    except Exception:
        device.stop()
        await async_release_broker(hass)
        raise

    @callback
    def _remember_when(_event: Event) -> None:
        device.remember_when()

    entry.async_on_unload(hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, _remember_when))
    return True


async def async_unload_entry(hass: HomeAssistant, entry: CatMatConfigEntry) -> bool:
    if unload_ok := await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        device = entry.runtime_data
        device.stop()
        device.remember_when()
        await device.memory.async_flush()
        await async_release_broker(hass)
    return unload_ok


async def async_remove_entry(hass: HomeAssistant, entry: CatMatConfigEntry) -> None:
    await MemoryStore(hass, entry.entry_id).async_remove()
