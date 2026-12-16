"""Constants for the CatMat (DiroPet PL45-45 heated cat mat) integration."""

from __future__ import annotations

from homeassistant.const import Platform

DOMAIN = "catmat"
VERSION = "0.3.0"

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

# Runtime timing (seconds)
OPTIMISTIC_WINDOW = 3.0
OPTIMISTIC_STALE_GRACE = 0.8  # ignore non-matching in-flight status frames right after a command
QUERY_AFTER_COMMAND = 0.5
ARM_INITIAL_DELAY = 1.5  # settle delay after MQTT connect so CONNECT + SUBSCRIBE finish before BLE opens
ARM_RETRY_DELAYS = (5, 10, 20, 30, 60)  # progressive backoff between Bluetooth arming attempts (6 attempts total)
ARM_TIMEOUT = 45  # s per attempt (connect + two AT lines)
ARM_WAIT = 5.0  # max s to wait for each AT reply (returns immediately once the expected reply arrives)
ARM_REARM_COOLDOWN = 60.0  # minimum s between automatic re-arms triggered by unconfirmed commands
UNCONFIRMED_STATUS_LIMIT = 2  # consecutive post-command status frames without confirmation before re-arming
SUBSCRIBE_GRACE = 30  # s after connect before a missing command-topic subscription raises a repair issue
INITIAL_QUERY_RETRY = 5.0
COMMAND_GAP = 0.15
CLOCK_SYNC_TOLERANCE = 120  # seconds, like the vendor app
CLOCK_SYNC_MIN_INTERVAL = 600.0

# Broker
CONNECT_TIMEOUT = 10.0
KEEPALIVE_GRACE = 1.5
MAX_PACKET_SIZE = 65536
MAX_WRITE_BUFFER = 65536

SCHEDULE_REPEAT_OPTIONS = ["once", "daily"]
DISPLAY_UNIT_OPTIONS = ["celsius", "fahrenheit"]
