# CatMat card: design and build notes

`custom:catmat-card` is the Home Assistant card for the DiroPet PL45-45 heated cat bed. One card, one mat.
It is built on the Lucent toolkit (`lucent-ha` v0.1.1, tag prefix `catmat` so elements are `catmat-lu-*`) and ships as one
file, `custom_components/catmat/www/catmat-card.js`, which the integration serves at `/catmat_static/catmat-card.js`.
Config: `type: custom:catmat-card`, `entity: climate.<mat>`, optional `name`. The editor picks the climate entity of the `catmat` integration.

## Job of the card (ranked)

1. Glance: is it on, heating, how warm now vs. target, how long is left.
2. Act: change the target (drag, tap, step, hold), power, Fast heat, Sleep. One gesture each, answered at once.
3. Auto-off: the timer stepper (1 to 23 h) sits on the card because it is the safety setting people touch most.
4. Configure (rare, behind the gear): schedule (switch, start, duration, once/daily), the four sleep-stage temperatures, display unit, "Update now".

## Layout

`ha-card` > `catmat-lu-root mode="card"` > `.card`, 20 px inner inset.
Narrow (phone): header, art, dial with −/power/+ underneath, two mode tiles, timer row, "left" caption.
At 600 px container width and up it becomes two columns (art 0.8 fr, controls 1 fr). The art's viewBox is tight (342 × 220 units, phone height capped at 176 px). Container queries only; the card has no global listeners.
`getGridOptions`: 12 columns, minimum 6 rows. `getCardSize`: 6.

- Header: name, a status glyph with one word (Heating, Holding, Off, Offline, Sleep mode, Fast heat), a small spinner while a change is waiting for the mat, the gear.
- Art (`src/art.ts`): crisp geometric SVG of the real product: grey quilted wavy-diamond pad drawn as a 2:1 oblique slab, zipper edge, and the black inline controller standing just beside the pad's right corner, joined to the pad by a short corrugated cord that leaves the pad at the zipper end (as on the product photos); the controller's mains lead fades out above it. The controller has its two-row 7-segment display (TEMP, TIME), wifi icon, sleep and quick-heat buttons, three keys, power key. The controller display mirrors the card (target and timer), and goes dark when off or offline.
- Dial (`src/dial.ts`, element `catmat-dial`): 240° arc, 29 ticks, 27 to 55 °C. Solid fill up to the *measured* temperature, soft fill from there to the *target*, a thumb at the target, a short marker at the measured value (hidden when within 1.5 °C of the thumb, or outside the range). Hero number is the target, caption is "Now 99°F" / "Off" / "Offline".
- Tiles: Fast heat, Sleep. On = check badge on the icon + 1 px accent border + soft fill (not colour alone).
- Timer: stepper in hours, "7 h 59 min left" below it. Only shown when online with a known value.
- Settings sheet: native top-layer dialog (`catmat-lu-sheet`, `history=false`). Offline it shows only "Settings can be changed when the mat is back online."

## Tokens and colour

No fixed palette: the card follows the host theme live (light/dark, flat or glass). Surface, ink, edges, radii and motion come from toolkit tokens (`--lu-*`).
One accent, used only for action and state:

- `--catmat-ember` = `var(--state-climate-heat-color, #ff8100)` (HA's own "heat" colour; deep orange by default).
- `--catmat-arc` = ember mixed 62 % with black on light schemes (so 3:1 against light surfaces holds), plain ember on dark. `--lu-accent` is overridden to `--catmat-arc`, so toolkit switches, segmented controls and focus use the same ember.
- The hero number, body text and caption are ink, never the accent.

Deliberate liberty: the real controller shows a green display. The art draws ember LED digits instead, so the card keeps a single accent. Everything else about the product is drawn as it is.
The glass themes make the card ~10 % opaque, so the art mixes its pad neutral from `--lu-canvas`, not the card surface.

Type: toolkit tokens only. Status glyphs are sized in `em` so they grow with text. Hero is `clamp(40px, 21cqi, 64px)` inside the dial container.
Touch targets: 48 px (power 56 px, dial grip 48 px, tiles 56 px high).

## Behaviour

**Discovery** (`src/model.ts`, no DOM): from the climate entity's `device_id`, find sibling entities by `translation_key` (`connected`, `fast_heat`, `sleep_mode`, `schedule`, `timer`, `timer_remaining`, `schedule_duration`, `schedule_start`, `schedule_repeat`, `display_unit`, `sleep_stage_1..4`, `refresh`) in `hass.entities`. A missing role hides its control; the card never guesses an entity id.
Roles are cached by `hass.entities` identity. `shouldUpdate` only re-renders when one of the card's own entities changed.

**Units.** The mat is native °C, whole degrees, 27 to 55. The card works in whole °C internally and displays in the HA unit system, so a °F user steps about 2 °F per press (1 °C). `climate.set_temperature` is sent in the HA unit; number entities are converted with their own `unit_of_measurement`. Sleep-stage steppers follow the press direction in °F so a press never appears to do nothing.

**Optimistic overlay** (`src/optimistic.ts`): a change shows instantly, and is committed after 400 ms with no further input (one service call per gesture, not per tick). Hold on −/+: first step at once, repeat every 100 ms after 350 ms (shorter than the commit delay, so a hold ends in one call). The overlay lasts until the entity echoes the value or 3 s pass; then the real state wins. A failed call drops the overlay and shows the toast "Couldn't reach the mat". While waiting, the header shows a spinner and a "sending" label.

**Honest states.**

| state | what shows |
|---|---|
| online, heating | ember arc, halo and wisps on the pad, controller lit |
| online, holding (at temperature) | arc, no wisps |
| off | dim art, hero is the target, caption "Off", dial and −/+ disabled (use power first) |
| offline (`connected` off or climate unavailable) | hero "–", caption "Offline", all controls disabled, plain-words notice, no timer row, never stale numbers |
| fast heat / sleep | status word and tile on; sleep dims the art |

**Motion.** One authored moment: the pad's heat shimmer (three rising wisps, halo breathing). Dial and status changes use the toolkit's short transitions. All loops stop under `prefers-reduced-motion`, and pause when the card is off-screen (IntersectionObserver sets `data-paused`).

**Accessibility.** The dial thumb is a `role="slider"` with a 48 px grip: arrows ±1 °C, Page keys ±5, Home/End, pointer drag, tap on the track; dragging through the gap snaps to the nearer end. Focus uses the toolkit's `--lu-focus-ring` everywhere. Tiles use `aria-pressed`, the schedule switch `role="switch"`, the status line `role="status"`. Text is tested at 200 % (rem and toolkit type tokens doubled): nothing overlaps or clips, tiles wrap, the dial stays whole.

## Source map

| file | what |
|---|---|
| `src/main.ts` | defines toolkit elements with prefix `catmat`, registers the card, the dial, the editor, `window.customCards` |
| `src/catmat-card.ts` | the card: render, optimistic edits, hold-to-repeat, settings sheet |
| `src/catmat-editor.ts` | `ha-form` editor (entity selector filtered to the `catmat` integration, name) |
| `src/dial.ts` | the dial element |
| `src/art.ts`, `src/segments.ts`, `src/icons.ts` | product illustration, 7-segment digits, MDI paths |
| `src/model.ts` | discovery, unit conversion, `readView` (pure, unit-tested) |
| `src/optimistic.ts`, `src/commands.ts` | local overlay, service calls per role |
| `src/styles.ts` | all card CSS |
| `dev/` | harness, mock hass, screenshot, interaction and contrast scripts |

## Build and verify

From `card/` (needs `NODE_ENV=development npm install --include=dev` on this server, which defaults to production):

| command | does |
|---|---|
| `npm run build` | esbuild to `../custom_components/catmat/www/catmat-card.js` (ESM, minified); fails above 150 KiB gzip. Currently 138.2 KiB raw, 42.0 KiB gzip |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | model unit tests (`test/model.test.mjs`) |
| `npm run dev` | harness on port 4190 with a mock mat; query `theme` (flat-light, flat-dark, glass-light, glass-dark), `state` (heat, off, fast, sleep, offline, cold), `w`, `unit`, `text=2` |
| `npm run shots` | screenshot matrix into `card/shots/` (git-ignored) with overflow, text-overlap and console checks |
| `node dev/interact.mjs` | 21 behaviour checks in a real browser (call counts, latency, failure, 3 s guess, reduced motion, off-screen pause) |
| `node dev/contrast.mjs` | pixel contrast: text ≥ 4.5:1 (3:1 for large), arc and thumb ≥ 3:1, over all themes and states, with the text hidden for background sampling |

The harness uses real theme captures (Neumorphism and Frosted Glass) from `lucent-ha`. Last results: all interaction checks pass, contrast passes in all four themes (tightest text about 5.4:1), no layout, overlap or console errors from 360 to 1000 px, Impeccable detector clean on the source and on the live harness (only the harness's own wallpaper is flagged on the glass-dark page).

Known boundary: control edges (tiles, steppers) use the toolkit material edge, like toolkit buttons; their labels and icons carry the contrast, not the border.

## Contract gaps and open questions

- Temperatures reach the card in the HA unit; the card converts to °C itself. If the integration ever reports °C for climate regardless of HA's unit, the unit helpers in `model.ts` are the one place to change.
- Number entities' `unit_of_measurement` is read as reported. If the integration omits it, the card assumes °C for sleep stages.
- `refresh` is unavailable while the mat is offline, so "Update now" is hidden then.
- Unknown: whether `timer` is the configured value or a countdown (the card treats it as the configured value and `timer_remaining` as the countdown).
- Unknown: whether the firmware overrides the target in sleep mode; the card shows the target the entity reports.
- Unknown: whether Fast heat and Sleep exclude each other; the card treats them as independent and shows whatever the entities say.
- The controller illustration's display shows target and timer; the real controller may show measured temperature in places.
