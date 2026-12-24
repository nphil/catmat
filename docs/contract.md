# CatMat: integration and card contract

The `catmat` Home Assistant integration (domain `catmat`, `custom_components/catmat/`) exposes one HA device per mat.
The Lovelace card (`custom:catmat-card`, file `custom_components/catmat/www/catmat-card.js`, auto-registered by the
integration) finds every entity of that device through `hass.entities[*].device_id` + `translation_key`.
Both sides MUST keep these keys stable. All entities use `has_entity_name = True`.

| Platform | translation_key | What | Values / units | Category |
|---|---|---|---|---|
| climate | `mat` (entity name = device name) | heating on/off, target and measured temperature | `hvac_modes: [off, heat]`; native °C, `min_temp 27`, `max_temp 55`, step 1; HA converts to °F for imperial users | |
| switch | `fast_heat` | Fast heat: 55 °C, the mat's own boost | on/off; attribute `returns_to`: the target afterwards, integer °C | |
| switch | `sleep_mode` | Sleep: steps down through the four stages, 8 h | on/off | |
| number | `timer` | how long a run lasts, in whole hours rounded **up**. Off: the length of the next manual run. On: hours left | 1–23 h, step 1 | |
| sensor | `timer_remaining` | minutes left in the current run; `unknown` while off; `0` in the last minute | minutes, `device_class: duration` | |
| sensor | `temperature` | the mat's temperature. On: live, steadied. Off: the last true reading, `unknown` when that is too old | temperature, `state_class: measurement`; attribute `measured_at`: ISO time of the reading, `null` while live | |
| switch | `schedule` | schedule on/off | on/off | config |
| time | `schedule_start` | schedule start | HH:MM | config |
| number | `schedule_duration` | schedule length | 1–23 h; `unknown` when never set | config |
| select | `schedule_repeat` | schedule repeat | `once`, `daily` | config |
| number | `sleep_stage_1`…`sleep_stage_4` | Sleep temperatures | 27–54 °C | config |
| select | `display_unit` | unit on the mat's own display | `celsius`, `fahrenheit` | config |
| select | `quick_look` | how often to measure while off, see below; never unavailable | `never` (default), `5_min`, `10_min`, `30_min`, `60_min` | config |
| sensor | `connection` | how the mat is reached, one word | enum, see below | diagnostic |
| sensor | `last_power_cut` | when the mat last lost power | timestamp; attributes `power_back` (ISO time) and `settings_restored` (bool) | diagnostic |
| binary_sensor | `connected` | the mat is talking to Home Assistant right now; never unavailable | connectivity | diagnostic |
| binary_sensor | `controls_ready` | commands reach the heater, proven by an answered status request | on/off | diagnostic |
| button | `refresh` | fresh status, while off with a fresh reading (takes about 3 s); also retries the controls at once | | diagnostic |

`connection` values

| Value | Meaning | Other entities |
|---|---|---|
| `online` | talking, controls work | live |
| `enabling` | talking; the mat is still getting ready to take commands (normally a few seconds after a reconnect) | live |
| `no_controls` | talking, but it has not taken commands for over 90 s; Home Assistant keeps trying | live |
| `reconnecting` | nothing heard for 20 s, or the link just dropped | last values, for at most 2 min |
| `no_wifi` | gone for over 2 min, but its Bluetooth is heard: it has power | `unavailable` |
| `no_power` | gone for over 2 min and Bluetooth is silent too | `unavailable` |
| `offline` | gone, and Home Assistant has no Bluetooth to tell which | `unavailable` |

State rules the card relies on
- **Changes are followed to the mat's answer.** A service call returns once the mat confirmed the change (normally 0.1 to
  0.6 s) and fails with a readable message when it did not within 20 s. The new value shows at once meanwhile. A call made
  while the link is `reconnecting` or `enabling` waits for it inside the same 20 s. A newer change of the same thing
  replaces the older one, whose call then ends without an error.
- **The mat measures only while it is on.** While off it repeats the reading of its last run for hours, so that number is
  never shown. With `quick_look` the integration switches it on for about two seconds at that interval, reads, and
  switches it off. Nobody sees this as heating: `climate` stays `off`, also when a look fails (only a mat that cannot be
  switched off for 40 s is shown as on). Without it the last live reading counts for 15
  minutes after a run. `climate.current_temperature` is always the same as `temperature`.
- `hvac_action`: `off`; `heating` while warming up to the target; `idle` while holding it. The one-degree saw-tooth of the
  mat's own thermostat does not flip it, nor the measured temperature.
- Target, timer, schedule and Sleep temperatures can be changed while the mat is off.
- Turning on `fast_heat` or `sleep_mode` while the mat is off starts the mat in that mode. The two exclude each other.
  When Fast heat ends or is turned off, the target returns to what it was before. When Sleep is turned off, the mat puts
  target and timer back itself.
- After a power cut the integration puts the schedule, the clock and the display unit back. It never starts heating.
- After a Home Assistant restart everything is `unavailable` until the mat's first status (a few seconds).

Card config
```yaml
type: custom:catmat-card
entity: climate.heated_bed   # the climate entity; everything else is discovered from its device
name: Heated bed             # optional override
image: data:image/webp;...   # optional own picture, made by the editor
image_fit: contain           # or cover
too_cold:                    # optional: an automation that warms the mat, and the helpers it reads
  automation: automation.warm_the_cat_bed    # shown as a switch
  below: input_number.cat_bed_too_cold_below # each in its own unit and limits
  temperature: input_number.cat_bed_warm_up_to
  hours: input_number.cat_bed_warm_up_hours
```

## Action `catmat.warm_up`

One run with its own target and length, for automations. Target: the climate entity. Both fields are required, and a
number given as text ("2.0", as helpers have it) is fine.

| Field | Values |
|---|---|
| `temperature` | in Home Assistant's unit, 27 to 55 °C or 81 to 131 °F |
| `hours` | 1 to 23 |

- The mat ends the run itself. Then its usual target and timer come back, also when Home Assistant was away meanwhile.
- A mat that is on is left alone; the call fails with "already on".
- What the user sets during the run wins: a new target stays, a new timer counts for that run only.
- If the scheduled start comes during the run, the mat runs on for the schedule's length, at the usual target.
