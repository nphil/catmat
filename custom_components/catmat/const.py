"""Constants for the CatMat (DiroPet PL45-45 heated cat mat) integration."""

from __future__ import annotations

from enum import StrEnum

from homeassistant.const import Platform

DOMAIN = "catmat"
VERSION = "0.7.1"

PLATFORMS: list[Platform] = [
    Platform.BINARY_SENSOR,
    Platform.BUTTON,
    Platform.CLIMATE,
    Platform.NUMBER,
    Platform.SELECT,
    Platform.SENSOR,
    Platform.SWITCH,
    Platform.TIME,
]

# Config entry data keys. The Wi-Fi SSID and password are used once during provisioning and are never stored.
CONF_NAME_BLE = "ble_name"
CONF_WIFI_MAC = "wifi_mac"
CONF_BROKER_HOST = "broker_host"
CONF_BROKER_PORT = "broker_port"
CONF_USERNAME = "mqtt_username"
CONF_PASSWORD_MQTT = "mqtt_password"
CONF_COMMAND_TOPIC = "command_topic"
CONF_STATUS_TOPIC = "status_topic"

DEFAULT_BROKER_PORT = 18884
DEFAULT_TITLE = "Heated cat mat"

BLE_NAME_PREFIX = "SK-PetPad"
BLE_LOCAL_NAME_MATCH = "SK-PetPad*"

# Card (served by the integration, loaded on every dashboard)
CARD_STATIC_BASE = "/catmat_static"
CARD_FILE = "catmat-card.js"

# Climate / number ranges (docs/contract.md)
MIN_TEMP_C = 27
MAX_TEMP_C = 55
MIN_STAGE_TEMP_C = 27
MAX_STAGE_TEMP_C = 54
MIN_HOURS = 1
MAX_HOURS = 23
DEFAULT_SCHEDULE_HOURS = 8

# All times in seconds. The mat reports by itself every 6 s and answers an accepted command or request in 0.1 to 0.6 s.

# Link
TICK = 5
STALE_AFTER = 20.0  # nothing heard for this long: the link is dead, whatever TCP says
DROP_AFTER = 60.0  # still nothing: close the connection, so the mat opens a new one
HOLD = 120.0  # keep showing the last values this long; a Wi-Fi drop took the mat up to 90 s
SUBSCRIBE_GRACE = 30  # after a connect, before a missing command subscription becomes a repair issue
BLUETOOTH_FRESH = 60.0  # heard over Bluetooth within this time: the mat has power

# Readings
LOOK_WAITS = (0.4,) * 25  # between the status requests while the mat measures
# A run starts with the reading of the last one and gets to the true one within 0.8 s (35 to 25 degrees, measured). A look
# ends when so many reports in a row agree to one degree, but not before this many seconds. Warmth shows only after 8 s.
LOOK_SAMPLES = 4
LOOK_AT_LEAST = 1.4
LOOK_UNSEEN = 40.0  # a look that failed and the switching off after it; a mat that is on for longer is shown as on
READING_LASTS = 900.0  # after the mat was switched off, or beyond the time of the next look
FIRST_READING_WITHIN = 2.0  # until then a new run may still show the reading of the last one
STEADY_AFTER = 60.0  # one degree beside the shown reading counts once it lasted this long

# Commands
COMMAND_GAP = 0.15
COMMAND_TIMEOUT = 20.0  # from the user's action to "it did not work", reconnecting included
COMMAND_TRIES = 2
CONFIRM_WAITS = (1.0, 1.2)  # for the mat's answer; a status request goes out in between

# Control path (controls.py)
QUIET = 1.5  # of silence after the mat's last SUBSCRIBE before anything is sent to it; 0.3 fails, 0.6 works
SUBSCRIBES_WITHIN = 15.0  # after a connect; later the mat will not do it by itself any more
PROOF_TIMEOUT = 1.2  # for the answer to a status request
RECONNECTS = 2  # fresh connections to try before Bluetooth
RETRY_DELAYS = (1, 5, 10, 20, 30, 60)  # before the repairs after those; the last one repeats
ENABLE_TIMEOUT = 45  # one Bluetooth attempt (connect and the AT lines)
AT_REPLY_TIMEOUT = 5.0
BLOCKED_AFTER = 90.0  # without working controls before the user is told
HEALTH_EVERY = 600.0  # between two checks that the controls still work

# Clock
CLOCK_SYNC_TOLERANCE = 120  # like the vendor app
CLOCK_SYNC_MIN_INTERVAL = 60.0

# Broker
CONNECT_TIMEOUT = 10.0
KEEPALIVE_GRACE = 1.5
MAX_PACKET_SIZE = 65536
MAX_WRITE_BUFFER = 65536

SCHEDULE_REPEAT_OPTIONS = ["once", "daily"]
DISPLAY_UNIT_OPTIONS = ["celsius", "fahrenheit"]
QUICK_LOOK_OPTIONS = {"never": 0, "5_min": 5, "10_min": 10, "30_min": 30, "60_min": 60}  # minutes


class Connection(StrEnum):
    """How the mat is reached, in one word (docs/contract.md)."""

    ONLINE = "online"
    ENABLING = "enabling"
    NO_CONTROLS = "no_controls"
    RECONNECTING = "reconnecting"
    NO_WIFI = "no_wifi"
    NO_POWER = "no_power"
    OFFLINE = "offline"
