# Handoff: live state and next step

Updated 2026-12-15 23:30 EST.

## Live in Nitin's house
- Mat: entry "Dining Room Heated Cat Mat" (`climate.dining_room_heated_cat_mat`), Wi-Fi `BEAST_ROUTER`, IP
  192.168.1.57, Wi-Fi MAC `b8:7b:4d:b8:2c:14`, reporting to CatMat on HA `192.168.1.146:18884`. Set up with 0.1.0;
  migrated to vendor-shaped topics in 0.2.0; 0.2.1 arms the command path over Bluetooth after every reconnect (see
  architecture.md, "Arming the command path"). The mat is subscribed to both `catmat/...` and `device/...` topics.
- Left heating at 104 °F (40 °C), display °F, at Nitin's request after the heat test.
- Router: UniFi policy "Block Cat Heated Bed Internet" (`67f6f3a2-e6b1-4a35-9509-6095475100d8`) blocks the mat's MAC
  `b8:7b:4d:b8:2c:14` (plus :15/:16) from the internet, logging on. Flow log showed zero internet attempts.
- Dashboard: Cat Care (`/cat-feeder`) has a "Heated bed" tab (`heated-bed`): the CatMat card plus 24 h history graphs.
- `custom_components.catmat` logger was set to debug for testing; it resets on HA restart.

## Verified live
Setup over Bluetooth; status every 6 s; temperature (any integer 27–55 °C), off/on (controller confirmed), display
unit, clock sync — once the command path is armed; power cut → reconnect in ~15 s. Card renders live in Nitin's theme at desktop and phone width, no overflow.

## Next steps
1. Confirm in the field that arming succeeds after HA restarts and power cuts (`binary_sensor..._controls_ready` on,
   no `commands_not_armed` Repair issue).
2. Optional: schedule, sleep-stage, fast-heat and sleep-mode frames have not been exercised live yet.
