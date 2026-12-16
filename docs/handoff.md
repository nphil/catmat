# Handoff: live state and next step

Updated 2026-12-15 (EST).

## Live in Nitin's house
- Router: UniFi policy "Block Cat Heated Bed Internet" (`67f6f3a2-e6b1-4a35-9509-6095475100d8`) blocks the mat's
  inferred Wi-Fi MACs (`b8:7b:4d:b8:2c:14/15/16`) from the internet, logging on. It was added before the mat ever joined
  Wi-Fi. Undo: delete that policy id via the UniFi API (same helper method as the existing cat-fountain rule).
- The mat: never paired with the Syncker app. It is to join Wi-Fi `BEAST_ROUTER` and report to CatMat on HA
  (`192.168.1.146:18884`).

## Approvals Nitin gave (2026-12-15)
Install the integration and restart HA. He runs setup himself from HA (it writes Wi-Fi and server settings to the mat).
One short heat test with him present. Add a "Heated bed" tab to the Cat Care dashboard (`/cat-feeder`).

## Verification checklist for the first live run
1. Setup flow reaches "done"; the router shows the mat's real MAC (`router_clients`). Update the firewall policy if it
   isn't one of the three.
2. First status frame arrives (`binary_sensor` connected on, climate shows target and measured °C).
3. Heat test: set the lowest temperature, turn on, see the controller react, turn off from HA, confirm the controller is
   off.
4. Check the firewall log or flow reports: zero blocked internet attempts from the mat over the following day.
5. Resolve the assumptions in `architecture.md` that the live run settles (status payload form, MAC reply, escaping,
   timer bytes 9/10 meaning, whether status is pushed on change).
