"""Config flow and reconfigure against a fake Wi-Fi module; the broker and the flow engine are real."""

from __future__ import annotations

import asyncio
import json
from pathlib import Path
import socket
from unittest.mock import patch

from bleak.backends.device import BLEDevice
from bleak.backends.scanner import AdvertisementData
import pytest

from homeassistant.components.bluetooth import BluetoothServiceInfoBleak
from homeassistant.components.bluetooth.match import ble_device_matches
from homeassistant.config_entries import SOURCE_BLUETOOTH, SOURCE_USER, ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType

from custom_components.catmat import provisioning
from custom_components.catmat.const import DOMAIN
from custom_components.catmat.provisioning import ProvisioningError
from custom_components.catmat.shared import async_get_broker

from .conftest import ADDRESS, MAC, bring_online, make_entry, until
from .fake_ble import FakeBle
from .fake_mqtt import FakeMat

WIFI_PASSWORD = "hunter2-wifi"
QUERY = "55AA070000CC"
SOURCE_IP = "custom_components.catmat.config_flow.async_get_source_ip"
DISCOVERED = "custom_components.catmat.config_flow.bluetooth.async_discovered_service_info"


def service_info(address: str = ADDRESS, name: str | None = "SK-PetPad-01", connectable: bool = True) -> BluetoothServiceInfoBleak:
    advertisement = AdvertisementData(
        local_name=name, manufacturer_data={}, service_data={}, service_uuids=[], rssi=-60, platform_data=((),), tx_power=-127
    )
    return BluetoothServiceInfoBleak(
        name=name or address,
        address=address,
        rssi=-60,
        manufacturer_data={},
        service_data={},
        service_uuids=[],
        source="local",
        device=BLEDevice(address=address, name=name, details={}),
        advertisement=advertisement,
        connectable=connectable,
        time=0,
        tx_power=-127,
    )


@pytest.fixture(autouse=True)
def _env(socket_enabled, monkeypatch) -> None:
    monkeypatch.setattr(provisioning, "POLL_TICK", 0.02)
    with patch(SOURCE_IP, return_value="127.0.0.1"):
        yield


@pytest.fixture
async def ble(fake_ble):
    """Install a FakeBle with default behaviour; tests tweak the returned object before the flow runs."""
    instance = FakeBle()
    fake_ble(lambda: instance)
    yield instance
    await instance.cleanup()


async def _progress(hass: HomeAssistant, result: dict) -> dict:
    """Wait for the provisioning task, let the engine's own continuation settle, then continue once."""
    while result["type"] in (FlowResultType.SHOW_PROGRESS, FlowResultType.SHOW_PROGRESS_DONE):
        flow = hass.config_entries.flow._progress[result["flow_id"]]
        if flow._task is not None:
            await asyncio.wait_for(asyncio.shield(flow._task), 30)
        await hass.async_block_till_done()
        result = await hass.config_entries.flow.async_configure(result["flow_id"])
    await hass.async_block_till_done()
    return result


async def _to_provisioning(hass: HomeAssistant, port: int, *, name: str = "Bed mat", ssid: str = "HomeNet", password: str = WIFI_PASSWORD, host: str = "127.0.0.1") -> dict:
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_BLUETOOTH}, data=service_info())
    assert result["step_id"] == "confirm"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"name": name})
    assert result["step_id"] == "wifi"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"ssid": ssid, "password": password})
    assert result["step_id"] == "broker"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"host": host, "port": port})
    return await _progress(hass, result)


# -- happy path ----------------------------------------------------------------------------------


async def test_bluetooth_discovery_sets_up_a_working_mat(hass, ble, ble_side, free_port) -> None:
    result = await _to_provisioning(hass, free_port)
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "Bed mat"
    entry = result["result"]
    assert entry.unique_id == ADDRESS

    data = dict(entry.data)
    assert data["address"] == ADDRESS
    assert data["wifi_mac"] == "00:00:5e:00:53:14"
    assert data["mqtt_username"] == f"catmat_{MAC}"
    assert data["command_topic"] == "device/SK-PetPad-0100:00:5e:00:53:14/command"
    assert data["status_topic"] == "device/SK-PetPad-0100:00:5e:00:53:14/status"
    assert (data["broker_host"], data["broker_port"]) == ("127.0.0.1", free_port)
    assert len(data["mqtt_password"]) >= 20
    assert WIFI_PASSWORD not in json.dumps(data) and "HomeNet" not in json.dumps(data)
    assert "ssid" not in data and "password" not in data

    # exactly the documented AT dialogue, in order, one line per write without response
    prefixes = [line.split("=")[0].split("?")[0] for line in ble.lines]
    assert prefixes == [
        "AT+CIPSTAMAC", "AT+CWJAP", "AT+MQTTUSERCFG", "AT+MQTTCONN", "AT+MQTTSUB", "AT+MQTTPUBSET", "AT+CWRECONNCFG",
    ]  # fmt: skip
    assert ble.lines[1] == f'AT+CWJAP="HomeNet","{WIFI_PASSWORD}"'
    assert ble.lines[3] == f'AT+MQTTCONN=0,"127.0.0.1",{free_port},1'
    assert ble.lines[5] == 'AT+MQTTPUBSET=0,"device/SK-PetPad-0100:00:5e:00:53:14/status",1,0'
    assert ble.lines[6] == "AT+CWRECONNCFG=5,0"
    assert all(w.endswith(b"\r\n") for w in ble.writes) and not any(ble.write_responses)
    assert ble.disconnected and ble.notify_stopped

    # the mat's live MQTT session was handed to the entry: it shows state without reconnecting
    await hass.async_block_till_done()
    await until(lambda: entry.runtime_data.controls.ready)
    assert ble_side.visits == []  # setup itself switched the controls on
    assert hass.states.get("climate.bed_mat").state == "off"
    assert hass.states.get("binary_sensor.bed_mat_connected").state == "on"
    assert async_get_broker(hass).sessions == 1
    assert ble.mat.commands() == []  # nothing but queries has been sent to the mat
    assert {f.hex().upper() for f in ble.mat.received} == {QUERY}

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert async_get_broker(hass) is None  # the flow's hold on the broker was released too


async def test_notifications_split_across_packets_are_reassembled(hass, ble, free_port) -> None:
    ble.chunk = 7
    result = await _to_provisioning(hass, free_port)
    assert result["type"] is FlowResultType.CREATE_ENTRY


async def test_manual_pick_lists_only_unconfigured_mats(hass, ble, free_port) -> None:
    other = "11:22:33:44:55:66"
    infos = [service_info(), service_info(other, "SK-PetPad-02"), service_info("00:00:00:00:00:01", "Something else"), service_info("00:00:00:00:00:02", "SK-PetPad-03", connectable=False)]
    make_entry(free_port, address=other).add_to_hass(hass)
    with patch(DISCOVERED, return_value=[i for i in infos if i.connectable]):
        result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
        assert result["step_id"] == "user"
        options = result["data_schema"].schema["address"].config["options"]
        assert [o["value"] for o in options] == [ADDRESS]
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {"address": ADDRESS})
    assert result["step_id"] == "confirm"
    assert result["description_placeholders"]["address"] == ADDRESS


async def test_manual_flow_aborts_when_no_mat_is_in_range(hass) -> None:
    with patch(DISCOVERED, return_value=[]):
        result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
    assert result["type"] is FlowResultType.ABORT and result["reason"] == "no_devices_found"


async def test_configured_mat_is_not_offered_again(hass, entry) -> None:
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_BLUETOOTH}, data=service_info())
    assert result["type"] is FlowResultType.ABORT and result["reason"] == "already_configured"


async def test_manifest_matcher_only_matches_the_mat() -> None:
    manifest = json.loads((Path(__file__).parents[1] / "custom_components/catmat/manifest.json").read_text())
    (matcher,) = manifest["bluetooth"]
    matcher = {**matcher, "domain": DOMAIN}
    for name, expected in (("SK-PetPad-01", True), ("SK-PetPad-99", True), ("PetPad", False), ("Govee_H6072", False)):
        assert bool(ble_device_matches(matcher, service_info(name=name))) is expected, name


# -- validation ----------------------------------------------------------------------------------


async def _to_wifi(hass: HomeAssistant) -> str:
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_BLUETOOTH}, data=service_info())
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"name": "Bed mat"})
    return result["flow_id"]


@pytest.mark.parametrize(
    ("ssid", "password", "errors"),
    [
        ("x" * 33, "pw", {"ssid": "invalid_ssid"}),
        ("net\r\nAT+RST", "pw", {"ssid": "invalid_ssid"}),
        ("net", "", {"password": "invalid_password"}),
        ("net", "p" * 65, {"password": "invalid_password"}),
        ("net", "bad\npw", {"password": "invalid_password"}),
        ("", "", {"ssid": "invalid_ssid", "password": "invalid_password"}),
    ],
)
async def test_wifi_details_are_validated_before_anything_is_sent(hass, ble, ssid, password, errors) -> None:
    flow_id = await _to_wifi(hass)
    result = await hass.config_entries.flow.async_configure(flow_id, {"ssid": ssid, "password": password})
    assert result["step_id"] == "wifi" and result["errors"] == errors
    assert ble.lines == []
    hass.config_entries.flow.async_abort(flow_id)


async def test_awkward_but_valid_wifi_details_are_escaped(hass, ble, free_port) -> None:
    result = await _to_provisioning(hass, free_port, ssid='My "Net", 5', password="pa,ss\\word")
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert ble.lines[1] == 'AT+CWJAP="My \\"Net\\"\\, 5","pa\\,ss\\\\word"'


async def test_bad_host_is_rejected(hass, ble, free_port) -> None:
    flow_id = await _to_wifi(hass)
    await hass.config_entries.flow.async_configure(flow_id, {"ssid": "n", "password": "p"})
    result = await hass.config_entries.flow.async_configure(flow_id, {"host": "bad host", "port": free_port})
    assert result["step_id"] == "broker" and result["errors"] == {"host": "invalid_host"}
    hass.config_entries.flow.async_abort(flow_id)


async def test_port_in_use_is_reported_and_nothing_is_left_listening(hass, ble) -> None:
    with socket.socket() as blocker:
        blocker.bind(("0.0.0.0", 0))
        blocker.listen()
        flow_id = await _to_wifi(hass)
        await hass.config_entries.flow.async_configure(flow_id, {"ssid": "n", "password": "p"})
        result = await hass.config_entries.flow.async_configure(
            flow_id, {"host": "127.0.0.1", "port": blocker.getsockname()[1]}
        )
    assert result["errors"] == {"port": "port_in_use"}
    assert async_get_broker(hass) is None
    hass.config_entries.flow.async_abort(flow_id)


async def test_port_must_match_the_listener_already_running(hass, entry, ble) -> None:
    flow_id = await _to_wifi_for(hass, "11:22:33:44:55:66")
    await hass.config_entries.flow.async_configure(flow_id, {"ssid": "n", "password": "p"})
    result = await hass.config_entries.flow.async_configure(
        flow_id, {"host": "127.0.0.1", "port": entry.data["broker_port"] + 1}
    )
    assert result["errors"] == {"port": "port_mismatch"}
    assert result["description_placeholders"]["port"] == str(entry.data["broker_port"])
    hass.config_entries.flow.async_abort(flow_id)


async def _to_wifi_for(hass: HomeAssistant, address: str) -> str:
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_BLUETOOTH}, data=service_info(address, "SK-PetPad-02")
    )
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"name": "Other"})
    return result["flow_id"]


async def test_broker_form_defaults_to_this_hosts_lan_address(hass, ble) -> None:
    flow_id = await _to_wifi(hass)
    result = await hass.config_entries.flow.async_configure(flow_id, {"ssid": "n", "password": "p"})
    keys = {str(k): k for k in result["data_schema"].schema}
    assert keys["host"].default() == "127.0.0.1"
    assert keys["port"].default() == 18884
    hass.config_entries.flow.async_abort(flow_id)


# -- failures ------------------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("setup", "code", "failed", "last_ok"),
    [
        (lambda b: setattr(b, "wifi", "fail"), "wifi_failed", "joining Wi-Fi", "reading the mat's Wi-Fi address"),
        (lambda b: setattr(b, "broker", "refuse"), "broker_unreachable", "connecting to Home Assistant", "storing the broker login"),
        (lambda b: setattr(b, "user", "error"), "mat_error", "storing the broker login", "joining Wi-Fi"),
        (lambda b: setattr(b, "subscribe", "error"), "mat_error", "subscribing to commands", "connecting to Home Assistant"),
        (lambda b: setattr(b, "fail_notify", True), "ble_error", "Bluetooth connection", "none"),
    ],
)
async def test_failures_name_the_step_and_release_bluetooth(hass, ble, free_port, setup, code, failed, last_ok) -> None:
    setup(ble)
    result = await _to_provisioning(hass, free_port)
    assert result["type"] is FlowResultType.FORM and result["step_id"] == "provision_failed"
    assert result["errors"] == {"base": code}
    assert result["description_placeholders"] == {"failed": failed, "last_ok": last_ok}
    assert ble.disconnected
    assert hass.config_entries.async_entries(DOMAIN) == []
    hass.config_entries.flow.async_abort(result["flow_id"])
    await hass.async_block_till_done()
    assert async_get_broker(hass) is None  # an abandoned flow gives the listener back


@pytest.mark.parametrize(
    ("field", "value", "timeout_name", "code"),
    [
        ("wifi", "silent", "TIMEOUT_WIFI", "wifi_failed"),
        ("user", "silent", "TIMEOUT_MQTT_USER", "timeout"),
        ("broker", "silent", "TIMEOUT_MQTT_CONNECT", "broker_unreachable"),
        ("subscribe", "silent", "TIMEOUT_SUBSCRIBE", "timeout"),
    ],
)
async def test_a_silent_module_times_out(hass, ble, free_port, monkeypatch, field, value, timeout_name, code) -> None:
    monkeypatch.setattr(provisioning, timeout_name, 0.3)
    setattr(ble, field, value)
    result = await _to_provisioning(hass, free_port)
    assert result["step_id"] == "provision_failed" and result["errors"] == {"base": code}
    assert ble.disconnected
    hass.config_entries.flow.async_abort(result["flow_id"])


async def test_mat_not_found(hass, free_port, monkeypatch) -> None:
    async def gone(hass, address):
        raise ProvisioningError("mat_not_found", provisioning.STAGE_CONNECT)

    monkeypatch.setattr(provisioning, "async_connect_client", gone)
    result = await _to_provisioning(hass, free_port)
    assert result["step_id"] == "provision_failed" and result["errors"] == {"base": "mat_not_found"}
    hass.config_entries.flow.async_abort(result["flow_id"])


async def test_unexpected_exception_becomes_a_form_error(hass, free_port, monkeypatch) -> None:
    async def boom(hass, address):
        raise RuntimeError("bug")

    monkeypatch.setattr(provisioning, "async_connect_client", boom)
    result = await _to_provisioning(hass, free_port)
    assert result["step_id"] == "provision_failed" and result["errors"] == {"base": "unknown"}
    hass.config_entries.flow.async_abort(result["flow_id"])


async def test_retry_after_failure_reuses_the_ssid_and_succeeds(hass, ble, free_port) -> None:
    ble.wifi = "fail"
    result = await _to_provisioning(hass, free_port)
    assert result["step_id"] == "provision_failed"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["step_id"] == "wifi"
    ssid_key = next(k for k in result["data_schema"].schema if str(k) == "ssid")
    assert ssid_key.description == {"suggested_value": "HomeNet"}
    ble.wifi = "ok"
    ble.lines.clear()
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"ssid": "HomeNet", "password": WIFI_PASSWORD})
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"host": "127.0.0.1", "port": free_port})
    result = await _progress(hass, result)
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert ble.lines[0] == "AT+CIPSTAMAC?"
    await hass.config_entries.async_unload(result["result"].entry_id)


async def test_a_wrong_broker_login_is_never_accepted(hass, ble, free_port) -> None:
    """The mat connecting with a different password than the registered one is refused (CONNACK 5)."""
    result = await _to_provisioning(hass, free_port)
    entry = result["result"]
    intruder = FakeMat(MAC, "not-the-password")
    rc = await intruder.connect(async_get_broker(hass).port, intruder.client_id, intruder.username, "wrong")
    assert rc[1] == 5
    intruder.close()
    await hass.config_entries.async_unload(entry.entry_id)


# -- reconfigure ---------------------------------------------------------------------------------


async def _reconfigure(hass: HomeAssistant, entry, *, host: str, port: int) -> dict:
    result = await entry.start_reconfigure_flow(hass)
    assert result["step_id"] == "wifi"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"ssid": "NewNet", "password": "new-wifi-pw"})
    assert result["step_id"] == "broker"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"host": host, "port": port})
    return await _progress(hass, result)


async def test_reconfigure_reprovisions_the_same_mat_and_keeps_its_login(hass, entry, mat) -> None:
    await bring_online(hass, entry, mat)
    old_password = entry.data["mqtt_password"]
    hass.config_entries.async_update_entry(entry, data={**entry.data, "broker_host": "old.example"})
    ble = FakeBle()
    with patch.object(provisioning, "async_connect_client", lambda hass, address: _async_value(ble)):
        result = await _reconfigure(hass, entry, host="127.0.0.1", port=entry.data["broker_port"])
    try:
        assert result["type"] is FlowResultType.ABORT and result["reason"] == "reconfigure_successful"
        assert entry.data["broker_host"] == "127.0.0.1"
        assert entry.data["mqtt_password"] == old_password
        assert "new-wifi-pw" not in json.dumps(dict(entry.data))
        assert ble.lines[1] == 'AT+CWJAP="NewNet","new-wifi-pw"'
        assert ble.disconnected
        await hass.async_block_till_done()
        await until(lambda: entry.state is ConfigEntryState.LOADED)
    finally:
        await ble.cleanup()


async def _async_value(value):
    return value


async def test_reconfigure_refuses_a_different_mat(hass, entry) -> None:
    ble = FakeBle(mac="aa:bb:cc:dd:ee:ff")
    with patch.object(provisioning, "async_connect_client", lambda hass, address: _async_value(ble)):
        result = await _reconfigure(hass, entry, host="127.0.0.1", port=entry.data["broker_port"])
    assert result["step_id"] == "provision_failed" and result["errors"] == {"base": "mac_mismatch"}
    assert ble.lines == ["AT+CIPSTAMAC?"]  # stopped before touching its Wi-Fi settings
    assert ble.disconnected
    hass.config_entries.flow.async_abort(result["flow_id"])


async def test_reconfigure_cannot_move_the_shared_port(hass, entry) -> None:
    result = await entry.start_reconfigure_flow(hass)
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"ssid": "n", "password": "p"})
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"host": "127.0.0.1", "port": entry.data["broker_port"] + 1}
    )
    assert result["errors"] == {"port": "port_mismatch"}
    hass.config_entries.flow.async_abort(result["flow_id"])
