# CatMat card: design and build notes

`custom:catmat-card` is the Home Assistant card for one DiroPet PL45-45 heated bed. It uses `lucent-ha` v0.1.1 with the `catmat-lu-*` prefix. The integration serves the bundled module at `/catmat_static/catmat-card.js`. Required: `entity: climate.<mat>`. Optional: `name`.

## Reading and using the card

The card answers three questions: is the heater on, how warm is the bed compared with the target, and how long will it run? Its main control is a circular thermostat, not a separate illustration above a thermostat.

- The header shows the name, status and current **measured** temperature. Power and settings are separate from the adjustment buttons. Power uses the heat colour when on. State is always expressed in words as well as colour.
- A 222° ring surrounds the quilted bed and the **target** number. A solid arc reaches the target. A dot shows the measured value when in range and far enough from the thumb to read. The large −/+ buttons below the ring allow precise steps.
- Fast heat and Sleep are independent pressed buttons with check badges. Auto-off pairs the configured hours with the reported countdown. The schedule row opens settings without toggling anything.
- The gear opens the Lucent sheet for the schedule (start, duration and repeat), four sleep stages, controller display unit and Update now. HA's unit setting controls the card, not the controller.

Below 560 px of inner width, the mode buttons, Auto-off and schedule sit below the dial. From 560 px they share a column beside it. Narrow layouts let the header, mode buttons and timer wrap. The available card width controls layout, not the device type. HA Sections uses 12 columns with automatic rows, minimum 6 columns. Masonry size estimate: 10.

## Touch and feedback

A 56 px grip and a 48 px track accept touch. The centre stays scrollable. Drag from the track or the grip; grabbing the grip off-centre preserves the initial finger offset. Pointer capture keeps a drag alive outside the ring, and the open gap holds the last endpoint. The thumb follows sub-degree movement once per animation frame. Only the number rounds to the mat's whole-degree steps. The dial snaps to a step on release and sends one change if needed. Cancellation discards the preview. A pause during a drag never sends a command.

[Companion haptics](https://companion.home-assistant.io/docs/integrations/haptics/) give light feedback as steps change, spaced at least 60 ms apart during a sweep. The card uses the Lucent bridge, not the browser vibration API. Device and app preferences still apply. Arrow keys step by 1 °C, Page keys by 5 °C, and Home/End go to the limits. Buttons repeat after 350 ms, then every 100 ms. Repeated steps coalesce after 400 ms. Sent values yield to the mat's echo or expire after 3 seconds. A rejected service call drops the local value and shows a toast.

## Materials and motion

HA supplies surfaces, typography and contrast through Lucent. The theme heat colour (`--state-climate-heat-color`) drives both the bed and the controls. Its light-theme variant mixes in a darker ember for contrast. Touch enlarges the reading and highlights the thumb. Reduced motion removes transitions and animation loops; `InViewController` pauses offscreen effects.

The bed and its controller are one SVG. The display mirrors target and timer in the controller's unit. Its LEDs go dark when off or offline. Warmth illustrates mode, not a thermal map or occupancy. Heat ripples require a heating report, not just a change to the target.

A custom picture can replace the illustration. The editor trims transparency, scales to at most 512 px, and saves a WebP data URI (`image`) with `image_fit: contain` (default) or `cover`. The picture is part of the dashboard configuration, not sent to an external service. Removing it restores animated art.

## State and source map

- `src/main.ts` registers the card, editor, dial and toolkit. `src/catmat-card.ts` renders the main controls and sheet. `src/catmat-editor.ts` provides the HA form and picture import. `src/dial.ts` owns the gesture and its preview. `src/styles.ts`, `src/art.ts`, `src/segments.ts` and `src/icons.ts` supply layout, the bed, LED segments and MDI paths.
- `src/model.ts` discovers siblings via the climate entity's device and translation keys in `hass.entities` ([contract](../docs/contract.md)). Missing roles hide controls. Registry identity is cached and unrelated changes in HA do not redraw the card.
- `src/commands.ts` and `src/optimistic.ts` handle actions and pending changes. The device works in whole °C (27–55); HA climate calls use the HA unit. Number entities use their reported unit, defaulting to °C. In °F a step is still one device degree, not one Fahrenheit degree.
- Off disables target adjustment. Offline removes readings and disables actuation. While `controls_ready` is off, readings stay visible; Retry presses `refresh` and never sends heat. A missing readiness entity retains compatibility with older integrations. Startup and reconnect never initiate heating.
- Firmware assumptions: `timer` is treated as configured duration and `timer_remaining` as countdown. The card does not assume that sleep overrides target or that Fast heat and Sleep exclude one another. It follows the values reported by the device.

## Build and verify

From `card/`, use `NODE_ENV=development npm ci --include=dev` to install dependencies. `npm run build` produces `../custom_components/catmat/www/catmat-card.js` (minified ESM, 150 KiB gzip budget). `npm run typecheck` checks TypeScript; `npm test` runs the model tests.

`npm run dev` serves a simulated mat at `http://127.0.0.1:4190/harness.html`. Query parameters: `theme` (flat-light, flat-dark, glass-light, glass-dark), `state` (heat, off, fast, sleep, offline, cold, arming, cooling), `w`, `unit`, `text=2`. Themes use Neumorphism and Frosted Glass captures. No physical heater is involved.

- `node dev/interact.mjs`: touch and mouse drags, cancellation, haptic events, scrolling, keyboard, calls, latency, errors, arming and motion.
- `npm run shots`: screenshots in `card/shots/` (ignored), 320–1000 px and 200% text, overflow, text overlap and console checks.
- `node dev/contrast.mjs`: composited text contrast (4.5:1, 3:1 large) and dial graphics (3:1) in four themes.

To reuse a visible Chromium preview, open the harness there and set `CATMAT_CDP` to its debugging endpoint for the browser scripts. Run them one at a time. The harness tests signals, not the vibration motor; check that on a phone running HA Companion.
