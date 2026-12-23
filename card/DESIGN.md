# CatMat card: design and build notes

`custom:catmat-card` is the Home Assistant card for one DiroPet PL45-45 heated cat bed, in the Lucent design
language. It is built on `lucent-ha` v0.2.0 (element prefix `catmat-lu-*`). The integration serves the built module at
`/catmat_static/catmat-card.js`. Config: `entity: climate.<mat>` (required), `name`, and `image` / `image_fit` for an
own picture.

## What is on the face

Top to bottom on a phone:

1. **Name and settings** (the gear opens the sheet).
2. **The dial**: a 222° arc around the bed and its controller, the target number, minus and plus.
3. **One headline and one line** that say what the bed is doing (`src/core/words.ts` is the only place with these
   texts).
4. **One main button**: "Warm the bed" (primary) or "Turn off" (quiet). It turns quiet when the schedule starts
   within the hour. Gone when the bed cannot be reached.
5. **Fast heat and Sleep**: two independent pressed tiles, each with one line saying what it does.
6. **How long** (1 to 23 h). While on, the label reads "Off at 7:20 PM": the only place the end time is said. The
   bed counts whole minutes down (0 during the last), so the end is one minute after the count; the shown time only
   moves when a new report differs by more than a minute.
7. **Schedule row**, opens the sheet's Schedule tab.
8. **Last 24 hours**: a strip that can be dragged; the line under it tells the moment under the finger.

Layout follows the card's own width: one column; from 560 px the dial sits beside the words and controls with the
strip across the bottom; from 980 px three columns (dial, words and strip, controls), where the strip grows to fill
the middle column (56 to 150 px). Sections view: 12 columns, minimum 6, automatic rows.

### Headlines

| Bed | Headline | Line |
| --- | --- | --- |
| Off | Off | next scheduled start, or a missed start after a power cut, or "Runs for N h when you start it" |
| Just on / rising | Warming up | "84°F now, ready in about 2 min" |
| Holding | Warm | "100°F now", or "Holding 100°F" without a reading |
| Above target | Cooling to X | "104°F now" |
| Fast heat | Fast heat | "113°F now, then back to 100°F", or "On its way to 131°F" |
| Sleep | Sleep | "104°F now, cooler in steps" |
| Trouble | Reconnecting / Off Wi-Fi / No power / Not connected | what to check |

"Warming up" shows only when the target is more than 1.5 °C above the reading, because the thermostat swings about a
degree while holding.

### Connection states

| `connection` | Card |
| --- | --- |
| `online` | normal |
| `enabling` | normal, buttons stay live; after 15 s a "Still getting the buttons ready" notice with Try again |
| `no_controls` | readings stay, buttons disabled, notice with Try again |
| `reconnecting` | last values, picture and headline softened |
| `no_wifi`, `no_power`, `offline` | picture grey, no number, no main button and no how-long row (the card gets shorter), unknown values not guessed |

Buttons also stay disabled while the climate entity has no value (just after a Home Assistant restart).

Older integrations without some entities: those parts are left out.

## Dial and touch

- Drag from the grip (56 px) or the arc; grabbing the grip off-centre does not make the value jump. The finger is
  followed once per frame, the number steps in whole device degrees, and **one** call is sent on release. A cancelled
  touch puts the old target back.
- The centre of the dial, minus, plus and the strip let a vertical swipe scroll the page. The open bottom of the arc
  holds the nearer end.
- **Scrolling never changes the temperature** (it is a heater): a finger on the arc only sets it by a tap or a
  sideways drag, and a vertical swipe scrolls. The grip stays a direct handle in every direction.
- Minus and plus: one press is one degree; held, they repeat after 350 ms then every 100 ms. Presses are sent once,
  400 ms after the last one. Keyboard: arrows 1 step, Page keys 5, Home/End the limits.
- The solid arc runs to the measured temperature, the hollow part from there to the target.
- Changes show at once and follow the bed's answer (`Ops` from lucent-ha): busy while waiting, put back with a line
  under the control when the bed refuses or stays silent.
- Light haptics, at least 60 ms apart while dragging.

The device works in whole °C (27 to 55). Calls use Home Assistant's unit. In °F one step is still one device degree.

## Settings sheet

Tabs: **Schedule** (use it, start time, how long, every day or once, one plain sentence), **Sleep** (a four-step
staircase and a minus/plus row per step), **Bed** (the controller's own °F/°C, connection, last power cut, Check now).
HA's unit setting decides what the card shows; the Bed tab's unit only changes the controller.

## Picture, colour, motion

- The bed and controller are one inline SVG (`src/ui/picture.ts`) in the device's real colours. The controller's green
  digits show temperature and hours and are dark when off. Glow strength follows the measured temperature; heat ripples
  appear only while warming.
- Heat colour comes from the theme (`--state-climate-heat-color`), mixed toward the text colour where it marks
  something, so arc and thumb keep 3:1 in light themes. Dimming for bad connections never lowers text or arc.
- An own picture (card editor) is trimmed, scaled to 512 px and stored as a WebP data URI in the dashboard config.
- **At rest nothing moves**: no running animation and only one 60 s clock, which stops when the card is off screen.
  Reduced motion removes the rest.

## Known limits

- "Then back to X" after Fast heat comes from the Fast heat switch's `returns_to` attribute. Without it (older
  integration, or unknown) the card uses the last target it saw with Fast heat off, and a card opened during Fast heat
  says "On its way to 131°F".
- History (the strip) is read on first view and again after 10 minutes away; between reads live states are appended.

## Source map

| File | Holds |
| --- | --- |
| `src/main.ts` | registers the card, editor, dial, strip and toolkit elements |
| `src/card.ts` | the card's layout and controls |
| `src/core/` | no DOM: `roles` (entities by translation key, see [contract](../docs/contract.md)), `mat` (one reading of the bed), `words`, `day` (history), `hass` |
| `src/ui/controller.ts` | follows `hass`, sends calls, keeps history and the clock |
| `src/ui/dial.ts`, `day.ts`, `picture.ts`, `settings.ts`, `editor.ts` | the parts |
| `test/core.test.ts` | tests of `core/` |
| `dev/mat.ts`, `dev/harness.ts` | pretend bed and test page scenarios |
| `dev/pointer.mjs` | real mouse, touch and keyboard tests |

## Build and verify

From `card/`: `NODE_ENV=development npm ci --include=dev`, then

- `npm run typecheck`, `npm test`
- `npm run build` writes `../custom_components/catmat/www/catmat-card.js` (budget 150 KiB gzipped; about 49)
- `npm run dev` serves the pretend bed at `http://127.0.0.1:4191/`. Query: `state` (see `dev/harness.ts`), `theme`
  (`flat-light`, `flat-dark`, `glass-light`, `glass-dark`), `width`, `text`, `chrome=0`, `refuse=1`, `slow=<ms>`,
  `picture=1`.
- `npm run shots -- --cdp <debugging url>` screenshots every state and theme and fails on overlapping, clipped or
  outside text and small touch targets (`--widths`, `--text 200`, `--states`).
- `CDP=<debugging url> npm run test:browser` with `npm run dev` running.

No physical heater is involved in any of these. Haptics can only be felt on a phone with the Companion app.
