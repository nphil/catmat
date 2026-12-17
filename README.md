# CatMat

Local Home Assistant control for the **DiroPet PL45-45 heated cat bed** (18 × 18 in, sold with the *Syncker* app,
Bluetooth name `SK-PetPad-01`). No vendor cloud, no account, no app, no MQTT add-on: the mat talks only to Home Assistant.

> Status: working on one real unit (Wi-Fi module firmware 1.0.2): setup, live status, temperature, on/off and display
> unit verified on the mat. See [docs/architecture.md](docs/architecture.md) for what is proven and what is not yet.
>
> The mat's Wi-Fi module only passes commands to the heater after a short Bluetooth step each time it reconnects.
> CatMat does that automatically (a Bluetooth adapter or ESPHome Bluetooth proxy must be in range); the diagnostic
> "Controls ready" sensor shows it worked, and a Repair issue appears if it could not.

## How it works

1. **Setup, once, over Bluetooth.** Home Assistant discovers the mat (via a Bluetooth adapter or an ESPHome Bluetooth
   proxy). You enter your 2.4 GHz Wi-Fi name and password. CatMat tells the mat to join that Wi-Fi and to report to a
   small message server that CatMat runs **inside Home Assistant** (port `18884`), with its own per-mat login.
   Your Wi-Fi password is sent to the mat and not stored.
2. **Daily use, over Wi-Fi.** All controls and live status use that one local connection. Home Assistant sees the mat
   go offline the moment its connection drops. After each reconnect CatMat repeats one Bluetooth step that the mat's
   Wi-Fi module needs before it passes commands on.

The mat's own firmware is unchanged. The physical controller keeps working, and the vendor app can always set the mat
up again. Recommended: block the mat from the internet on your router; it does not need it.

## Install

Add this repository to the Home Assistant Marketplace (HACS) as a custom integration, install **CatMat**, restart,
then accept the discovered "SK-PetPad" device under **Settings → Devices & services**.

## What you get

| Entity | What it does |
|---|---|
| Climate (the mat) | On/off and target temperature 27–55 °C (81–131 °F), measured temperature |
| Fast heat, Sleep mode | The mat's two heating modes |
| Timer | Auto-off after 1–23 h, plus time left |
| Schedule | Start time, length, once or every day, on/off |
| Sleep stages 1–4 | Temperatures the Sleep mode steps through |
| Display unit | °C or °F on the mat's own controller |
| Connected | Whether the mat is online |

Advanced actions: `catmat.send_frame` (send any frame) and `catmat.send_at` (talk to the mat's Wi-Fi module over
Bluetooth); see [docs/architecture.md](docs/architecture.md#advanced-actions-protocol-testing-full-access).

Card: `custom:catmat-card` is registered automatically.

```yaml
type: custom:catmat-card
entity: climate.heated_bed
```

The dial surrounds the live mat illustration. Drag the thumb or tap the ring to set a target, or hold −/+ for precise steps. The current temperature is next to the status. Power is separate in the header. Tap the schedule row or gear to edit the schedule and sleep settings. You can also add a picture in the visual card editor.

## Docs

- [docs/architecture.md](docs/architecture.md): how setup and runtime work, safety rules, assumptions
- [docs/wifi-cloud.md](docs/wifi-cloud.md): the mat's Wi-Fi/MQTT protocol (commands, status frame, value meanings)
- [docs/ble-protocol.md](docs/ble-protocol.md): the Bluetooth setup protocol
- [docs/hardware.md](docs/hardware.md): what is inside (chips, firmware versions, security notes)
- [docs/contract.md](docs/contract.md): entities the card relies on
- [card/DESIGN.md](card/DESIGN.md): the card's design

The protocol was worked out from the vendor app for interoperability with hardware the author owns.
