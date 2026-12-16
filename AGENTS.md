# CatMat — agent guide

Home Assistant integration `catmat` + Lovelace card `custom:catmat-card` for Nitin's DiroPet PL45-45 heated cat bed
(BLE `SK-PetPad-01`, address `B8:7B:4D:B8:2C:16`, stock firmware, vendor app Syncker `com.syncker.sd` 1.4.1).
Repo: GitHub `nphil/catmat` only (Nitin: no forge repo/builds for this project).

## Read first
1. `docs/architecture.md`: setup and runtime design, safety rules, the list of unverified protocol assumptions.
2. `docs/wifi-cloud.md` (§1.2 AT provisioning, §2.4 commands, §2.5 status frame, §2.7 value semantics) and
   `docs/ble-protocol.md`: protocol facts with decompile evidence (function + address).
3. `docs/hardware.md`: chips (one ESP32-C2 for Wi-Fi+BLE, separate heater MCU on 9600-baud UART), AT surface, security notes.
4. `docs/contract.md`: entity translation keys the card depends on. Change both sides together.
5. `card/DESIGN.md`: the card's design (Lucent v2 via `lucent-ha` v0.1.1, prefix `catmat`).
6. `docs/handoff.md`: what is live in Nitin's house right now, and the next step.

## Layout
| Path | What |
|---|---|
| `custom_components/catmat/` | Integration: `protocol.py` (frames), `broker.py` (embedded MQTT server, port 18884), `mat.py` (device model), `provisioning.py` + `config_flow.py` (BLE setup), platforms, `brand/`, `www/catmat-card.js` (built card) |
| `card/` | Card source (TypeScript, esbuild). `npm ci && npm run build` writes `custom_components/catmat/www/catmat-card.js`. `card/dev/` has a mock-hass harness, screenshot (`shots.mjs`), contrast and interaction scripts. Shots go to `card/shots/` (git-ignored). |
| `tests/` | pytest-homeassistant suite with a fake mat (`fake_mqtt.py`) and fake BLE (`fake_ble.py`) |
| `tools/render_brand.py` | Regenerates `brand/*.png` |
| `apk/` | PRIVATE, git-ignored: Syncker APK, Blutter/jadx output. Never commit or upload. |

## Commands
```bash
/data/home/.cache/kestrel-ha-venv/bin/python -m pytest -q      # HA 2026.12.2 harness, ~45 s
cd card && npm ci && npm run build && npm test                  # card bundle + unit tests
```

## Rules
- Never send heat/start frames except on an explicit user action. No actuation on startup, reconnect or restore. The only
  automatic frames are the status query `55AA070000CC` and the clock sync `55AA10hhmmCC`.
- Don't connect to the real mat or re-provision it without Nitin's approval for that step. The physical controller and the
  Syncker app are the recovery path.
- The mat must stay blocked from the internet: UniFi policy "Block Cat Heated Bed Internet"
  (`67f6f3a2-e6b1-4a35-9509-6095475100d8`, MACs `b8:7b:4d:b8:2c:14/15/16`, logging on). If the mat's real Wi-Fi MAC
  differs, update that policy.
- Keep the vendor's hard-coded MQTT credentials out of the repo (docs say "<vendor user>/<vendor password>").
- Docs change in the same commit as behaviour.
