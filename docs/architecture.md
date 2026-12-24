# CatMat integration: architecture

Home Assistant custom integration `catmat` for the DiroPet PL45-45 heated cat mat (Bluetooth name `SK-PetPad-01`, stock
firmware). Local only: the mat is told, once over Bluetooth, to join your Wi-Fi and to connect to an MQTT server that runs
**inside Home Assistant**. After that, control and status travel over that one connection. No vendor cloud, no external
MQTT broker, no add-on.

Binding specs: [contract.md](contract.md) (entities and state rules the card relies on),
[wifi-cloud.md](wifi-cloud.md) (what the mat does by itself, commands, status frame), [ble-protocol.md](ble-protocol.md).

## Layout (`custom_components/catmat/`)

| File | Role |
|---|---|
| `protocol.py` | Pure functions, no I/O: frame builders (`55AA..CC`), `parse_status` → `MatStatus`, clock rules, MAC and identity helpers, AT lines and reply matchers. |
| `broker.py` | The embedded MQTT server (`CatMatBroker`, `DeviceLink`, `_Session`): MQTT 3.1.1 and 3.1 subset, only logins registered as `DeviceLink`s. Not a general broker. |
| `shared.py` | One broker per Home Assistant run, counted by config entries and running config flows. The port is global (`PortMismatchError`). |
| `mat.py` | `CatMatDevice`, the runtime model of one mat: is it there, what does it report, did it do what it was told, and what is to be put right. |
| `controls.py` | `Controls`: keeps silent while the mat subscribes, proves that commands reach the heater, and repairs the path. |
| `steady.py` | `Steady`: the shown temperature and "warming up or holding", without the flicker of the mat's own thermostat. |
| `memory.py` | `Memory` on disk (`.storage/catmat.<entry id>`): what the mat forgets in a power cut. |
| `provisioning.py` | The only place that opens a Bluetooth link: setup, and the AT dialogue behind `Controls` and `catmat.send_at`. One link at a time per mat, always released in `finally`. |
| `config_flow.py` | Discovery or pick → confirm → Wi-Fi → broker → progress → entry; reconfigure. |
| `entity.py` and platforms | Push entities (`should_poll = False`), keys and states per `contract.md`. |
| `__init__.py` | Entry setup and removal, the two advanced actions, the card (`/catmat_static/catmat-card.js`). |
| `diagnostics.py` | Download with state, counters and a diary of the last 60 events; secrets, addresses and topics redacted. |
| `www/` | The built card. Source in `card/`. |
| `brand/` | Eight PNGs from `tools/render_brand.py`. |

## The link: reports are the only sign of life

The mat reports by itself every 6 s. A dead Wi-Fi link does not close its TCP connection, so the integration goes by the
reports, not by the socket:

| Silence | What happens |
|---|---|
| 20 s, or the connection closes | `connected` off, `connection` = `reconnecting`. All values stay as they are. |
| 60 s | The connection is closed from this side, so the mat can open a fresh one. |
| 120 s | Values are dropped, entities become `unavailable`, and `connection` says why: `no_wifi` (its Bluetooth is still heard), `no_power` (it was heard before and is not now), `offline` (nothing to tell by). |

Nothing old is shown after a Home Assistant restart: entities stay `unavailable` until the first report.

On a poor link the mat sends a report again (QoS 1, DUP flag) when newer ones have long arrived. `broker.py` acknowledges it
and goes no further: it would undo what the newer ones said, and pass for the answer to a status request. `counts.repeats` in
the diagnostics says how many there were.

## The control path (`controls.py`)

After every connect the mat subscribes to its command topic by itself, in several rounds about a second apart. **A message
sent to it in that time makes it miss its own confirmation.** It then stays connected, reports, acknowledges every message
and obeys none, until it subscribes again. [wifi-cloud.md](wifi-cloud.md#link) has the measurements. Versions up to 0.4 asked
for the status at exactly that moment, and then repaired the damage over Bluetooth. Now:

1. Send nothing until the mat has not subscribed for 1.5 s. Controls work 2 to 3 s after a connect.
2. Ask for the status twice. Two answers within 1.2 s each prove the path. One is not enough, because it could be the
   mat's own report.
3. No answer: close the connection. The mat opens a new one within seconds and starts over. Twice.
4. Still none: `AT+MQTTUNSUB` and `AT+MQTTSUB` over Bluetooth, silence, ask again. Without Bluetooth in range, a new
   connection instead. The pauses between these attempts grow from 1 to 60 s.
5. After 90 s without success `connection` becomes `no_controls` and a Repair issue appears. It keeps trying.
6. Working controls are checked every 10 minutes, and right after a command got no answer.

Only `+MQTTSUB:OK` counts over Bluetooth; `ALREADY SUBSCRIBE` means nothing was renewed. The module says OK before its
SUBSCRIBE has reached the broker, so the silence counts from the later of the two. The first Bluetooth visit also shortens
the module's Wi-Fi retry from 60 to 5 s (`AT+CWRECONNCFG=5,0`, kept by the module) and reads its version. Setup does the
former as well.

## Commands (`mat.py`)

- A change shows at once and is followed until a report confirms it. The call returns then (normally after 0.1 to 0.6 s).
- No matching report within 1 s: a status request. Nothing after another 1.2 s: the path is proven again and the frame is
  sent a second time. After 20 s in all the change is taken back and the call fails with a readable message:
  `not_connected`, `controls_not_ready` or `not_confirmed`.
- While the mat reconnects, a call waits inside the same 20 s. A later call never finds an old command still pending.
- One change per subject (`run`, `target`, `timer`, `schedule`, `stages`, `unit`). A newer one replaces the older, whose
  frame is then not sent any more; so the last word counts, and Stop beats a start that is still under way.
- Fast heat and Sleep start a mat that is off (start frame first). Switching off what is off sends nothing.
- Frames are at least 0.15 s apart, QoS 1. An acknowledgement from the module means nothing; only a report counts.

## What the integration does by itself (`_upkeep`)

One thing at a time, only while the controls work, and **never a start or heat frame**:

| When | What |
|---|---|
| The mat's clock is more than 2 minutes off (24 h; the vendor app overlooks exactly 12 h) | Set it to the nearest minute, at most once a minute. A correction of up to 10 minutes waits if it would step over the schedule's start minute: skipping that minute skips the run, going back over it starts it twice. |
| First report after a power cut: the schedule is blank | Clock first, then the last known schedule, then the display unit. The order matters: the mat's clock restarts at 00:00, where a midnight schedule would start at once. Three refusals end it until the next connect. |
| Fast heat ended, or was stopped | Back to the target from before, if that is lower. The mat itself stays at 50 °C, or at 55 °C after a stop, and then even starts its next run in Fast heat. |
| A warm-up is over | The user's own target and run length back, see below. |

**The warm-up** (`catmat.warm_up`, `async_warm_up`) is one run with its own target and length, made for automations. The
mat keeps both for all later runs, so the user's own ones go to disk first (`memory.usual_target`, `usual_hours`) and come
back at the first report that shows the mat off (`_after_warm_up`). A scheduled start during a warm-up takes the run over
with the schedule's length but the warm-up's target (seen on the real mat), so then the target comes back at once and the
length after the run. The three frames always go out in the order target, timer, start: the call often comes from a quick
look that is about to send its "off", and only a start after that counts.

**The quick look** (`_async_look`) is the one exception to "never a start frame", and only if the user chose an interval in
`select.…_measure_while_off` (default: never), or pressed Refresh. On, a status request every 0.4 s until four reports in a
row agree to one degree, off. The mat corrects the reading of its last run within 0.8 s, and warmth shows only after 8 s
(measured), so the two seconds warm nothing. What keeps it harmless:

- Nobody sees it. The look is a change that shows the mat as off, and when it fails (`_left_on`), the mat is shown as off until
  it is switched off. After 40 s without success it really heats and is shown as on. This matters to automations: "off for 30
  minutes" starts again with every flash of `heat`.
- Not while the mat is on, while something else is under way, or within two minutes of the schedule's start.
- `memory.looking` is on disk before the start frame goes out. If the connection or Home Assistant goes away in between, the
  mat is switched off at the first report afterwards, unless a scheduled run has begun meanwhile.
- A command of the user replaces the look; then nothing is switched off.

A power cut is recognised on the first report of a session: off, a reading of 0, and a clock that counts from midnight and
started after the mat was last heard. It is recorded in `sensor.…_last_power_cut`.

## Readings

- The mat measures only during a run. While off it repeats the last run's value, and starts the next run from it; those are
  not shown. While off the last true reading counts: from the end of a run, or from a quick look (see above).
- At its target the thermostat saws by one degree every 20 to 50 s. A reading one degree off counts after a minute; a
  bigger step, a reading at the target and every reading while warming up count at once.
- `hvac_action`: `heating` from the start until the target is reached, then `idle` until the reading falls 2 °C below it
  or the target changes. The mat does not report its heating element.
- One report at the end of a run carries a timer of 255:59. It is skipped; the next one, 6 s later, is right.
- Entities are written only when something they show has changed.

## Setup (what happens when you add a mat)

1. Bluetooth discovery (`local_name: SK-PetPad*`), or a manual pick.
2. Name, then Wi-Fi name and password (1 to 32 and 1 to 64 bytes, no control characters; `protocol.at_quote` escapes them).
3. Broker address and port: default this machine's LAN address and **18884**. The flow starts or joins the shared broker
   here, so port errors show on the form.
4. The AT dialogue, each step with its own timeout: `AT+CIPSTAMAC?` → register the login → `AT+CWJAP` →
   `AT+MQTTUSERCFG` → `AT+MQTTCONN` → `AT+MQTTSUB` → `AT+MQTTPUBSET` → `AT+CWRECONNCFG=5,0` (best effort).
5. A failure names the step that failed and the last one that worked, and leads back to the Wi-Fi form.
6. On success the entry takes over the mat's live connection from the flow (`CatMatBroker.register`), so the first status
   shows within a second.

Each mat gets its own login: client id and user name `catmat_<wifi mac>`, a random password, topics
`device/<BLE name><mac with colons>/command` and `/status`. The Wi-Fi name and password are sent to the mat and not stored.

**Reconfigure** repeats steps 2 to 4 with the entry's own login, and refuses another mat (`mac_mismatch`) or another port
while a mat is set up. Entries from 0.1.x move to the topic shape above on load.

## Resources and security

- One TCP listener for all mats, closed with the last entry or flow and when Home Assistant stops. Every socket and
  Bluetooth wait is bounded; a client that does not read, or sends malformed or oversize packets, is dropped.
- Timers and background tasks end with the entry.
- Wrong or missing credentials get CONNACK 5. Passwords are never logged. Diagnostics redact secrets, addresses and topics.
- MQTT is plain TCP. The mat's Bluetooth accepts AT lines from anybody in range (docs/hardware.md), including reading its
  MQTT login. The login is good for this one local port only.

## Advanced actions

- `catmat.send_frame` (`config_entry_id`, `payload` as hex or text, `qos`, optional `topic`): publish anything to the mat, unchecked.
- `catmat.send_at` (`config_entry_id`, `lines`, `wait`): AT lines over Bluetooth, returns the replies. Read-only examples:
  `AT+GMR`, `AT+CIPSTAMAC?`, `AT+MQTTSUB?`, `AT+CWRECONNCFG?`. Lines like `AT+CWJAP=…` or `AT+RESTORE` change the mat's network
  settings.
- Debug logging (`custom_components.catmat: debug`) shows every frame and the MQTT session.

## Tests

`/data/home/.cache/kestrel-ha-venv/bin/python -m pytest -q` (Home Assistant 2026.12.2 harness, about 2 minutes). Sockets are
real. `tests/fake_mqtt.py` has an independent MQTT client and `FakeMat`, which behaves as measured on the real one:
deaf when somebody talks to it while it subscribes, wiped by a power cut, stuck at 50 or 55 °C after Fast heat. Its fixture ends
every test with "nobody disturbed it".
`tests/fake_ble.py` is the Wi-Fi module behind the setup dialogue.

| File | Covers |
|---|---|
| `test_protocol`, `test_broker`, `test_steady` | frames and clock rules; the MQTT server; the steadied reading |
| `test_controls` | proving, repairing and health-checking the control path |
| `test_device` | link states, readings, commands with something in the way, entities, lifecycle |
| `test_upkeep` | power cut, clock, Fast heat; each test ends with "no start frame was sent" |
| `test_config_flow`, `test_strings` | setup and reconfigure with every error; texts and icons for every key |
