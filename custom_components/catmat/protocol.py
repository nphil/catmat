"""Pure protocol helpers for the DiroPet PL45-45 mat: control frames, status frame, ESP-AT provisioning lines.

Nothing here touches Home Assistant, the network or Bluetooth, so every function is unit-testable.
Sources: docs/wifi-cloud.md section 2.4/2.5/2.7 (MQTT frames) and section 1.2 (AT lines).
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, time
import re

from .const import (
    CLOCK_SYNC_TOLERANCE,
    MAX_HOURS,
    MAX_STAGE_TEMP_C,
    MAX_TEMP_C,
    MIN_HOURS,
    MIN_STAGE_TEMP_C,
    MIN_TEMP_C,
)

STATUS_LENGTH = 24
STATUS_PREFIX = bytes((0xAA, 0x55, 0x01))

# --------------------------------------------------------------------------------------------
# Control frames (app -> mat). Every frame is `55 AA <opcode> <args...> CC`; no checksum.
# --------------------------------------------------------------------------------------------


def _frame(opcode: int, *args: int) -> bytes:
    for value in args:
        if not 0 <= value <= 0xFF:
            raise ValueError(f"frame byte out of range: {value}")
    return bytes((0x55, 0xAA, opcode, *args, 0xCC))


def _check(name: str, value: int, low: int, high: int) -> int:
    if isinstance(value, bool) or not isinstance(value, int) or not low <= value <= high:
        raise ValueError(f"{name} must be an integer {low}..{high}, got {value!r}")
    return value


def frame_hex(frame: bytes) -> str:
    """Upper-case hex text of a frame, the notation the docs use."""
    return frame.hex().upper()


def build_query() -> bytes:
    """`55AA070000CC`: ask for a status frame."""
    return _frame(0x07, 0x00, 0x00)


def build_set_temperature(celsius: int) -> bytes:
    """`55AA02 TT 00 CC`: target temperature, integer degrees C, 27..55."""
    return _frame(0x02, _check("temperature", celsius, MIN_TEMP_C, MAX_TEMP_C), 0x00)


def build_power(on: bool) -> bytes:
    """`55AA010100CC` start / `55AA010000CC` pause."""
    return _frame(0x01, 1 if on else 0, 0x00)


def build_unit(fahrenheit: bool) -> bytes:
    """`55AA030000CC` Celsius / `55AA030100CC` Fahrenheit (display only)."""
    return _frame(0x03, 1 if fahrenheit else 0, 0x00)


def build_fast_heat(on: bool) -> bytes:
    """`55AA040100CC` / `55AA040000CC`."""
    return _frame(0x04, 1 if on else 0, 0x00)


def build_timer(hours: int) -> bytes:
    """`55AA05 HH 00 CC`: auto-off timer, whole hours 1..23."""
    return _frame(0x05, _check("timer hours", hours, MIN_HOURS, MAX_HOURS), 0x00)


def build_sleep_mode(on: bool) -> bytes:
    """`55AA060100CC` / `55AA060000CC`."""
    return _frame(0x06, 1 if on else 0, 0x00)


def build_schedule(
    start_hour: int,
    start_minute: int,
    duration_hours: int,
    duration_minutes: int,
    daily: bool,
    enabled: bool,
) -> bytes:
    """`55AA08 sh sm dh dm R E CC`: start time, duration, repeat (01 daily, 00 once), enabled."""
    return _frame(
        0x08,
        _check("start hour", start_hour, 0, 23),
        _check("start minute", start_minute, 0, 59),
        _check("duration hours", duration_hours, 0, 23),
        _check("duration minutes", duration_minutes, 0, 59),
        1 if daily else 0,
        1 if enabled else 0,
    )


def build_clock(hour: int, minute: int) -> bytes:
    """`55AA10 hh mm CC`: set the mat's clock (24 h, no seconds, no weekday)."""
    return _frame(0x10, _check("hour", hour, 0, 23), _check("minute", minute, 0, 59))


def build_sleep_stages(stages: tuple[int, int, int, int] | list[int]) -> bytes:
    """`55AA11 t1 t2 t3 t4 CC`: four sleep-mode stage temperatures, 27..54 degrees C."""
    if len(stages) != 4:
        raise ValueError("exactly four sleep stages are required")
    return _frame(0x11, *(_check("stage temperature", t, MIN_STAGE_TEMP_C, MAX_STAGE_TEMP_C) for t in stages))


# --------------------------------------------------------------------------------------------
# Status frame (mat -> app), 24 bytes
# --------------------------------------------------------------------------------------------


@dataclass(frozen=True, slots=True)
class MatStatus:
    """Decoded `AA5501` status frame (docs/wifi-cloud.md section 2.5)."""

    running: bool
    target_c: int
    measured_c: int
    fahrenheit: bool
    fast_heat: bool
    sleep_mode: bool
    timer_hours: int
    timer_minutes: int
    # The mat's own clock changes every minute; it must not make two otherwise equal statuses differ.
    clock_hour: int = field(compare=False)
    clock_minute: int = field(compare=False)
    sleep_stages: tuple[int, int, int, int]
    schedule_start_hour: int
    schedule_start_minute: int
    schedule_duration_hours: int
    schedule_duration_minutes: int
    schedule_daily: bool
    schedule_enabled: bool

    @property
    def timer_remaining_minutes(self) -> int | None:
        """Timer reported by the mat in minutes, or None when it reports 00:00."""
        total = self.timer_hours * 60 + self.timer_minutes
        return total or None

    @property
    def schedule_start(self) -> time | None:
        try:
            return time(self.schedule_start_hour, self.schedule_start_minute)
        except ValueError:
            return None


def _decode_payload(payload: bytes) -> bytes | None:
    """Raw 24 bytes, or the same frame as ASCII hex text (some brokers/firmwares forward it that way)."""
    if len(payload) == STATUS_LENGTH:
        return payload
    if len(payload) == STATUS_LENGTH * 2:
        try:
            return bytes.fromhex(payload.decode("ascii"))
        except (ValueError, UnicodeDecodeError):
            return None
    return None


def parse_status(payload: bytes) -> MatStatus | None:
    """Parse a status frame; None when it is not a valid `AA5501` base-data frame."""
    data = _decode_payload(payload)
    if data is None or data[:3] != STATUS_PREFIX:
        return None
    return MatStatus(
        running=data[3] == 1,
        target_c=data[4],
        measured_c=data[5],
        fahrenheit=data[6] != 0,
        fast_heat=data[7] == 1,
        sleep_mode=data[8] == 1,
        timer_hours=data[9],
        timer_minutes=data[10],
        clock_hour=data[11],
        clock_minute=data[12],
        sleep_stages=(data[13], data[14], data[15], data[16]),
        schedule_start_hour=data[17],
        schedule_start_minute=data[18],
        schedule_duration_hours=data[19],
        schedule_duration_minutes=data[20],
        schedule_daily=data[21] == 1,
        schedule_enabled=data[22] == 1,
    )


def clock_offset_seconds(mat_hour: int, mat_minute: int, now: datetime) -> int:
    """How far `now` is ahead of the mat's clock, in seconds, wrapped at 12 h into (-6 h, +6 h]."""
    mat = mat_hour * 3600 + mat_minute * 60
    local = now.hour * 3600 + now.minute * 60 + now.second
    diff = (local - mat) % 43200
    return diff - 43200 if diff > 21600 else diff


def clock_needs_sync(mat_hour: int, mat_minute: int, now: datetime) -> bool:
    """The vendor app's rule: re-sync when the clocks differ by more than 120 s."""
    return abs(clock_offset_seconds(mat_hour, mat_minute, now)) > CLOCK_SYNC_TOLERANCE


# --------------------------------------------------------------------------------------------
# Identity: names derived from the mat's Wi-Fi MAC
# --------------------------------------------------------------------------------------------

_MAC_RE = re.compile(r"^[0-9a-f]{12}$")


def normalize_mac(raw: str) -> str | None:
    """12 lower-case hex digits (no separators) from `b8:7b:4d:b8:2c:14` style text, else None."""
    mac = raw.strip().lower().replace(":", "").replace("-", "")
    return mac if _MAC_RE.match(mac) else None


@dataclass(frozen=True, slots=True)
class MatIdentity:
    """MQTT identity the mat is provisioned with (client id and user name are the same string)."""

    mac: str
    client_id: str
    username: str
    command_topic: str
    status_topic: str


def identity_for_mac(mac: str, ble_name: str) -> MatIdentity:
    """Topics follow the vendor app's shape, `device/<BLE name><mac with colons>/command|status`.

    The mat's Wi-Fi module only hands messages to the heater controller when the command topic has this
    shape: on firmware 1.0.2 (ESP32-C2) a `catmat/<mac>/command` subscription received and acknowledged
    every command, but none reached the controller; the vendor-shaped topic works (verified 2026-12-15).
    """
    colon_mac = ":".join(mac[i : i + 2] for i in range(0, 12, 2))
    return MatIdentity(
        mac=mac,
        client_id=f"catmat_{mac}",
        username=f"catmat_{mac}",
        command_topic=f"device/{ble_name}{colon_mac}/command",
        status_topic=f"device/{ble_name}{colon_mac}/status",
    )


# --------------------------------------------------------------------------------------------
# ESP-AT provisioning lines (BLE ffc3, ASCII, CRLF terminated)
# --------------------------------------------------------------------------------------------


def at_quote(value: str) -> str:
    """Quote a string parameter the ESP-AT way: backslash-escape `\\`, `"` and `,`.

    Control characters cannot be sent on a line-based channel and are rejected.
    """
    if any(ord(ch) < 0x20 or ord(ch) == 0x7F for ch in value):
        raise ValueError("control characters cannot be sent to the mat")
    escaped = value.replace("\\", "\\\\").replace('"', '\\"').replace(",", "\\,")
    return f'"{escaped}"'


def _line(text: str) -> bytes:
    return f"{text}\r\n".encode()


def at_mac_query() -> bytes:
    return _line("AT+CIPSTAMAC?")


def at_wifi_join(ssid: str, password: str) -> bytes:
    if not 1 <= len(ssid.encode()) <= 32:
        raise ValueError("a Wi-Fi name is 1 to 32 bytes long")
    if not 1 <= len(password.encode()) <= 64:
        raise ValueError("a Wi-Fi password is 1 to 64 bytes long")
    return _line(f"AT+CWJAP={at_quote(ssid)},{at_quote(password)}")


def at_mqtt_user(client_id: str, username: str, password: str) -> bytes:
    return _line(f'AT+MQTTUSERCFG=0,1,{at_quote(client_id)},{at_quote(username)},{at_quote(password)},0,0,""')


def at_mqtt_connect(host: str, port: int) -> bytes:
    if not 1 <= port <= 65535:
        raise ValueError("invalid port")
    return _line(f"AT+MQTTCONN=0,{at_quote(host)},{port},1")


def at_mqtt_subscribe(topic: str) -> bytes:
    return _line(f"AT+MQTTSUB=0,{at_quote(topic)},1,1000")


def at_mqtt_pubset(topic: str) -> bytes:
    return _line(f"AT+MQTTPUBSET=0,{at_quote(topic)},1,0")


@dataclass(frozen=True, slots=True)
class AtVerdict:
    """Result of looking at the text received so far for one AT step."""

    done: bool
    ok: bool = False
    value: str | None = None


PENDING = AtVerdict(False)
_FAIL = AtVerdict(True, False)

_MAC_REPLY = re.compile(r'\+CIPSTAMAC:"([^"]+)"')


def _has_ok_line(text: str) -> bool:
    return any(line.strip() == "OK" for line in text.splitlines())


def eval_mac(text: str) -> AtVerdict:
    """`+CIPSTAMAC:"b8:7b:..."` reply; value is the raw MAC text."""
    if match := _MAC_REPLY.search(text):
        return AtVerdict(True, True, match.group(1))
    return _FAIL if "ERROR" in text else PENDING


def eval_wifi(text: str) -> AtVerdict:
    """Join result: failure markers first (as the app does), then `WIFI GOT IP`."""
    if "+CWJAP:" in text or "FAIL" in text or "ERROR" in text:
        return _FAIL
    return AtVerdict(True, True) if "WIFI GOT IP" in text else PENDING


def eval_ok(text: str) -> AtVerdict:
    """Steps that just answer `OK` (MQTT user config, publish topic)."""
    if "ERROR" in text:
        return _FAIL
    return AtVerdict(True, True) if _has_ok_line(text) else PENDING


def eval_mqtt_connect(text: str) -> AtVerdict:
    if "ERROR" in text or "+MQTTDISCONNECTED" in text:
        return _FAIL
    return AtVerdict(True, True) if "+MQTTCONNECTED" in text else PENDING


def eval_subscribe(text: str, topic: str) -> AtVerdict:
    if "ERROR" in text:
        return _FAIL
    if "ALREADY SUBSCRIBE" in text:
        return AtVerdict(True, True)
    for match in re.finditer(r'\+MQTTAUTOSUB:OK,"([^"]+)",\d+', text):
        if match.group(1) == topic:
            return AtVerdict(True, True)
    return PENDING
