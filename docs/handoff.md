# Handoff: where things stand

Updated 2026-12-24. Details of the owner's installation (addresses, dashboard, router policy) are not in this public
repository but in HomeLabber: `homelabber://docs/homeassistant-heated-cat-bed`.

## Current version

**0.7.1**, installed through the Marketplace. 0.5.0 rebuilt the integration around measured behaviour of the real mat. 0.6.0
shows the bed's temperature while it is off ("Measure while off", 10 minutes in this installation) and has a card built around
that temperature. 0.7.0 adds the action `catmat.warm_up` and the card's "too cold" row and page for an automation that uses it
(the owner's own one is described in HomeLabber). 0.7.1 ends the false flashes of `heat` around a quick look, which made that
automation wait longer; the card is unchanged. [architecture.md](architecture.md) and [card/DESIGN.md](../card/DESIGN.md)
describe both as they are now. Rollback version: v0.7.0 (reads the same entry and the same `.storage/catmat.<entry id>`).

The repository was replaced by a fresh one with a cleaned history on 2026-12-23. Never merge or push a commit from an older
copy: its files carry private details. The hardware addresses in docs and tests are made up on purpose.

## Why it was rebuilt: a week of v0.2 to v0.4 on the real mat (2026-12-15 to 23)

| Found in the history | Cause | Now |
|---|---|---|
| 74 disconnects, noticed after 80 s on average and up to 180 s | only a closed socket counted, and a lost Wi-Fi link does not close it | silence for 20 s counts |
| 101 times every entity `unknown`, dozens of gaps | state was dropped with every connection | last values stay for 2 minutes |
| Buttons dead after a reconnect, Bluetooth needed every time | **the status request itself, sent while the mat was subscribing, made it deaf** | 1.5 s of silence first; 23 of 23 forced reconnects worked at once, without Bluetooth |
| Controls called ready although they were not | the mat's "OK" over Bluetooth was trusted | proven by answered status requests |
| 15,104 flips between heating and idle | every step of the thermostat's one-degree saw-tooth was passed on | steadied (`steady.py`) |
| The nightly run was lost after each power cut | the mat forgets schedule, clock and unit | put back from `memory.py` |
| Temperature 122 or 131 °F after Fast heat | the mat does not return to the old target | target put back, only downwards |
| Timer 255:59, `unknown` in the last minute, 7 h shown as 6 | raw values passed on | cleaned up |
| 84 °F shown for an hour and a half while the bed had cooled to 72 °F | the mat does not measure while off, it repeats its last reading | that number is never shown; a two-second quick look reads the true one |
| `heat` for 9 ms while the bed was off, twice in a morning (0.7.0) | a quick look that failed left the mat on until it was told to stop; an old "on" was sent again after the look | shown as off until it is off; a report that comes again is acknowledged and ignored (`counts.repeats` in the diagnostics) |

## Next step

Nothing is pending. Verified live on 2026-12-23: every control (0.1 to 0.6 s until the mat confirmed it), a change sent during a cut
connection, ten changes at once, Fast heat and Sleep on, off and stopped, card at phone and desktop width, the quick look every 10
minutes, and the too-cold automation from reading to run: it started 2 s after a look, 70 °F became 90 °F in 90 s, and the usual
target and timer were back within a second after the stop. The card's switch, its three numbers and "Open Flow" were pressed live.

0.7.1, live on 2026-12-24, first two hours: all 1,173 new reports were used and all 6 repeats ignored. Three quick looks (77, 72 and
68 °F, the mat on for 1.6 to 4.2 s each) never showed as `heat`. A warm-up ran on through two restarts of Home Assistant, and the
mat confirmed the usual timer 0.4 s after it had ended.

Verified in tests only: putting the settings back after a power cut (after the next real one `sensor.…_last_power_cut` should say
`settings_restored: true`), the usual target coming back when Home Assistant was restarted during a warm-up (in the live run both
targets were the same), a quick look that fails staying hidden, and the schedule taking a warm-up over.

The controller stays closed and on stock firmware. [Closed-case evidence](hardware.md#firmware-dumps--esphome-feasibility):
no verified installer, backup or recovery method. The manufacturer is not an option. What would reopen this is an
independently shared, credential-free image or update package matching **PL45-45 / SK-PetPad-01**, radio `1.0.2(esp32c2)`,
build 2026-09-11, or a Syncker release with real PetPad update support. A generic ESP32-C2 image or another `SK-` model is
no match. Do not repeat the truncated command-list, idle-channel or SYSLOG tests without new evidence.
