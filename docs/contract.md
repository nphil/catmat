# CatMat — integration ⇄ card contract

The `catmat` Home Assistant integration (domain `catmat`, `custom_components/catmat/`) exposes one HA device per mat.
The Lovelace card (`custom:catmat-card`, file `custom_components/catmat/www/catmat-card.js`, auto-registered by the
integration) finds every entity of that device through `hass.entities[*].device_id` + `translation_key`.
Both sides MUST keep these keys stable. All entities use `has_entity_name = True`.

| Platform | translation_key | What | Values / units | Category |
|---|---|---|---|---|
| climate | `mat` (entity name = device name) | heating on/off + target + measured temp | `hvac_modes: [off, heat]`; native °C, `min_temp 27`, `max_temp 55`, `target_temperature_step 1`; `current_temperature` = measured (status byte 5); HA converts to °F for imperial users | — |
| switch | `fast_heat` | Fast-Heat mode toggle (`55AA04`) | on/off | — |
| switch | `sleep_mode` | Sleep mode toggle (`55AA06`) | on/off | — |
| number | `timer` | auto-off timer (`55AA05` sets it); shows the whole hours **remaining** (status byte 9 counts down; `< 1 h` remaining clamps to `1`) | 1–23 h, step 1 | — |
| sensor | `timer_remaining` | remaining auto-off time (status bytes 9:10, live-verified countdown) | minutes, `device_class: duration`; `unknown` when not reported | — |
| switch | `schedule` | schedule enabled (`55AA08` E byte) | on/off | config |
| time | `schedule_start` | schedule start time | HH:MM | config |
| number | `schedule_duration` | schedule length | 1–23 h | config |
| select | `schedule_repeat` | schedule repeat | options `once`, `daily` | config |
| number | `sleep_stage_1`…`sleep_stage_4` | Sleep-mode stage temperatures (`55AA11`) | 27–54 °C | config |
| select | `display_unit` | unit shown on the mat's own controller (`55AA03`) | `celsius`, `fahrenheit` | config |
| binary_sensor | `connected` | mat's MQTT session to HA is open | connectivity | diagnostic |
| binary_sensor | `controls_ready` | commands reach the heater: the Wi-Fi module was armed over Bluetooth after the current connect | on/off | diagnostic |
| button | `refresh` | ask the mat for fresh status (`55AA07`) | — | diagnostic |

State rules the card relies on
- Every entity is `unavailable` while the mat is not connected. Never show stale values as live: when `connected` is off,
  the card shows an offline state and disables controls.
- Commands update state optimistically for at most 3 s; an in-flight non-matching status frame within 0.8 s refreshes
  non-command fields without flickering the optimistic value, and a matching frame (or any frame after 0.8 s) replaces
  it with truth.
- `controls_ready` off while `connected` is on means commands are not reaching the heater yet (arming over
  Bluetooth runs automatically after each reconnect, and also triggers automatically if 2 post-command status frames
  fail to confirm a command). The card shows a quiet "Enabling controls…" banner with Retry; it must not hide live
  status.
- `climate.hvac_action` is `heating` when on and `current_temperature < temperature`, `idle` when on and
  `current_temperature >= temperature`, and `off` when paused (inferred from running + temperatures; the mat reports no
  separate "element energised" bit).

Card config
```yaml
type: custom:catmat-card
entity: climate.heated_bed   # the climate entity; everything else is discovered from its device
name: Heated bed             # optional override
```
