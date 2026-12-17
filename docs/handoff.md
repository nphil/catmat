# Handoff: live state and next step

Updated 2026-12-16 22:38 EST.

## Live in Nitin's house
- Mat: entry "Dining Room Heated Cat Mat" (`climate.dining_room_heated_cat_mat`), Wi-Fi `BEAST_ROUTER`, IP
  192.168.1.57, Wi-Fi MAC `b8:7b:4d:b8:2c:14`, reporting to CatMat on HA `192.168.1.146:18884`.
- Release **[v0.4.0](https://github.com/nphil/catmat/releases/tag/v0.4.0)** (`42b089f`, installed through Marketplace, loaded after the Core restart):
  - **Integration:** `TCP_NODELAY` on broker sockets; fast early-return BLE arming (`~1–2 s` instead of `10 s`); `1.5 s` settle delay + progressive retry schedule `(5, 10, 20, 30, 60)` s with immediate Retry wake-up; tracked arming task cancelled cleanly on disconnect/stop; `0.5 s` post-command query & `0.15 s` command gap; `0.8 s` stale-status grace eliminating in-flight UI flicker; silent un-arm self-heal after 2 unconfirmed status frames (never re-sends heat/user commands); honest `hvac_action` (`heating` / `idle` / `off`); `< 1 h` timer clamped to `1`.
  - **[Card](../card/DESIGN.md) (47.7 KiB gzip):** the animated bed sits inside the dial. Power is in the header, the dial previews until release, and the schedule row opens settings. Companion receives light haptic events. No dashboard migration or firmware change. The live dashboard loaded `/catmat_static/catmat-card.js?v=0.4.0` at 390 and 1280 px; its SHA-256 matched the release bundle. The rollback version is v0.3.0.
- Router: UniFi policy "Block Cat Heated Bed Internet" (`67f6f3a2-e6b1-4a35-9509-6095475100d8`) blocks the mat's MAC
  `b8:7b:4d:b8:2c:14` (plus :15/:16) from the internet, logging on.
- Hardware / firmware finding (2026-12-16): read-only AT/BLE/TCP probes confirmed the vendor ESP32-C2 build `1.0.2`
  compiles out OTA (`AT+CIUPDATE`, `AT+CIPFWVER`, `AT+USEROTA`), flash/FS/register commands, HTTP/TCP sockets, and has
  zero open TCP ports. No wireless dump/ESPHome path exists without opening the inline controller (2 screws, 4 wires).
- Dashboard: Cat Care (`/cat-feeder`) has the "Heated bed" tab (`heated-bed`): `custom:catmat-card` plus 24 h history graphs.
- Coordinate a Core restart with **currently active** Cody sessions only. Check `list_sessions` before `send_to_chat`; do not wake idle chats. Allow at least three minutes for conflicts and shared changes. Recheck master bed occupancy immediately before restarting; proceed only if empty.

## Next step
No CatMat restart or dashboard edit is pending. The real mat reconnected and controls became ready automatically after the v0.4.0 restart. Keep local control on stock firmware.
