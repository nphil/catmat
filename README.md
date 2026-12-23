# CatMat

Local Home Assistant control for the **DiroPet PL45-45 heated cat bed** (18 × 18 in, sold with the *Syncker* app,
Bluetooth name `SK-PetPad-01`). No vendor cloud, no account, no app, no MQTT add-on: the mat talks only to Home Assistant.

> Status: working on one real unit (Wi-Fi module firmware 1.0.2). Everything below was tested on it.
>
> Bluetooth is needed for setup. After that everything runs over Wi-Fi; CatMat uses Bluetooth only as a second way in when
> the mat does not listen.

## How it works

1. **Setup, once, over Bluetooth.** Home Assistant discovers the mat (via a Bluetooth adapter or an ESPHome Bluetooth
   proxy). You enter your 2.4 GHz Wi-Fi name and password. CatMat tells the mat to join that Wi-Fi and to report to a
   small message server that CatMat runs **inside Home Assistant** (port `18884`), with its own per-mat login.
   Your Wi-Fi password is sent to the mat and not stored.
2. **Daily use, over Wi-Fi.** All controls and live status use that one local connection. The mat reports every 6 seconds,
   and Home Assistant notices within 20 seconds when it stops. A short Wi-Fi drop leaves no gaps in your history.

**Every change is checked.** A control is only "done" when the mat reports the new value, normally within half a second. If
it does not, CatMat repairs the connection, tries once more, and otherwise tells you.

**After a power cut** the mat forgets its schedule, clock and display unit. CatMat puts them back. It never starts heating
by itself.

The mat's own firmware is unchanged. The physical controller keeps working, and the vendor app can always set the mat
up again. Recommended: block the mat from the internet on your router; it does not need it.

## Install

Add this repository to the Home Assistant Marketplace (HACS) as a custom integration, install **CatMat**, restart,
then accept the discovered "SK-PetPad" device under **Settings → Devices & services**.

## What you get

| Entity | What it does |
|---|---|
| Climate (the mat) | On/off, target 27–55 °C (81–131 °F), measured temperature. The target can be set while the mat is off. |
| Fast heat, Sleep mode | The mat's two heating modes. They start the mat if it is off; after Fast heat your own target returns. |
| Timer, Timer remaining | Auto-off after 1–23 h, and the minutes left |
| Temperature | The mat's temperature, with long-term statistics |
| Measure while off | The mat measures only while it is on. Choose an interval, and CatMat switches it on for two seconds, reads the temperature and switches it off again. Off by default. |
| Schedule | Start time, length, once or every day, on/off |
| Sleep stages 1–4 | Temperatures the Sleep mode steps through |
| Display unit | °C or °F on the mat's own controller |
| Connection | Online, reconnecting, off Wi-Fi, no power, or controls blocked |
| Last power cut | When, and whether the settings were put back |

**For automations** there is the action `catmat.warm_up`: one run at a temperature for a number of hours. Afterwards the mat
is off and the target and timer you normally use are back.

Advanced actions: `catmat.send_frame` (send any frame) and `catmat.send_at` (talk to the mat's Wi-Fi module over
Bluetooth); see [docs/architecture.md](docs/architecture.md#advanced-actions).

Card: `custom:catmat-card` is registered automatically.

```yaml
type: custom:catmat-card
entity: climate.heated_bed
```

The big number is the bed's temperature now, or its last reading with the time. Drag the thumb or tap the ring to set a target, or hold −/+ for single degrees. Below are the last 24 hours as a temperature curve; slide along it to read a moment. Tap the schedule row or the gear for schedule, Sleep temperatures and settings. The visual card editor also takes a picture of your own.

### Warm the bed when it gets too cold

1. Set **Measure while off** (gear → Bed) to 10 minutes. The mat has no idea how cold it is while it is off.
2. Create three number helpers (Settings → Devices & services → Helpers): the limit, the temperature and the hours.
3. Create this automation, with your own entity names:

```yaml
alias: Warm the cat bed when it gets too cold
triggers:
  - alias: The bed was measured
    trigger: state
    entity_id: sensor.heated_bed_temperature
    attribute: measured_at
conditions:
  - alias: It is colder than your limit
    condition: numeric_state
    entity_id: sensor.heated_bed_temperature
    below: input_number.cat_bed_too_cold_below
  - alias: The bed has been off for 30 minutes
    condition: state
    entity_id: climate.heated_bed
    state: "off"
    for: { minutes: 30 }
actions:
  - alias: Warm the bed for a while
    action: catmat.warm_up
    target: { entity_id: climate.heated_bed }
    data:
      temperature: "{{ states('input_number.cat_bed_warm_up_to') | float }}"
      hours: "{{ states('input_number.cat_bed_warm_up_hours') | int }}"
```

4. Name the four in the card's editor under **If it gets too cold**. The card then shows the rule, switches it on and off,
   and changes its numbers.

A bed on the floor is often several degrees colder than the room, so start with a low limit and see how often it comes on.

## Docs

- [docs/architecture.md](docs/architecture.md): how setup and runtime work, safety rules, assumptions
- [docs/wifi-cloud.md](docs/wifi-cloud.md): the mat's Wi-Fi/MQTT protocol (commands, status frame, value meanings)
- [docs/ble-protocol.md](docs/ble-protocol.md): the Bluetooth setup protocol
- [docs/hardware.md](docs/hardware.md): what is inside (chips, firmware versions, security notes)
- [docs/contract.md](docs/contract.md): entities the card relies on
- [card/DESIGN.md](card/DESIGN.md): the card's design

The protocol was worked out from the vendor app for interoperability with hardware the author owns.
