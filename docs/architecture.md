# CatMat integration — architecture

Home Assistant custom integration `catmat` for the DiroPet PL45-45 heated cat mat (BLE name `SK-PetPad-01`, stock
firmware). Local only: the mat is told, once over Bluetooth, to join your Wi-Fi and connect to an MQTT server that runs
**inside Home Assistant**. After that, all control and status travel over that one connection. No vendor cloud, no
external MQTT broker, no add-on.

Binding specs: `contract.md` (entities the card relies on), `wifi-cloud.md` (§1.2 AT sequence, §2.4 commands, §2.5 status
frame, §2.7 semantics), `ble-protocol.md`. Entity keys in `contract.md` must not change without the card.

## Layout (`custom_components/catmat/`)

| File | Role |
|---|---|
| `protocol.py` | Pure functions, no I/O: frame builders (`55AA..CC`), `parse_status` → `MatStatus`, clock-drift check, MAC/identity helpers, AT-line builders and reply matchers for provisioning. |
| `broker.py` | The embedded MQTT server (`CatMatBroker`, `DeviceLink`, `_Session`). asyncio streams (`TCP_NODELAY` on every accepted socket), MQTT 3.1.1 (and 3.1) subset: CONNECT/auth, PUBLISH QoS 0/1/2 inbound, QoS 1 outbound, SUBSCRIBE, PING, DISCONNECT, keep-alive timeout (×1.5), CONNECT timeout 10 s, packet-size and write-buffer limits. Not a general broker: only logins registered as `DeviceLink`s are accepted. |
| `shared.py` | One broker per Home Assistant run, ref-counted by config entries and by running config flows. Port is global (`PortMismatchError`). Closed on last release and on HA stop. |
| `mat.py` | `CatMatDevice`: per-entry runtime model. Holds the `DeviceLink`, latest status, optimistic overlay (with `0.8 s` stale-frame grace), command pipeline (serialised, `0.15 s` apart), silent un-arm self-heal, timers, clock sync. |
| `provisioning.py` | BLE side of setup: connect via HA's Bluetooth stack (local adapters and proxies), run the AT dialogue, release the link in `finally`. |
| `config_flow.py` | Discovery/pick → confirm → Wi-Fi → broker → progress → create entry; reconfigure. |
| `entity.py` + platforms | `climate`, `switch`, `number`, `select`, `sensor`, `time`, `binary_sensor`, `button`. All push-based (`should_poll = False`), `translation_key` per `contract.md`. |
| `__init__.py` | Entry setup/unload; registers the Lovelace card (`/catmat_static`, `www/catmat-card.js`) once per HA run. |
| `diagnostics.py` | Download with password, Wi-Fi name, MAC, address, topics, login redacted. |
| `www/` | Card bundle (owned by the card work, not by this document). |
| `brand/` | Eight PNGs from `tools/render_brand.py` (served by HA directly). |

## How the mat's identity works

Each mat gets its **own MQTT login**, created at setup: client id and username `catmat_<wifi-mac-12hex>`, a random
password (`secrets.token_urlsafe(18)`, stored in the entry, never logged), and the vendor app's topic shape
`device/<BLE name><mac with colons>/command` (HA → mat) and `.../status` (mat → HA), e.g.
`device/SK-PetPad-01b8:7b:4d:b8:2c:14/command`. The mat's Wi-Fi MAC comes from `AT+CIPSTAMAC?`, the first thing asked.
The Wi-Fi SSID and password are only sent to the mat; they are **not** stored in the config entry (the flow keeps
them in memory until it ends).

### Arming the command path (the key live finding)

The mat's Wi-Fi module (ESP32-C2, AT firmware 1.0.2) passes MQTT commands on to the heater controller **only after an
`AT+MQTTSUB` sent over Bluetooth during the current MQTT session**. After any reconnect (HA restart, entry reload, mat
power cut, Wi-Fi blip) the module re-subscribes by itself and keeps acknowledging (PUBACK) every command, but none
reaches the controller. Once armed, commands on **any** subscribed topic work (the old `catmat/<mac>/command` too),
so the topic shape is not what matters. (Live, 2026-12-15: armed → unit/temperature/on/off work; entry reload → the
same frames are ignored; fresh `AT+MQTTUNSUB` + `AT+MQTTSUB` over Bluetooth → they work again.)

So `CatMatDevice` arms the path after every connect (`on_connected`): after a `1.5 s` settle delay (so the mat
finishes MQTT `CONNECT` + `SUBSCRIBE` first), a background task opens a Bluetooth link through HA's Bluetooth stack
(proxies included), sends `AT+MQTTUNSUB=0,"<cmd topic>"` (returning as soon as `OK` or `ERROR` arrives) and
`AT+MQTTSUB=0,"<cmd topic>",1,1000` (returning immediately on `+MQTTSUB:OK`, `+MQTTAUTOSUB:OK`, or `ALREADY SUBSCRIBE`,
capped at `5 s` per line), and releases the link. Retries use a progressive schedule `(5, 10, 20, 30, 60)` s (6 total
attempts spanning ~2 minutes, covering slow HA restarts where BLE proxies come online late; 45 s cap per attempt). The
active arming task is cancelled cleanly on disconnect or unload so stale BLE attempts never linger. Success sets the
diagnostic `binary_sensor.<mat>_controls_ready` (on = armed and subscribed to the command topic); failure raises the
Repair issue `commands_not_armed`. The Refresh button re-arms when not ready. A reconnect during an attempt starts a new
one for the new session. Commands are still sent while not armed (they are simply ignored by the mat until then).

**Silent un-arm self-heal:** if a user sends a state-changing command while `commands_ready` is on and 2 consecutive
post-command status frames (after the `0.8 s` stale-frame grace window) fail to reflect the change, the integration logs
a warning, sets `controls_ready` off, and triggers a fresh Bluetooth arming attempt (rate-limited to at most once every
60 s). It **never** re-sends the user's command automatically.

Entries created by 0.1.x (minor version 1) are migrated to the vendor-shaped topics on load (`async_migrate_entry`);
arming then subscribes the mat to the new topic over Bluetooth. If the mat connects but never subscribes to the
command topic within 30 s, the Repair issue `not_subscribed` appears (fix: Refresh, or Reconfigure).

## Setup flow (what happens when you add a mat)

1. Bluetooth discovery (`local_name: SK-PetPad*`) or manual pick of a connectable `SK-PetPad*` device.
2. Name, then Wi-Fi SSID and password (validated: SSID 1–32 bytes, password 1–64 bytes, no control characters; the AT
   escaping `\"`, `\,`, `\\` is applied by `protocol.at_quote`).
3. Broker address and port. Default host: this machine's LAN address (`network.async_get_source_ip`). Default port
   **18884**. The flow starts (or joins) the shared broker right here, so port errors show on the form
   (`port_in_use`, `port_mismatch`).
4. Provisioning task (progress screen), steps with per-step timeouts:
   `AT+CIPSTAMAC?` (5 s) → register the login on the broker → `AT+CWJAP` (30 s, `WIFI GOT IP`) → `AT+MQTTUSERCFG` (5 s)
   → `AT+MQTTCONN` (15 s, `+MQTTCONNECTED` **or** the broker saw the login) → `AT+MQTTSUB` (10 s,
   `+MQTTAUTOSUB:OK` / `ALREADY SUBSCRIBE` **or** the broker saw the SUBSCRIBE) → `AT+MQTTPUBSET` (5 s).
5. On failure the form names the failed step and the last step that worked; "Submit" returns to the Wi-Fi form (SSID
   pre-filled). Error codes: `mat_not_found`, `ble_error`, `wifi_failed`, `broker_unreachable`, `timeout`, `mat_error`,
   `mac_mismatch`, `unknown`.
6. On success the entry is created. The flow's temporary `DeviceLink` is replaced by the entry's own in
   `CatMatBroker.register`, which **moves the mat's live session and subscription over**, so the mat stays connected
   across the hand-over and the first status arrives within a second.

**Reconfigure** redoes steps 2–4 for an existing entry with its existing login and the stored Wi-Fi MAC as
`expected_mac` (`mac_mismatch` if another mat answers). The port cannot change while any mat is configured
(`port_mismatch`): remove all mats first. The flow never replaces a live registration.

## Runtime

- Entry setup acquires the shared broker (`PortMismatchError` → setup error, `OSError` → retry later), creates
  `CatMatDevice`, registers its link, forwards the platforms. It never waits for the mat.
- The mat connects when it likes (it reconnects by itself after power loss or HA restart). `on_connected` → entities
  become available, status is unknown. When the mat subscribes to its command topic (`on_ready`) the integration sends
  the query `55AA070000CC`, and once more after 5 s if no status arrived. The mat also **pushes a status frame every
  ~6.03 s on its own** (live), so state never waits on the query.
- Every status frame (24 bytes, `AA 55 01 …`) replaces the state. Disconnect → state cleared, all entities
  `unavailable` (the `connected` binary sensor goes `off`, never unavailable). No `RestoreEntity`: stale values are
  never shown.
- Commands: serialised under a lock, at least `0.15 s` apart (the gap is enforced before sending, so a lone command has
  no added latency). The new value is shown optimistically for ≤ 3 s; if the mat sends no matching status within `0.5 s`,
  a query is sent. An already-in-flight periodic status frame arriving within `0.8 s` that does not yet reflect the
  command keeps the optimistic command fields alive while refreshing non-command fields (measured temperature, timer
  countdown, clock), eliminating UI flicker. Any matching status frame (or any frame after `0.8 s`) clears the overlay
  immediately.
- Climate `hvac_action` is `off` when paused, `heating` when running with `measured_c < target_c`, and `idle` when
  running at or above target (`measured_c >= target_c`). The `timer` number clamps `< 1 h` remaining (`0 h 1 min`–`0 h
  59 min`) to `1` so it stays within its `1..23 h` range.
- Schedule and sleep-stage edits re-send the other fields as the mat last reported them (the mat takes one frame for
  all of them). They need a known status (`status_unknown` error otherwise).
- Clock: when a status frame's clock differs from HA's local time by more than 120 s (compared modulo 12 h like the vendor
  app) a clock frame `55AA10hhmmCC` is sent, at most once per 10 minutes.
- Frames sent **without** a user action: the query and the clock sync only. Nothing here ever turns heating on by
  itself (reconnect, restore and startup send no heat/start frame). This is covered by tests.

## Resource handling

- One TCP listener for all mats, bound once, closed when the last config entry/flow lets go and on HA stop
  (`async_add_shutdown_job` + `EVENT_HOMEASSISTANT_STOP`, both idempotent).
- Timers (`async_call_later`) and background tasks (`entry.async_create_background_task`) are cancelled on unload.
- BLE: `async_provision` disconnects and stops notifications in `finally`; the connection attempt is bounded (20 s).
- All socket and BLE waits are bounded; slow MQTT consumers are dropped (write buffer > 64 KiB); malformed or oversize
  packets close the session.

## Security notes

- The listener accepts only registered logins; wrong or missing credentials get CONNACK 5 and a close. Passwords are
  never logged; diagnostics redact secrets, SSID, MAC, address and topics.
- MQTT here is plain TCP (the mat's firmware supports a TLS flag, unused). Put the port on a network the mat can reach
  and nothing else needs to; the per-mat password limits who can talk to the mat's topics, not who can see traffic.

## Tests (`/data/home/.cache/kestrel-ha-venv/bin/python -m pytest`)

Real HA harness (`pytest_homeassistant`, HA 2026.12.2). Sockets are real (loopback). Independent test MQTT client and
mat simulator in `tests/fake_mqtt.py`; fake Wi-Fi module behind BLE in `tests/fake_ble.py` (it really connects to the
broker, so the setup hand-over is exercised). Files: `test_protocol`, `test_broker`, `test_device`, `test_config_flow`,
`test_strings`.

## Advanced actions (protocol testing, full access)

- `catmat.send_frame` (`config_entry_id`, `payload` hex or text, `qos` 0/1, optional `topic`): publish any payload to
  the mat. No optimistic state, no checks.
- `catmat.send_at` (`config_entry_id`, `lines`, `wait`): connect over Bluetooth (works while the mat is on Wi-Fi), send
  AT lines to the Wi-Fi module and return the replies (response-only action). Read-only queries: `AT+GMR`,
  `AT+CIPSTAMAC?`, `AT+MQTTSUB?`, `AT+MQTTCONN?`, `AT+CMD?` (the reply is cut off after ~24 entries over Bluetooth).
  Lines like `AT+MQTTSUB=...`, `AT+CWJAP=...`, `AT+RESTORE` change the mat's network settings.
- Debug logging (`custom_components.catmat: debug`) shows every frame (`TX`/`RX` hex) and the MQTT session
  (CONNECT, SUBSCRIBE filters, PUBLISH in/out, PUBACK).

## Verified vs not verified

Verified by tests: frame bytes against the documented layout, parser, broker behaviour against an independent MQTT
client, config/reconfigure flows with every error path, entity behaviour end to end, no actuation on connect, timers
cleaned up, redaction, card registration call, 0.1 → 0.2 entry migration, the not-subscribed repair issue.

**Verified live on Nitin's mat (2026-12-15, module `AT+GMR`: ESP32-C2, bin 1.0.2, IDF 5.3.2, built 2026-09-11):**
Bluetooth setup end to end (Wi-Fi `BEAST_ROUTER`, broker 192.168.1.146:18884, own login), status frames, the mat's
6 s push, MAC reply format `+CIPSTAMAC:"b8:7b:4d:b8:2c:14"`, plain-TCP local broker, QoS 1 PUBACKs, and on the
armed command path: temperature (any integer 27–55 °C is taken, e.g. 29, 31, 33), off and on (`55AA0100`/`0101`,
confirmed on the controller), display unit, clock sync. Mat power cut: reconnects by itself in ~15 s, starts with
heating off, display °C, clock 00:00. No internet attempts from the mat (router flow log).

## Protocol facts and remaining assumptions

1. Status payload is the raw 24 bytes, trailer `BB` (live). Commands end in `CC`. No checksum.
2. The mat pushes status every ~6 s regardless; the post-command query only speeds up confirmation.
3. A 0.15 s gap between frames is safe for the mat. [ASSUMPTION, no problem seen]
4. The module follows ESP-AT escaping (`\"`, `\,`, `\\`) in AT strings. [ASSUMPTION: the live SSID needed none]
5. A whole AT line per BLE write is accepted (live). The module echoes each command before its reply.
6. The reply to `AT+CIPSTAMAC?` is `+CIPSTAMAC:"xx:xx:xx:xx:xx:xx"` (live).
7. The module accepts a non-vendor broker, plain TCP, our client id and username (live). Commands reach the heater
   only after Bluetooth arming in the current session (see above); the status topic is whatever `AT+MQTTPUBSET` set.
8. Clean-session behaviour: after an HA restart or power cut the mat reconnects within ~15 s and re-subscribes every
   topic it was given (`clean=True`, keepalive 120 s), but those restored subscriptions are not armed (live).
9. Status bytes 9/10 are the **remaining** auto-off time, hours and minutes, counting down each minute (live).
10. Unit byte: `00` = °C, `01` = °F (live). Temperatures in the status frame are integer °C either way (live: `0x30`
    = 48 °C shown as 118 °F on the controller).
11. A bare `OK` is not accepted for the subscribe step; a SUBSCRIBE seen by the broker counts instead.
12. Provisioning refuses an empty Wi-Fi password, like the vendor app.
13. Sleep-stage range 27–54 °C, target range 27–55 °C (any integer accepted, live for target).
14. Clock: the mat's clock (bytes 11/12) resets to `00:00` on power-up; a `55AA10hhmmCC` sync while armed sets it and
    it then keeps time (live).
15. The controller's own +/- buttons step through 12 levels (82, 86, 91, 95, 100, 104, 109, 113, 118, 122, 127,
    131 °F); its display shows the **measured** temperature, which flaps by a degree or two.
