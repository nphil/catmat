# Handoff: live state and next step

Updated 2026-12-15 23:30 EST.

## Live in the owner's house
- Mat: entry "Dining Room Heated Cat Mat" (`climate.dining_room_heated_cat_mat`), Wi-Fi `HomeNet`, IP
  192.168.1.20, Wi-Fi MAC `00:00:5e:00:53:14`, reporting to CatMat on HA `192.168.1.10:18884`. Set up with 0.1.0
  (old `catmat/...` topic); during debugging it was also subscribed over Bluetooth to the vendor-shaped topic
  `device/SK-PetPad-0100:00:5e:00:53:14/command`, which is what 0.2.0 uses. If that subscription is lost (e.g. after a
  power cut), HA shows a Repair issue; fix with Reconfigure.
- Left heating at 104 °F (40 °C), display °F, at the owner's request after the heat test.
- Router: UniFi policy "Block Cat Heated Bed Internet" (`<policy id>`) blocks the mat's MAC
  `00:00:5e:00:53:14` (plus :15/:16) from the internet, logging on. Flow log showed zero internet attempts.
- Dashboard: Cat Care (`/cat-feeder`) has a "Heated bed" tab (`heated-bed`): the CatMat card plus 24 h history graphs.
- `custom_components.catmat` logger was set to debug for testing; it resets on HA restart.

## Verified live
Setup over Bluetooth; status every 6 s; temperature (any integer 27–55 °C), off/on (controller confirmed), display
unit — all on the vendor-shaped topic. Card renders live in the owner's theme at desktop and phone width, no overflow.

## Next steps
1. After a mat power cycle, confirm it re-subscribes to the vendor topic (no Repair issue). If not, run Reconfigure
   once (re-provisions with 0.2.0 topics).
2. Watch whether the mat clock (status bytes 11/12) follows HA once a sync arrives on the right topic.
3. Optional: schedule and sleep-stage frames have not been exercised live yet.
