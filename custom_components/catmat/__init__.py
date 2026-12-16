"""CatMat: local control of the DiroPet PL45-45 heated cat mat (no vendor cloud).

The mat's Wi-Fi module is provisioned over Bluetooth to connect to an MQTT server that runs inside Home
Assistant (see broker.py). All control and status frames travel over that connection.
"""

from __future__ import annotations

import logging
from pathlib import Path

from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL, add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryError, ConfigEntryNotReady
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType
from homeassistant.util.hass_dict import HassKey

from .const import CARD_FILE, CARD_STATIC_BASE, CONF_BROKER_PORT, DOMAIN, PLATFORMS, VERSION
from .mat import CatMatDevice
from .shared import PortMismatchError, async_acquire_broker, async_release_broker

_LOGGER = logging.getLogger(__name__)

type CatMatConfigEntry = ConfigEntry[CatMatDevice]

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

_CARD_REGISTERED: HassKey[bool] = HassKey("catmat_card_registered")


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Serve the bundled Lovelace card and load it on every dashboard (once per Home Assistant run)."""
    await _async_register_card(hass)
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


async def async_setup_entry(hass: HomeAssistant, entry: CatMatConfigEntry) -> bool:
    """Start (or join) the shared MQTT broker and wait for the mat to connect; never waits on the mat."""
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

    device = CatMatDevice(hass, entry, broker)
    entry.runtime_data = device
    device.start()
    try:
        await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    except Exception:
        device.stop()
        await async_release_broker(hass)
        raise
    return True


async def async_unload_entry(hass: HomeAssistant, entry: CatMatConfigEntry) -> bool:
    if unload_ok := await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        entry.runtime_data.stop()
        await async_release_broker(hass)
    return unload_ok
