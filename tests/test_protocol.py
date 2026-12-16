"""Frame builders, the status parser and the AT provisioning lines, against hand-written expected bytes."""

from __future__ import annotations

from datetime import datetime

import pytest

from custom_components.catmat import protocol as p

# Hand-made 24-byte status frame, laid out byte by byte from docs/wifi-cloud.md section 2.5.
STATUS_HEX = (
    "AA5501"  # magic + base data
    "01"  # 3 running
    "28"  # 4 target 40 C
    "19"  # 5 measured 25 C
    "00"  # 6 unit: 00 = Celsius
    "01"  # 7 fast heat
    "00"  # 8 sleep
    "02"  # 9 timer hours
    "1E"  # 10 timer minutes (30)
    "0A"  # 11 clock hour
    "1E"  # 12 clock minute
    "322D2823"  # 13..16 sleep stages 50 45 40 35
    "16"  # 17 schedule start hour 22
    "00"  # 18 start minute
    "08"  # 19 duration hours
    "00"  # 20 duration minutes
    "01"  # 21 repeat daily
    "01"  # 22 enabled
    "CC"  # 23 trailer
)


@pytest.mark.parametrize(
    ("frame", "expected"),
    [
        (p.build_query(), "55AA070000CC"),
        (p.build_set_temperature(40), "55AA022800CC"),
        (p.build_set_temperature(27), "55AA021B00CC"),
        (p.build_set_temperature(55), "55AA023700CC"),
        (p.build_power(True), "55AA010100CC"),
        (p.build_power(False), "55AA010000CC"),
        (p.build_unit(False), "55AA030000CC"),
        (p.build_unit(True), "55AA030100CC"),
        (p.build_fast_heat(True), "55AA040100CC"),
        (p.build_fast_heat(False), "55AA040000CC"),
        (p.build_timer(5), "55AA050500CC"),
        (p.build_timer(23), "55AA051700CC"),
        (p.build_sleep_mode(True), "55AA060100CC"),
        (p.build_sleep_mode(False), "55AA060000CC"),
        (p.build_schedule(22, 0, 8, 0, True, True), "55AA081600080001" "01CC"),
        (p.build_schedule(6, 45, 1, 30, False, False), "55AA08062D011E0000CC"),
        (p.build_clock(10, 30), "55AA100A1ECC"),
        (p.build_sleep_stages((50, 45, 40, 35)), "55AA11322D2823CC"),
    ],
)
def test_frame_builders_match_the_documented_bytes(frame: bytes, expected: str) -> None:
    assert p.frame_hex(frame) == expected
    assert frame == bytes.fromhex(expected)


@pytest.mark.parametrize(
    "call",
    [
        lambda: p.build_set_temperature(26),
        lambda: p.build_set_temperature(56),
        lambda: p.build_set_temperature(True),
        lambda: p.build_timer(0),
        lambda: p.build_timer(24),
        lambda: p.build_clock(24, 0),
        lambda: p.build_clock(0, 60),
        lambda: p.build_schedule(24, 0, 1, 0, True, True),
        lambda: p.build_schedule(0, 0, 24, 0, True, True),
        lambda: p.build_sleep_stages((27, 27, 27, 55)),
        lambda: p.build_sleep_stages((27, 27, 27)),
    ],
)
def test_builders_reject_out_of_range_values(call) -> None:
    with pytest.raises(ValueError):
        call()


def test_status_frame_hand_made() -> None:
    frame = bytes.fromhex(STATUS_HEX)
    assert len(frame) == 24
    status = p.parse_status(frame)
    assert status == p.MatStatus(
        running=True,
        target_c=40,
        measured_c=25,
        fahrenheit=False,
        fast_heat=True,
        sleep_mode=False,
        timer_hours=2,
        timer_minutes=30,
        clock_hour=10,
        clock_minute=30,
        sleep_stages=(50, 45, 40, 35),
        schedule_start_hour=22,
        schedule_start_minute=0,
        schedule_duration_hours=8,
        schedule_duration_minutes=0,
        schedule_daily=True,
        schedule_enabled=True,
    )
    assert (status.clock_hour, status.clock_minute) == (10, 30)
    assert status.timer_remaining_minutes == 150
    assert status.schedule_start.hour == 22


def test_status_flags_decode_independently() -> None:
    data = bytearray.fromhex(STATUS_HEX)
    data[3] = 0  # paused
    data[6] = 1  # Fahrenheit display
    data[7] = 0
    data[8] = 1
    data[9] = data[10] = 0
    data[21] = 0
    data[22] = 0
    status = p.parse_status(bytes(data))
    assert (status.running, status.fahrenheit, status.fast_heat, status.sleep_mode) == (False, True, False, True)
    assert status.timer_remaining_minutes is None
    assert (status.schedule_daily, status.schedule_enabled) == (False, False)


def test_status_accepts_ascii_hex_and_rejects_everything_else() -> None:
    assert p.parse_status(STATUS_HEX.encode()) == p.parse_status(bytes.fromhex(STATUS_HEX))
    assert p.parse_status(bytes.fromhex(STATUS_HEX)[:23]) is None
    assert p.parse_status(bytes.fromhex(STATUS_HEX) + b"\x00") is None
    assert p.parse_status(bytes.fromhex("AA5502" + STATUS_HEX[6:])) is None  # not base data
    assert p.parse_status(bytes.fromhex("55AA01" + STATUS_HEX[6:])) is None  # command-style magic
    assert p.parse_status(b"Z" * 48) is None
    assert p.parse_status(b"") is None


def test_clock_is_not_part_of_status_equality() -> None:
    data = bytearray.fromhex(STATUS_HEX)
    first = p.parse_status(bytes(data))
    data[12] = 31  # the mat's clock ticked
    assert p.parse_status(bytes(data)) == first


@pytest.mark.parametrize(
    ("mat", "now", "offset", "needs_sync"),
    [
        ((10, 30), datetime(2026, 1, 1, 10, 30, 45), 45, False),
        ((10, 30), datetime(2026, 1, 1, 10, 32, 0), 120, False),  # exactly 120 s is tolerated
        ((10, 30), datetime(2026, 1, 1, 10, 32, 1), 121, True),
        ((10, 30), datetime(2026, 1, 1, 10, 25, 0), -300, True),
        ((23, 59), datetime(2026, 1, 2, 0, 1, 0), 120, False),  # across midnight
        ((11, 59), datetime(2026, 1, 1, 0, 1, 0), 120, False),  # wraps at 12 h like the app
        ((1, 0), datetime(2026, 1, 1, 13, 0, 0), 0, False),  # 12 h apart is invisible to the app's rule
        ((10, 0), datetime(2026, 1, 1, 14, 0, 0), 4 * 3600, True),
    ],
)
def test_clock_offset(mat, now, offset, needs_sync) -> None:
    assert p.clock_offset_seconds(*mat, now) == offset
    assert p.clock_needs_sync(*mat, now) is needs_sync


def test_identity_and_mac() -> None:
    assert p.normalize_mac("B8:7B:4D:B8:2C:14") == "b87b4db82c14"
    assert p.normalize_mac(" b8-7b-4d-b8-2c-14 ") == "b87b4db82c14"
    assert p.normalize_mac("b87b4d") is None
    assert p.normalize_mac("zz:7b:4d:b8:2c:14") is None
    ident = p.identity_for_mac("b87b4db82c14", "SK-PetPad-01")
    assert ident.client_id == ident.username == "catmat_b87b4db82c14"
    assert ident.command_topic == "device/SK-PetPad-01b8:7b:4d:b8:2c:14/command"
    assert ident.status_topic == "device/SK-PetPad-01b8:7b:4d:b8:2c:14/status"


def test_at_lines_are_crlf_terminated_and_exact() -> None:
    assert p.at_mac_query() == b"AT+CIPSTAMAC?\r\n"
    assert p.at_wifi_join("HomeNet", "secret123") == b'AT+CWJAP="HomeNet","secret123"\r\n'
    assert (
        p.at_mqtt_user("catmat_b87b4db82c14", "catmat_b87b4db82c14", "pw-_x")
        == b'AT+MQTTUSERCFG=0,1,"catmat_b87b4db82c14","catmat_b87b4db82c14","pw-_x",0,0,""\r\n'
    )
    assert p.at_mqtt_connect("192.168.1.10", 18884) == b'AT+MQTTCONN=0,"192.168.1.10",18884,1\r\n'
    assert (
        p.at_mqtt_subscribe("catmat/b87b4db82c14/command")
        == b'AT+MQTTSUB=0,"catmat/b87b4db82c14/command",1,1000\r\n'
    )
    assert p.at_mqtt_pubset("catmat/b87b4db82c14/status") == b'AT+MQTTPUBSET=0,"catmat/b87b4db82c14/status",1,0\r\n'


def test_at_escaping() -> None:
    assert p.at_quote('a"b,c\\d') == '"a\\"b\\,c\\\\d"'
    assert p.at_wifi_join('my "net", ok', "p,w\\") == b'AT+CWJAP="my \\"net\\"\\, ok","p\\,w\\\\"\r\n'
    for bad in ("a\r\nAT+RST", "a\x00b", "tab\there"):
        with pytest.raises(ValueError):
            p.at_quote(bad)
    with pytest.raises(ValueError):
        p.at_wifi_join("", "pw")
    with pytest.raises(ValueError):
        p.at_wifi_join("x" * 33, "pw")
    with pytest.raises(ValueError):
        p.at_wifi_join("net", "")
    with pytest.raises(ValueError):
        p.at_mqtt_connect("h", 70000)


def test_reply_matchers() -> None:
    mac = p.eval_mac('+CIPSTAMAC:"b8:7b:4d:b8:2c:14"\r\n\r\nOK\r\n')
    assert (mac.done, mac.ok, mac.value) == (True, True, "b8:7b:4d:b8:2c:14")
    assert p.eval_mac("+CIPSTAM").done is False
    assert p.eval_mac("ERROR").ok is False

    assert p.eval_wifi("WIFI CONNECTED\r\n").done is False
    assert p.eval_wifi("WIFI CONNECTED\r\nWIFI GOT IP\r\n\r\nOK\r\n").ok is True
    assert p.eval_wifi("+CWJAP:2\r\nFAIL\r\n") == p.AtVerdict(True, False)
    assert p.eval_wifi("ERROR") == p.AtVerdict(True, False)

    assert p.eval_ok("OK\r\n").ok is True
    assert p.eval_ok("O").done is False
    assert p.eval_ok("ERROR\r\n") == p.AtVerdict(True, False)
    assert p.eval_ok("NOT OK-ish").done is False  # only a line that is exactly OK counts

    assert p.eval_mqtt_connect('+MQTTCONNECTED:0,1,"h",1,"",1\r\nOK\r\n').ok is True
    assert p.eval_mqtt_connect("+MQTTDISCONNECTED:0\r\n") == p.AtVerdict(True, False)
    assert p.eval_mqtt_connect("ERROR\r\n") == p.AtVerdict(True, False)

    topic = "catmat/b87b4db82c14/command"
    assert p.eval_subscribe(f'+MQTTAUTOSUB:OK,"{topic}",1\r\n', topic).ok is True
    assert p.eval_subscribe("ALREADY SUBSCRIBE\r\n", topic).ok is True
    assert p.eval_subscribe('+MQTTAUTOSUB:OK,"some/other",1\r\n', topic).done is False
    assert p.eval_subscribe("ERROR", topic) == p.AtVerdict(True, False)
