import { css } from "lit";

/** Colour comes from the host theme. The one accent is the theme's heat colour (ember by default): `--catmat-ember` for glow and display digits,
 * `--catmat-arc` for anything that must be read on the card (darker on a light card so it keeps 3:1 as a shape and 4.5:1 as text). */
export const cardStyles = css`
  :host { display: block; }
  ha-card { display: block; }
  .card, .settings {
    --catmat-ember: var(--state-climate-heat-color, #ff8100);
    --catmat-arc: color-mix(in srgb, var(--catmat-ember) 62%, #000);
    --catmat-on-arc: #fff;
    --lu-accent: var(--catmat-arc);
    --lu-accent-ink: var(--catmat-on-arc);
    --lu-accent-soft: color-mix(in srgb, var(--catmat-arc) 16%, transparent);
    --catmat-shade: #000;
  }
  .card {
    box-sizing: border-box;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: "head" "art" "notice" "dial" "modes" "timer";
    gap: var(--lu-space-4);
    padding: var(--lu-space-5);
    color: var(--lu-ink);
    font-family: var(--lu-font);
  }
  catmat-lu-root[data-scheme="dark"] .card, .settings[data-scheme="dark"] { --catmat-arc: var(--catmat-ember); --catmat-on-arc: #1d0f00; color-scheme: dark; }
  .settings[data-scheme="light"] { color-scheme: light; }
  catmat-lu-root[data-scheme="light"] .card { color-scheme: light; }

  .head { grid-area: head; display: flex; align-items: flex-start; justify-content: space-between; gap: var(--lu-space-3); min-width: 0; }
  .titles { min-width: 0; }
  .name { margin: 0; font-size: 1.25rem; line-height: 1.25; font-weight: 600; overflow-wrap: anywhere; }
  .status { margin: var(--lu-space-1) 0 0; display: flex; align-items: center; gap: var(--lu-space-2); font-size: var(--lu-type-label); line-height: 1.3; color: var(--lu-ink-2); min-height: 20px; }
  .glyph { width: 1.3em; height: 1.3em; min-width: 18px; min-height: 18px; flex: none; fill: currentColor; }
  .glyph.live { color: var(--catmat-arc); }
  .sending { width: 14px; height: 14px; flex: none; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--catmat-arc) 30%, transparent); border-top-color: var(--catmat-arc); animation: spin 900ms linear infinite; }
  .visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

  .art { grid-area: art; display: grid; place-items: center; min-width: 0; }
  .art-svg { width: 100%; max-height: 176px; aspect-ratio: 342 / 220; overflow: visible; display: block; }

  .notice { grid-area: notice; display: flex; align-items: flex-start; gap: var(--lu-space-3); padding: var(--lu-space-3) var(--lu-space-4); border-radius: var(--lu-radius-row); background: var(--lu-material-control); color: var(--lu-ink); }
  .notice p { margin: 0; font-size: var(--lu-type-body); line-height: 1.4; }
  .notice .glyph { width: 1.4em; height: 1.4em; min-width: 22px; min-height: 22px; margin-top: 1px; color: var(--lu-danger); }

  .dial { grid-area: dial; margin-top: calc(var(--lu-space-2) * -1); }
  .dial-controls { display: flex; align-items: center; justify-content: space-between; padding-inline: calc(16.7% - 24px); }
  .dial-controls .power { --lu-target: 56px; }

  .modes { grid-area: modes; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--lu-space-3); }
  .tile { display: flex; align-items: center; gap: var(--lu-space-3); min-height: 56px; box-sizing: border-box; padding: var(--lu-space-2) var(--lu-space-3); font: inherit; font-size: var(--lu-type-body); color: var(--lu-ink); text-align: start;
    background: var(--lu-material-control); border: 1px solid var(--lu-edge-raised); border-radius: var(--lu-radius-tile); cursor: pointer; transition: background var(--lu-motion-label) var(--lu-ease), border-color var(--lu-motion-label) var(--lu-ease); }
  .tile:hover:not(:disabled) { background: var(--lu-material-hover-wash); }
  .tile:active:not(:disabled) { background: var(--lu-material-press-wash); }
  .tile:focus-visible { outline: none; box-shadow: var(--lu-focus-ring); }
  .tile:disabled { opacity: var(--lu-material-disabled-opacity); cursor: default; }
  .tile .glyph { width: 24px; height: 24px; min-width: 0; min-height: 0; color: var(--lu-ink-2); }
  .tile-label { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .tile-icon { position: relative; flex: none; display: grid; }
  .tile .badge { position: absolute; right: -6px; bottom: -6px; width: 14px; height: 14px; opacity: 0; transition: opacity var(--lu-motion-label) var(--lu-ease); }
  .tile .badge circle { fill: var(--catmat-arc); }
  .tile .badge path { fill: var(--catmat-on-arc); }
  .tile[aria-pressed="true"] { background: var(--lu-accent-soft); border-color: var(--catmat-arc); }
  .tile[aria-pressed="true"] .glyph { color: var(--catmat-arc); }
  .tile[aria-pressed="true"] .badge { opacity: 1; }

  .timer { grid-area: timer; display: grid; gap: var(--lu-space-2); }
  .left { margin: 0; display: flex; align-items: center; gap: var(--lu-space-2); font-size: var(--lu-type-label); color: var(--lu-ink-2); font-variant-numeric: tabular-nums; }

  .message { display: flex; align-items: center; gap: var(--lu-space-3); grid-template-areas: none; }
  .message p { margin: 0; color: var(--lu-ink-2); }

  /* The sheet content */
  .settings { display: grid; gap: var(--lu-space-5); color: var(--lu-ink); font-family: var(--lu-font); padding-block-end: var(--lu-space-2); }
  .group { display: grid; gap: var(--lu-space-3); }
  .group-head { display: flex; align-items: center; justify-content: space-between; gap: var(--lu-space-3); min-height: var(--lu-target); }
  h3 { margin: 0; font-size: var(--lu-type-body); font-weight: 600; line-height: 1.3; }
  .field { display: flex; align-items: center; justify-content: space-between; gap: var(--lu-space-3); min-height: var(--lu-target); font-size: var(--lu-type-body); }
  input[type="time"] { box-sizing: border-box; min-height: var(--lu-target); padding: 0 var(--lu-space-3); font: inherit; font-variant-numeric: tabular-nums; color: var(--lu-ink); background: var(--lu-material-control);
    border: 1px solid var(--lu-edge-raised); border-radius: var(--lu-radius-control); }
  input[type="time"]:focus-visible { outline: none; box-shadow: var(--lu-focus-ring); }
  input[type="time"]:disabled { opacity: var(--lu-material-disabled-opacity); }
  .switch { position: relative; flex: none; width: 56px; height: 32px; padding: 0; border-radius: 16px; cursor: pointer; background: var(--lu-material-control); border: 1px solid var(--lu-track-readable); transition: background var(--lu-motion-label) var(--lu-ease); }
  .switch::before { content: ""; position: absolute; inset: -8px -0px; }
  .switch:focus-visible { outline: none; box-shadow: var(--lu-focus-ring); }
  .switch:disabled { opacity: var(--lu-material-disabled-opacity); cursor: default; }
  .switch .knob { position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; background: var(--lu-ink-2); color: transparent; transition: transform var(--lu-motion-label) var(--lu-ease); }
  .switch .knob svg { width: 16px; height: 16px; fill: currentColor; }
  .switch[aria-checked="true"] { background: var(--catmat-arc); border-color: var(--catmat-arc); }
  .switch[aria-checked="true"] .knob { transform: translateX(24px); background: var(--catmat-on-arc); color: var(--catmat-arc); }

  @keyframes spin { to { transform: rotate(360deg); } }

  /* ---- the drawing ---- */
  .card {
    --catmat-pad: color-mix(in srgb, var(--lu-ink) 13%, var(--lu-canvas));
    --catmat-wall: color-mix(in srgb, var(--lu-ink) 22%, var(--lu-canvas));
    --catmat-pad-edge: color-mix(in srgb, var(--lu-ink) 46%, transparent);
    --catmat-quilt: color-mix(in srgb, var(--lu-ink) 24%, transparent);
    --catmat-body: #15171a;
    --catmat-glass: #07080a;
    --catmat-key: #2b2e33;
    --catmat-key-edge: #3b3f46;
    --catmat-cord: #202226;
    --catmat-rib: #4a4e56;
  }
  .art-svg .ground { opacity: .55; }
  .art-svg .pad .wall { fill: var(--catmat-wall); stroke: var(--catmat-wall); stroke-width: .5; }
  .art-svg .pad .top { fill: var(--catmat-pad); }
  .art-svg .quilt { fill: none; stroke: var(--catmat-quilt); stroke-width: .9; }
  .art-svg .rim { fill: none; stroke: var(--catmat-pad-edge); stroke-width: 1; vector-effect: non-scaling-stroke; }
  .art-svg .zip { stroke: var(--catmat-pad-edge); stroke-width: 1.6; stroke-dasharray: 1.4 1.4; }
  .art-svg .zip-pull { fill: var(--catmat-pad-edge); }
  .art-svg .tint { opacity: calc(var(--e, 0) * .5); transition: opacity 700ms var(--lu-ease); mix-blend-mode: normal; }
  .art-svg .halo { opacity: calc(var(--e, 0) * .42); transition: opacity 700ms var(--lu-ease); transform-origin: 150px 212px; }
  .art-svg .wisp { fill: none; stroke: var(--catmat-ember); stroke-width: 2.4; stroke-linecap: round; opacity: 0; }
  .art-svg .cord { fill: none; stroke: var(--catmat-cord); stroke-width: 6; stroke-linecap: round; }
  .art-svg .cord.outer, .art-svg .rib.outer { stroke-width: 5; }
  .art-svg .rib { fill: none; stroke: var(--catmat-rib); stroke-width: 6; stroke-linecap: butt; stroke-dasharray: 1.2 3; opacity: .85; }
  .art-svg .controller .body, .art-svg .controller .strain { fill: var(--catmat-body); stroke: color-mix(in srgb, var(--lu-ink) 40%, transparent); stroke-width: 1; }
  .art-svg .controller .glass { fill: var(--catmat-glass); }
  .art-svg .controller .key { fill: var(--catmat-key); stroke: var(--catmat-key-edge); stroke-width: .8; }
  .art-svg .key-glyph { fill: #9ca0a8; }
  .art-svg .key-glyph.on { fill: var(--catmat-ember); }
  .art-svg .led { fill: var(--catmat-ember); opacity: .13; }
  .art-svg .led.on { opacity: 1; }
  .art-svg .lamp { fill: #3c3f44; }
  .art-svg .lamp.on { fill: var(--catmat-ember); }
  .art-svg .wifi { stroke: #5a5e66; stroke-width: 1.2; stroke-linecap: round; }
  .art-svg .wifi.on { stroke: var(--catmat-ember); }
  .art-svg .wifi-dot { fill: #5a5e66; }
  .art-svg .wifi-dot.on { fill: var(--catmat-ember); }
  .art-svg .offline-badge circle { fill: var(--lu-canvas); stroke: var(--lu-edge-raised); stroke-width: 1; }
  .art-svg .offline-badge path { fill: var(--lu-ink-2); }
  [data-mode="offline"] .art-svg .pad, [data-mode="offline"] .art-svg .cords, [data-mode="offline"] .art-svg .controller { filter: grayscale(1); opacity: .55; }

  /* Heat shimmer: three thin ribbons rise from the pad. One authored moment: they exist only while the mat is on. */
  [data-mode="heat"] .art-svg .wisp, [data-mode="fast"] .art-svg .wisp, [data-mode="sleep"] .art-svg .wisp { animation: rise 4s var(--lu-ease) infinite; }
  .art-svg .wisp.w1 { animation-delay: -1.4s; }
  .art-svg .wisp.w2 { animation-delay: -2.7s; }
  [data-mode="fast"] .art-svg .wisp { animation-duration: 2.2s; stroke-width: 2.8; }
  [data-mode="sleep"] .art-svg .wisp { animation-duration: 9s; stroke-width: 2; }
  [data-mode="fast"] .art-svg .halo { animation: pulse 1.8s ease-in-out infinite; }
  [data-mode="sleep"] .art-svg .halo { animation: breathe 7s ease-in-out infinite; }
  [data-paused] .art-svg .wisp, [data-paused] .art-svg .halo { animation-play-state: paused; }
  @keyframes rise { 0% { transform: translate(var(--x, 0), 16px); opacity: 0; } 22% { opacity: calc(.25 + var(--e, 0) * .6); } 100% { transform: translate(var(--x, 0), -36px); opacity: 0; } }
  @keyframes pulse { 0%, 100% { opacity: calc(var(--e, 0) * .42); transform: scale(1); } 50% { opacity: calc(var(--e, 0) * .6); transform: scale(1.06); } }
  @keyframes breathe { 0%, 100% { opacity: calc(var(--e, 0) * .3); } 50% { opacity: calc(var(--e, 0) * .5); } }

  @media (prefers-reduced-motion: reduce) {
    .sending { animation: none; border-top-color: color-mix(in srgb, var(--catmat-arc) 30%, transparent); background: var(--catmat-arc); }
    [data-mode] .art-svg .wisp, [data-mode] .art-svg .halo { animation: none; }
    [data-mode="heat"] .art-svg .wisp, [data-mode="fast"] .art-svg .wisp, [data-mode="sleep"] .art-svg .wisp { opacity: calc(.18 + var(--e, 0) * .35); }
    .art-svg .tint, .art-svg .halo, .switch, .switch .knob, .tile { transition-duration: var(--lu-motion-reduce); }
  }

  @container (min-width: 600px) {
    .card { grid-template-columns: minmax(0, .8fr) minmax(0, 1fr); grid-template-areas: "art head" "art notice" "art dial" "art modes" "art timer"; column-gap: var(--lu-space-7); align-content: center; padding: var(--lu-space-6); }
    .art { align-self: center; }
    .art-svg { max-height: none; }
  }
`;
