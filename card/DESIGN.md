# CatMat card: design and build notes

`custom:catmat-card` is the Home Assistant card for one DiroPet PL45-45 heated cat bed, in the Lucent design
language. It is built on `lucent-ha` v0.2.0 (element prefix `catmat-lu-*`). The integration serves the built module at
`/catmat_static/catmat-card.js`. Config: `entity: climate.<mat>` (required), `name`, `image` / `image_fit` for an own
picture, and `too_cold` (below).

## What is on the face

Top to bottom on a phone:

1. **Name and settings** (the gear opens the sheet).
2. **The dial**: a 222° arc around the pad. The big number is **the bed's temperature now**, with "Now" or
   "At 2:02 PM" (older than 15 minutes) under it, or "–" and "Not measured yet". The **target sits between minus and
   plus**. While the target is being set (thumb held, or minus/plus presses not yet sent) the big number shows it in
   the heat colour with the caption "Target"; then the temperature is back. Nothing moves in the layout.
3. **One headline and one line** that say what is happening or coming (`src/core/words.ts` is the only place with
   these texts). The line does not repeat the temperature on the dial.
4. **One main button**: "Warm the bed" (primary) or "Turn off" (quiet). It turns quiet when the schedule starts
   within the hour. Gone when the bed cannot be reached.
5. **Fast heat and Sleep**: two independent pressed tiles, each with one line saying what it does.
6. **How long** (1 to 23 h): one cell, minus and plus at its ends. While on, it reads "Off at 7:20 PM": the only
   place the end time is said. The bed counts whole minutes down (0 during the last), so the end is one minute after
   the count; the shown time only moves when a new report differs by more than a minute.
7. **Schedule**, a cell of the same height, opens the sheet's Schedule tab.
8. **Too cold** (only with `too_cold.automation`), the same cell: see below.
9. **Last 24 hours**: the temperature curve (below), always across the full card width at the bottom.

Layout follows the card's own width: one column; from 560 px the dial sits left of words and controls; from 900 px
the right side is a grid, centred to the dial, with the same column edges in every row. Without `too_cold` it has two
columns (words | main button, Fast heat | Sleep, how long | schedule). With it, the rows group by meaning: words |
main button; then this run, three equal cells of one height (Fast heat, Sleep, how long); then what happens by
itself, two equal cells (schedule, too cold). A how-long cell narrower than 230 px puts its words over minus, the
hours and plus. Sections view: 12 columns, minimum 6, automatic rows.

### Headlines

| Bed | Headline | Line |
| --- | --- | --- |
| Off | Off | next scheduled start, or a missed start after a power cut, or "Runs for N h when you start it" |
| Just on / rising | Warming up | "Ready in about 2 min", "Almost there", or "Just switched on" without a reading |
| Holding | Warm | "Holding 100°F" |
| Above target | Cooling to X | "Slowly cooling down" |
| Fast heat | Fast heat | "Then back to 100°F", or "On its way to 131°F" |
| Sleep | Sleep | "Cooler in steps" |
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
| `no_wifi`, `no_power`, `offline` | picture grey, "–" for the temperature and target, no main button and no how-long row (the card gets shorter), unknown values not guessed |

Buttons also stay disabled while the climate entity has no value (just after a Home Assistant restart).

Older integrations without some entities: those parts are left out.

## Too cold

A normal Home Assistant automation warms the bed when it gets too cold. The person edits its details in Home
Assistant's flow or automation editor; the card shows it, switches it and changes the three numbers it reads.

```yaml
too_cold:                                  # optional; nothing shows without `automation`
  automation: automation.xyz               # the switch (automation.turn_on / turn_off)
  below: input_number.xyz_below            # each number is optional and keeps the helper's unit, min, max and step
  temperature: input_number.xyz_to
  hours: input_number.xyz_hours
```

The card reads the automation's state, and its `last_triggered` (set only when it really warmed the bed) and `id`
attributes. The card editor has these four pickers in a collapsed "If it gets too cold" section.

**The row** reads as one sentence. The words are a button that opens the Too cold tab; the switch at the end is its
own target and never opens the sheet. A refused switch goes back, with the reason under the cell.

| State | Label | Value |
| --- | --- | --- |
| On | If it gets below 66°F | Warm to 100°F for 2 h |
| Off | If it gets below 66°F | Do nothing |
| This run is the automation's | It got below 66°F | Warm until 5:10 PM |
| On, but `quick_look` is `never` | Needs “Measure while off” | Tap to set it up |
| A configured entity is missing or unavailable (no switch) | If it gets too cold | "Its automation is missing" (or "unavailable"), or "One of its settings is missing" |

"This run is the automation's" means the bed is on and `last_triggered` is within 90 s of the moment the climate
entity went to `heat`. It does not depend on the switch.

**The tab** (between Schedule and Sleep): the switch, a stepper for each configured number ("Too cold is below",
"Warm to", "For"), one line with the bed's temperature and when it last warmed, and, for administrators, a quiet
button to `/flow` when Home Assistant has that panel, else to the automation's editor. With `quick_look` at `never`
the tab starts with why that cannot work and the same choice as on the Bed tab. These controls talk to Home
Assistant, not the bed, so they stay usable while the bed is out of reach.

## Reading the temperature

On or off, the number comes from the `temperature` sensor (its `measured_at` attribute gives the "At" time); an
integration without that sensor falls back to `climate.current_temperature`. While off the integration switches the
bed on for two seconds now and then; the sheet's "Measure while off" sets how often.

## Last 24 hours

One smooth line (monotone, so it never overshoots a reading) with a soft fade under it: heat colour while the bed was
on, quiet ink while off. `core/day.ts` averages 10-minute slices and keeps the first and last readings exact;
`core/spline.ts` draws it.

- Height follows the data, over at least 15 °C so a degree of noise stays flat. The highest and lowest readings are
  labelled at the left. Hairlines at midnight, 6, noon and 18, and "Now" at the right when there is room.
- Contact lost for under 20 minutes is bridged. Longer breaks the line, with "No power", "Off Wi-Fi" or "No contact"
  in the gap when it fits.
- Heat recorded without readings (history from before the sensor) is drawn at the current target; off time without
  readings is a dotted baseline.
- The corner says "8 h warm". While pointing or dragging it says that moment ("3:20 AM, 99°F") with a hairline and a
  dot on the curve, and returns after 8 seconds. Keyboard: arrows 15 minutes, Page keys 1 hour, Home/End.

## Dial and touch

- Drag from the grip (56 px) or the arc; grabbing the grip off-centre does not make the value jump. The finger is
  followed once per frame, the number steps in whole device degrees, and **one** call is sent on release. A cancelled
  touch puts the old target back.
- The centre of the dial, minus, plus and the curve let a vertical swipe scroll the page. The open bottom of the arc
  holds the nearer end.
- **Scrolling never changes the temperature** (it is a heater): a finger on the arc only sets it by a tap or a
  sideways drag, and a vertical swipe scrolls. The grip stays a direct handle in every direction.
- Minus and plus: one press is one degree; held, they repeat after 350 ms then every 100 ms. Presses are sent once,
  500 ms after the last one (longer than the wait before a held button repeats, so a hold is one call). Keyboard:
  arrows 1 step, Page keys 5, Home/End the limits.
- The solid arc runs to the measured temperature, the hollow part from there to the target.
- Changes show at once and follow the bed's answer (`Ops` from lucent-ha): busy while waiting, put back with a line
  under the control when the bed refuses or stays silent.
- Light haptics, at least 60 ms apart while dragging.

The device works in whole °C (27 to 55). Calls use Home Assistant's unit. In °F one step is still one device degree.

## Settings sheet

Tabs: **Schedule** (use it, start time, how long, every day or once, one plain sentence), **Too cold** (only when
configured, above), **Sleep** (a four-step
staircase and a minus/plus row per step), **Bed** (Measure while off: never or every 5 to 60 minutes; the controller's own °F/°C, connection, last power cut,
Check now, which also takes a fresh reading).
HA's unit setting decides what the card shows; the Bed tab's unit only changes the controller.

## Picture, colour, motion

- The pad alone is one inline SVG (`src/ui/picture.ts`) in the device's real colours, exactly symmetrical about the
  dial's axis; digits are centred on the same axis (the unit hangs right). Glow strength follows the measured
  temperature; heat ripples appear only while warming.
- Heat colour comes from the theme (`--state-climate-heat-color`), mixed toward the text colour where it marks
  something, so arc and thumb keep 3:1 in light themes. Dimming for bad connections never lowers text or arc.
- An own picture (card editor) is trimmed, scaled to 512 px and stored as a WebP data URI in the dashboard config.
- **At rest nothing moves**: no running animation and only one 60 s clock, which stops when the card is off screen.
  Reduced motion removes the rest.

## Known limits

- "Then back to X" after Fast heat comes from the Fast heat switch's `returns_to` attribute. Without it (older
  integration, or unknown) the card uses the last target it saw with Fast heat off, and a card opened during Fast heat
  says "On its way to 131°F".
- History (the curve) is read on first view and again after 10 minutes away; between reads live states are appended.

## Source map

| File | Holds |
| --- | --- |
| `src/main.ts` | registers the card, editor, dial, curve and toolkit elements |
| `src/card.ts` | the card's layout and controls |
| `src/core/` | no DOM: `roles` (entities by translation key, see [contract](../docs/contract.md)), `mat` (one reading of the bed), `cold` (the too-cold automation and its numbers), `words`, `day` (history and curve), `spline`, `hass` |
| `src/ui/controller.ts` | follows `hass`, sends calls, keeps history and the clock |
| `src/ui/dial.ts`, `day.ts`, `hours.ts`, `picture.ts`, `settings.ts`, `editor.ts` | the parts |
| `test/core.test.ts` | tests of `core/` |
| `dev/mat.ts`, `dev/harness.ts` | pretend bed and test page scenarios |
| `dev/pointer.mjs` | real mouse, touch and keyboard tests |

## Build and verify

From `card/`: `NODE_ENV=development npm ci --include=dev`, then

- `npm run typecheck`, `npm test`
- `npm run build` writes `../custom_components/catmat/www/catmat-card.js` (budget 150 KiB gzipped; about 55)
- `npm run dev` serves the pretend bed at `http://127.0.0.1:4191/`. Query: `state` (see `dev/harness.ts`), `theme`
  (`flat-light`, `flat-dark`, `glass-light`, `glass-dark`), `width`, `text`, `chrome=0`, `refuse=1`, `slow=<ms>`,
  `picture=1`. The `cold_on`, `cold_off`, `cold_running`, `cold_never` and `cold_missing` states add `too_cold`.
- `npm run shots -- --cdp <debugging url>` screenshots every state and theme and fails on overlapping, clipped or
  outside text and small touch targets (`--widths`, `--text 200`, `--states`).
- `CDP=<debugging url> npm run test:browser` with `npm run dev` running.

No physical heater is involved in any of these. Haptics can only be felt on a phone with the Companion app.
