# Handoff: live state and next step

Updated 2026-12-16 01:05 EST.

## Live in Nitin's house
- Mat: entry "Dining Room Heated Cat Mat" (`climate.dining_room_heated_cat_mat`), Wi-Fi `BEAST_ROUTER`, IP
  192.168.1.57, Wi-Fi MAC `b8:7b:4d:b8:2c:14`, reporting to CatMat on HA `192.168.1.146:18884`.
- Release **v0.3.0** (`nphil/catmat`):
  - **Integration:** `TCP_NODELAY` on broker sockets; fast early-return BLE arming (`~1–2 s` instead of `10 s`); `1.5 s` settle delay + progressive retry schedule `(5, 10, 20, 30, 60)` s with immediate Retry wake-up; tracked arming task cancelled cleanly on disconnect/stop; `0.5 s` post-command query & `0.15 s` command gap; `0.8 s` stale-status grace eliminating in-flight UI flicker; silent un-arm self-heal after 2 unconfirmed status frames (never re-sends heat/user commands); honest `hvac_action` (`heating` / `idle` / `off`); `< 1 h` timer clamped to `1`.
  - **Card (`catmat-card.js`, 43.9 KiB gzip):** Lucent + Impeccable polish — wide top-spanning header with status pill (Heating / Holding / Cooling / Fast heat / Sleep / Off / Offline), vibrant burnt-ember light-theme accent, paired Auto-off row with countdown, `controls_ready` "Enabling controls…" banner with 1-tap Retry, instant dial drag-release commit, touch ergonomics (`touch-action: none` on dial, `manipulation` on taps, `52 px` dial grip, `≥ 48 px` targets), verified across 360–1000 px + 200% text in all 4 themes.
- Router: UniFi policy "Block Cat Heated Bed Internet" (`67f6f3a2-e6b1-4a35-9509-6095475100d8`) blocks the mat's MAC
  `b8:7b:4d:b8:2c:14` (plus :15/:16) from the internet, logging on.
- Hardware / firmware finding (2026-12-16): read-only AT/BLE/TCP probes confirmed the vendor ESP32-C2 build `1.0.2`
  compiles out OTA (`AT+CIUPDATE`, `AT+CIPFWVER`, `AT+USEROTA`), flash/FS/register commands, HTTP/TCP sockets, and has
  zero open TCP ports. No wireless dump/ESPHome path exists without opening the inline controller (2 screws, 4 wires).
- Dashboard: Cat Care (`/cat-feeder`) has the "Heated bed" tab (`heated-bed`): `custom:catmat-card` plus 24 h history graphs.
- HA restart coordination rule (agreed across CatMat, Zigbee Sensor Latency Diagnostics, and Aqara FP400 Dashboard chats):
  announce any HA restart via `send_to_chat`, wait 3 minutes, and batch pending changes.

## Next steps
1. After HA restarts and loads **v0.3.0**, verify `binary_sensor.dining_room_heated_cat_mat_controls_ready` turns `on` by itself and test the polished card live on desktop and mobile widths.
2. Optional: if Nitin decides to open the inline controller later, take board photos to identify the heater MCU and wire UART0 + GPIO9 for a read-only ESP32-C2 flash dump and ESPHome port.
