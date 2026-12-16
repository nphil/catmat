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

`ha-card` > `catmat-lu-root mode="card"` > `.card`, 20 px inner inset (24 px at 600 px+).
Narrow (phone / < 600 px): header, optional notice banner (offline or arming), art, dial with −/power/+ underneath, two mode tiles, paired Auto-off row.
At 600 px container width and up the header (and any notice banner) spans cleanly across the top (`"head head"`, `"notice notice"`), above two balanced columns (art `0.92fr` centered vertically against dial / modes / timer in `1.08fr`). When no notice or timer is shown, those grid areas are omitted so there are no phantom double row gaps. The art's viewBox is tight (342 × 220 units, narrow height capped at 176 px). Container queries only; the card has no global listeners. Every flex/grid child clamps `min-width: 0; max-width: 100%` for zero horizontal overflow from 360 px to 1000 px+ and at 200 % text scale.
`getGridOptions`: 12 columns, `rows: "auto"`, `min_columns: 6`. `getCardSize`: 6.

- Header: name paired inline with a compact Lucent status pill (glyph + sentence-case status: Heating, Holding, Cooling, Off, Offline, Sleep mode, Fast heat; tinted with `--lu-accent-soft` when actively heating/fast/sleep and a neutral control wash when holding/cooling/off/offline), a small spinner while a change is waiting for the mat, and the settings gear.
- Art (`src/art.ts`): crisp geometric SVG of the real product: grey quilted wavy-diamond pad drawn as a 2:1 oblique slab, zipper edge, and the black inline controller standing just beside the pad's right corner, joined to the pad by a short corrugated cord that leaves the pad at the zipper end (as on the product photos); the controller's mains lead fades out above it. The controller has its two-row 7-segment display (TEMP, TIME), wifi icon, sleep and quick-heat buttons, three keys, power key. The controller display mirrors the card (target and timer), and goes dark when off or offline.
- Dial (`src/dial.ts`, element `catmat-dial`): 240° arc, 29 ticks, 27 to 55 °C. Solid fill up to the *measured* temperature, soft fill from there to the *target*, a thumb at the target, a short marker at the measured value (hidden when within 1.5 °C of the thumb, or outside the range). Hero number is the target, caption is "Now 99°F" / "Off" / "Offline". SVG transitions pause while dragging so pointer tracking stays 60 fps. Both `.grip` and `.hit` use `touch-action: none` so dragging/tapping never scrolls the page.
- Tiles: Fast heat, Sleep. On = check badge on the icon + 1 px accent border + soft fill (not colour alone).
- Auto-off row: separated by a subtle top hairline (`--lu-edge`), pairing the "Auto-off" label and live countdown (`7 h 59 min left`, tabular numerals) on the left with the spinbutton + −/+ controls on the right; wraps cleanly on very narrow widths (360 px) and 200 % text scale. Only shown when online with a known value.
- Settings sheet: native top-layer dialog (`catmat-lu-sheet`, `history=false`) with hairline dividers between sections (Schedule, Sleep temperatures, Mat display) and a grounded `secondary` "Update now" button at the bottom. Offline it shows only "Settings can be changed when the mat is back online." While `controls_ready` is off, it shows the calm arming banner, disables editors, and keeps "Update now" enabled.

## Tokens and colour

No fixed palette: the card follows the host theme live (light/dark, flat or glass). Surface, ink, edges, radii and motion come from toolkit tokens (`--lu-*`).
One accent, used only for action and state:

- `--catmat-ember` = `var(--state-climate-heat-color, #ff8100)` (HA's own "heat" colour; deep orange by default).
- `--catmat-arc` = `color-mix(in srgb, var(--catmat-ember) 46%, #8f1400)` on light schemes (a vibrant burnt ember-orange that avoids muddy brown while clearing ≥ 4.5:1 text and ≥ 3:1 graphics across flat and glass light themes), plain ember on dark. `--lu-accent` is overridden to `--catmat-arc`, so toolkit switches, segmented controls and focus use the same ember.
- `--catmat-shade` = `var(--lu-shade, #000)`.
- The hero number, body text and caption are ink, never the accent.

Deliberate liberty: the real controller shows a green display. The art draws ember LED digits instead, so the card keeps a single accent. Everything else about the product is drawn as it is.
The glass themes make the card ~10 % opaque, so the art mixes its pad neutral from `--lu-canvas`, not the card surface.

Type: toolkit tokens only. Status glyphs are sized in `em` so they grow with text. Hero is `clamp(40px, 21cqi, 64px)` inside the dial container.
Touch targets & input: power 56 px, dial grip 52 px, tiles ≥ 56 px high, −/+ and gear 48 px, Retry button 44 px, settings switch 48 px effective hit height. All tap controls use `touch-action: manipulation`; the dial grip and hit track use `touch-action: none`.

## Behaviour

**Discovery** (`src/model.ts`, no DOM): from the climate entity's `device_id`, find sibling entities by `translation_key` (`connected`, `controls_ready`, `fast_heat`, `sleep_mode`, `schedule`, `timer`, `timer_remaining`, `schedule_duration`, `schedule_start`, `schedule_repeat`, `display_unit`, `sleep_stage_1..4`, `refresh`) in `hass.entities`. A missing role hides its control (and missing/unknown `controls_ready` resolves to `null` for backwards compatibility); the card never guesses an entity id.
Roles are cached by `hass.entities` identity. `shouldUpdate` only re-renders when one of the card's own entities changed.

**Units.** The mat is native °C, whole degrees, 27 to 55. The card works in whole °C internally and displays in the HA unit system, so a °F user steps about 2 °F per press (1 °C). `climate.set_temperature` is sent in the HA unit; number entities are converted with their own `unit_of_measurement`. Sleep-stage steppers follow the press direction in °F so a press never appears to do nothing.

**Optimistic overlay & instant release** (`src/optimistic.ts`, `src/dial.ts`): a change shows instantly, and is debounced by 400 ms during continuous drags or button holds so one gesture produces one service call. Releasing a dial drag, tapping the dial track, or releasing a dial arrow/Page/Home/End key dispatches `catmat-dial-commit` so the pending change commits immediately without waiting an extra 400 ms (if the 400 ms timer already fired mid-drag, the release is a no-op so no duplicate call is sent). Hold on −/+ (temperature and Auto-off): first step at once, repeat every 100 ms after 350 ms. The overlay lasts until the entity echoes the value or 3 s pass; then the real state wins. A failed call drops the overlay and shows the toast "Couldn't reach the mat". While waiting, the header shows a spinner and a "sending" label.

**Honest states.**

| state | what shows |
|---|---|
| online, heating | ember pill, ember arc, halo and wisps on the pad, controller lit |
| online, holding (`hvac_action` off/idle, measured ≤ target) | neutral "Holding" pill, arc, no wisps |
| online, cooling (`hvac_action` off/idle, measured > target) | neutral "Cooling" pill with thermometer-down glyph, arc, no wisps |
| online, arming (`controls_ready` off) | live temperature, status, countdown and art stay visible; calm `--lu-accent-soft` "Enabling controls…" banner with Retry (`refresh`); actuation controls and settings editors disabled ("Update now" stays enabled) |
| off | dim art, hero is the target, caption "Off", dial and −/+ disabled (use power first) |
| offline (`connected` off or climate unavailable) | hero "–", caption "Offline", all controls disabled, plain-words notice, no timer row, never stale numbers |
| fast heat / sleep | ember pill and tile on; sleep dims the art |

**Motion.** One authored moment: the pad's heat shimmer (three rising wisps, halo breathing). Dial and status changes use the toolkit's short transitions. All loops stop under `prefers-reduced-motion`, and pause when the card is off-screen (IntersectionObserver sets `data-paused`).

**Accessibility.** The dial thumb is a `role="slider"` with a 52 px grip: arrows ±1 °C, Page keys ±5, Home/End, pointer drag, tap on the track; dragging through the gap snaps to the nearer end. Focus uses the toolkit's `--lu-focus-ring` everywhere. Tiles use `aria-pressed`, the schedule switch `role="switch"`, the status line `role="status"`. Text is tested at 200 % (rem and toolkit type tokens doubled): nothing overlaps or clips, tiles wrap, the dial stays whole.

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
| `npm run build` | esbuild to `../custom_components/catmat/www/catmat-card.js` (ESM, minified); fails above 150 KiB gzip. Currently 147.2 KiB raw, 43.8 KiB gzip |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | model unit tests (`test/model.test.mjs`, 8 tests) |
| `npm run dev` | harness on port 4190 with a mock mat; query `theme` (flat-light, flat-dark, glass-light, glass-dark), `state` (heat, off, fast, sleep, offline, cold, arming, cooling), `w`, `unit`, `text=2` |
| `npm run shots` | screenshot matrix into `card/shots/` (git-ignored) across 360 / 390 / 520 / 768 / 1000 px + 200 % text scale with overflow, text-overlap and console checks |
| `node dev/interact.mjs` | 27 behaviour checks in a real browser (call counts, instant drag-release commit, latency, failure, 3 s guess, arming + Retry, cooling, Auto-off stepper, reduced motion, off-screen pause) |
| `node dev/contrast.mjs` | pixel contrast: text ≥ 4.5:1 (3:1 for large), arc and thumb ≥ 3:1, over all 4 themes and states (including arming, cooling and sheet), with the text hidden for background sampling |

The harness uses real theme captures (Neumorphism and Frosted Glass) from `lucent-ha`. Last results: all 27 interaction checks pass, all 32 contrast jobs pass across all four themes, zero horizontal overflow / overlap / console errors across 360 to 1000 px and 200 % text scale, Impeccable detector clean (`[]`).

Known boundary: control edges (tiles, steppers) use the toolkit material edge, like toolkit buttons; their labels and icons carry the contrast, not the border.

## Contract gaps and open questions

- Temperatures reach the card in the HA unit; the card converts to °C itself. If the integration ever reports °C for climate regardless of HA's unit, the unit helpers in `model.ts` are the one place to change.
- Number entities' `unit_of_measurement` is read as reported. If the integration omits it, the card assumes °C for sleep stages.
- `refresh` is unavailable while the mat is offline, so "Update now" is hidden then.
- Unknown: whether `timer` is the configured value or a countdown (the card treats it as the configured value and `timer_remaining` as the countdown).
- Unknown: whether the firmware overrides the target in sleep mode; the card shows the target the entity reports.
- Unknown: whether Fast heat and Sleep exclude each other; the card treats them as independent and shows whatever the entities say.
- The controller illustration's display shows target and timer; the real controller may show measured temperature in places.
