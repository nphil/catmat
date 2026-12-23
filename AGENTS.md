# CatMat — agent guide

Home Assistant integration `catmat` + Lovelace card `custom:catmat-card` for the DiroPet PL45-45 heated cat bed
(BLE `SK-PetPad-01`, stock firmware, vendor app Syncker `com.syncker.sd` 1.4.1).
Repo: GitHub `nphil/catmat` only (no forge repo or builds for this project). **It is public:** no names, Wi-Fi names, addresses
or other details of the owner's home, also not in commit messages, release texts or pictures: check before every commit and
release. Those details live in HomeLabber's docs (`homelabber://docs/homeassistant-heated-cat-bed`). Hardware addresses in docs
and tests are made up (`00:00:5e:00:53:xx`); keep it that way. Never merge or push commits from a copy older than 2026-12-23.

## Read first
1. `docs/architecture.md`: setup and runtime design, and what the integration does by itself.
2. `docs/wifi-cloud.md` (live results first: what the mat does by itself; §1.2 AT provisioning, §2.4 commands, §2.5 status frame) and
   `docs/ble-protocol.md`: protocol facts with decompile evidence (function + address).
3. `docs/hardware.md`: chips (one ESP32-C2 for Wi-Fi+BLE, separate heater MCU on 9600-baud UART), AT surface, security notes.
4. `docs/contract.md`: entity keys and state rules the card depends on. Change both sides together.
5. `card/DESIGN.md`: the card's design (Lucent v2 via `lucent-ha` v0.2.0, prefix `catmat`).
6. `docs/handoff.md`: current version, what was verified how, and the next step.

## Layout
| Path | What |
|---|---|
| `custom_components/catmat/` | Integration: `protocol.py` (frames), `broker.py` (embedded MQTT server, port 18884), `mat.py` (device model, commands, upkeep), `controls.py` (proves and repairs the command path), `steady.py` (readings), `memory.py` (what survives a power cut), `provisioning.py` + `config_flow.py` (BLE setup), platforms, `brand/`, `www/catmat-card.js` (built card) |
| `card/` | Card source (TypeScript, Lit, `lucent-ha`). `src/core/` has the logic without DOM, `src/ui/` the parts on screen. `npm ci && npm run build` writes `custom_components/catmat/www/catmat-card.js`. `card/dev/` is a test page with a pretend bed (`npm run dev`, `npm run shots`, `npm run test:browser`). Shots go to `card/shots/` (git-ignored). |
| `tests/` | pytest-homeassistant suite with a fake mat that behaves as measured on the real one (`fake_mqtt.py`) and a fake Wi-Fi module behind BLE (`fake_ble.py`) |
| `tools/render_brand.py` | Regenerates `brand/*.png` |
| `apk/` | PRIVATE, git-ignored: Syncker APK, Blutter/jadx output. Never commit or upload. |

## Commands
```bash
/data/home/.cache/kestrel-ha-venv/bin/python -m pytest -q      # HA 2026.12.2 harness, ~2 min
cd card && npm ci && npm run typecheck && npm test && npm run build   # card: types, unit tests, bundle
```

## Rules
- **Never send a start or heat frame except on an explicit user action.** No actuation on startup, reconnect or restore. By
  itself the integration sends only: the status request `55AA070000CC`, the clock `55AA10hhmmCC`, the user's own schedule
  and display unit after a power cut, the user's own **lower** target after Fast heat, and the user's own target and run length
  after a warm-up. `tests/test_upkeep.py` and `tests/test_warm_up.py` guard this.
  The one exception is the two-second look at the temperature, off by default and chosen by the user (`tests/test_looks.py`).
- Never send a schedule while the mat's clock is wrong (after a power cut it restarts at 00:00).
- A PUBACK proves nothing. A command worked when a report shows it.
- Don't connect to the real mat or re-provision it without the owner's approval for that step. The physical controller and the
  Syncker app are the recovery path.
- The mat must stay blocked from the internet (router policy, see the HomeLabber page).
- Keep the vendor's hard-coded MQTT credentials out of the repo (docs say "<vendor user>/<vendor password>").
- Docs change in the same commit as behaviour.
