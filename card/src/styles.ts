import { css } from "lit";

/** Colour comes from the host theme. The one accent is the theme's heat colour (ember by default): `--catmat-ember` for glow and display digits,
 * `--catmat-arc` for anything that must be read on the card (burnt ember on light surfaces so it stays vivid orange-ember and keeps 3:1 as a shape and 4.5:1 as text). */
export const cardStyles = css`
  :host { display: block; min-width: 0; max-width: 100%; }
  ha-card { display: block; min-width: 0; max-width: 100%; }
  .card, .settings {
    --catmat-ember: var(--state-climate-heat-color, #ff8100);
    --catmat-arc: color-mix(in srgb, var(--catmat-ember) 46%, #8f1400);
    --catmat-on-arc: #fff;
    --lu-accent: var(--catmat-arc);
    --lu-accent-ink: var(--catmat-on-arc);
    --lu-accent-soft: color-mix(in srgb, var(--catmat-arc) 16%, transparent);
    --catmat-shade: var(--lu-shade, #000);
  }
  .card {
    box-sizing: border-box;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: "head" "art" "dial" "modes" "timer";
    gap: var(--lu-space-4);
    padding: var(--lu-space-5);
    color: var(--lu-ink);
    font-family: var(--lu-font);
    min-width: 0;
    max-width: 100%;
  }
  .card.has-notice { grid-template-areas: "head" "notice" "art" "dial" "modes" "timer"; }
  .card:not(.has-timer) { grid-template-areas: "head" "art" "dial" "modes"; }
  .card.has-notice:not(.has-timer) { grid-template-areas: "head" "notice" "art" "dial" "modes"; }

  catmat-lu-root[data-scheme="dark"] .card, .settings[data-scheme="dark"] { --catmat-arc: var(--catmat-ember); --catmat-on-arc: #1d0f00; color-scheme: dark; }
  .settings[data-scheme="light"] { color-scheme: light; }
  catmat-lu-root[data-scheme="light"] .card { color-scheme: light; }

  catmat-lu-button, .tile, .switch, input[type="time"] { touch-action: manipulation; }

  .head { grid-area: head; display: flex; align-items: center; justify-content: space-between; gap: var(--lu-space-3); min-width: 0; }
  .titles { display: flex; flex-wrap: wrap; align-items: center; gap: var(--lu-space-2) var(--lu-space-3); min-width: 0; flex: 1; }
  .name { margin: 0; font-size: 1.25rem; line-height: 1.25; font-weight: 600; overflow-wrap: anywhere; }
  .gear { flex: none; }

  .status {
    margin: 0;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    max-width: 100%;
    padding: 3px 10px 3px 8px;
    border-radius: var(--lu-radius-pill, 999px);
    background: var(--lu-material-control);
    font-size: var(--lu-type-label);
    font-weight: 500;
    line-height: 1.3;
    color: var(--lu-ink-2);
    transition: background var(--lu-motion-label) var(--lu-ease), color var(--lu-motion-label) var(--lu-ease);
  }
  .status.active { background: var(--lu-accent-soft); color: var(--lu-ink); }
  .glyph { width: 1.2em; height: 1.2em; min-width: 16px; min-height: 16px; flex: none; fill: currentColor; }
  .glyph.live { color: var(--catmat-arc); }
  .sending, .arming-spin { width: 14px; height: 14px; flex: none; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--catmat-arc) 30%, transparent); border-top-color: var(--catmat-arc); animation: spin 900ms linear infinite; }
  .arming-spin { width: 16px; height: 16px; }
  .visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

  .art { grid-area: art; display: grid; place-items: center; min-width: 0; max-width: 100%; }
  .art-svg { width: 100%; max-height: 176px; aspect-ratio: 342 / 220; overflow: visible; display: block; }

  .card > .notice { grid-area: notice; }
  .notice {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--lu-space-2) var(--lu-space-3);
    padding: var(--lu-space-3) var(--lu-space-4);
    border-radius: var(--lu-radius-row);
    background: var(--lu-material-control);
    color: var(--lu-ink);
    min-width: 0;
    max-width: 100%;
  }
  .notice p { margin: 0; flex: 1 1 10rem; min-width: 0; font-size: var(--lu-type-body); line-height: 1.4; overflow-wrap: anywhere; }
  .notice.offline { align-items: flex-start; }
  .notice.offline .glyph { width: 1.4em; height: 1.4em; min-width: 22px; min-height: 22px; margin-top: 1px; color: var(--lu-danger); }
  .notice.arming {
    padding: var(--lu-space-2) var(--lu-space-3);
    background: var(--lu-accent-soft);
    border: 1px solid color-mix(in srgb, var(--catmat-arc) 28%, transparent);
  }
  .notice.arming p { font-size: var(--lu-type-label); font-weight: 500; color: var(--lu-ink); }
  .notice.arming .retry { --lu-target: 44px; flex: none; margin-inline-start: auto; }

  .dial { grid-area: dial; min-width: 0; max-width: 100%; margin-top: calc(var(--lu-space-1) * -1); }
  .dial-controls { display: flex; align-items: center; justify-content: space-between; padding-inline: clamp(0px, calc(16.7% - 24px), 28px); }
  .dial-controls .power { --lu-target: 56px; }

  .modes { grid-area: modes; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--lu-space-3); min-width: 0; max-width: 100%; }
  .tile { display: flex; align-items: center; gap: var(--lu-space-3); min-width: 0; min-height: 56px; box-sizing: border-box; padding: var(--lu-space-2) var(--lu-space-3); font: inherit; font-size: var(--lu-type-body); color: var(--lu-ink); text-align: start;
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

  .timer {
    grid-area: timer;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--lu-space-2) var(--lu-space-3);
    border-top: 1px solid var(--lu-edge);
    padding-top: var(--lu-space-4);
    min-width: 0;
    max-width: 100%;
  }
  .timer-head { display: grid; gap: 2px; min-width: 0; flex: 1 1 auto; }
  .timer-label { color: var(--lu-ink); font: 500 var(--lu-type-label)/1.25 var(--lu-font); overflow-wrap: anywhere; }
  .left { margin: 0; display: inline-flex; align-items: center; gap: 6px; font-size: var(--lu-type-label); line-height: 1.25; color: var(--lu-ink-2); font-variant-numeric: tabular-nums; min-width: 0; }
  .left .glyph { width: 1.1em; height: 1.1em; min-width: 15px; min-height: 15px; }
  .timer-control { display: flex; flex: 0 1 auto; align-items: center; gap: var(--lu-space-2); min-width: 0; max-width: 100%; }
  .timer-value {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--lu-space-1);
    min-width: 72px;
    min-height: var(--lu-target);
    padding: 0 var(--lu-space-3);
    border: 1px solid var(--lu-edge-raised);
    border-radius: var(--lu-radius-control);
    color: var(--lu-ink);
    background: var(--lu-material-well);
    box-shadow: var(--lu-neumorphic-inset);
    font: 600 var(--lu-type-body)/1 var(--lu-font);
    font-variant-numeric: tabular-nums;
    user-select: none;
    -webkit-user-select: none;
  }
  .timer-value:focus-visible { outline: none; box-shadow: var(--lu-focus-ring); }
  .timer-unit { color: var(--lu-ink-2); font-size: var(--lu-type-label); font-weight: 500; }
  .timer.disabled .timer-value { opacity: var(--lu-material-disabled-opacity); }

  .message { display: flex; align-items: center; gap: var(--lu-space-3); grid-template-areas: none; }
  .message p { margin: 0; color: var(--lu-ink-2); }

  /* The sheet content */
  .settings { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--lu-space-4); color: var(--lu-ink); font-family: var(--lu-font); padding-block-end: var(--lu-space-2); min-width: 0; max-width: 100%; }
  .group { display: grid; gap: var(--lu-space-3); min-width: 0; max-width: 100%; }
  .group + .group { border-top: 1px solid var(--lu-edge); padding-top: var(--lu-space-4); }
  .group-head { display: flex; align-items: center; justify-content: space-between; gap: var(--lu-space-3); min-height: var(--lu-target); min-width: 0; }
  h3 { margin: 0; font-size: var(--lu-type-body); font-weight: 600; line-height: 1.3; min-width: 0; overflow-wrap: anywhere; }
  .field { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--lu-space-2) var(--lu-space-3); min-height: var(--lu-target); font-size: var(--lu-type-body); min-width: 0; }
  input[type="time"] { box-sizing: border-box; max-width: 100%; min-height: var(--lu-target); padding: 0 var(--lu-space-3); font: inherit; font-variant-numeric: tabular-nums; color: var(--lu-ink); background: var(--lu-material-control);
    border: 1px solid var(--lu-edge-raised); border-radius: var(--lu-radius-control); }
  input[type="time"]:focus-visible { outline: none; box-shadow: var(--lu-focus-ring); }
  input[type="time"]:disabled { opacity: var(--lu-material-disabled-opacity); }
  .switch { position: relative; flex: none; width: 56px; height: 32px; padding: 0; border-radius: 16px; cursor: pointer; background: var(--lu-material-control); border: 1px solid var(--lu-track-readable); transition: background var(--lu-motion-label) var(--lu-ease); }
  .switch::before { content: ""; position: absolute; inset: -8px 0; }
  .switch:focus-visible { outline: none; box-shadow: var(--lu-focus-ring); }
  .switch:disabled { opacity: var(--lu-material-disabled-opacity); cursor: default; }
  .switch .knob { position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; background: var(--lu-ink-2); color: transparent; transition: transform var(--lu-motion-label) var(--lu-ease); }
  .switch .knob svg { width: 16px; height: 16px; fill: currentColor; }
  .switch[aria-checked="true"] { background: var(--catmat-arc); border-color: var(--catmat-arc); }
  .switch[aria-checked="true"] .knob { transform: translateX(24px); background: var(--catmat-on-arc); color: var(--catmat-arc); }
  .settings-actions { border-top: 1px solid var(--lu-edge); padding-top: var(--lu-space-4); display: flex; flex-wrap: wrap; gap: var(--lu-space-3); min-width: 0; }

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

  /* Heat shimmer: three thin ribbons rise from the pad. One authored moment: they exist only while actively heating. */
  [data-status="heating"] .art-svg .wisp, [data-status="fast"] .art-svg .wisp, [data-status="sleep"] .art-svg .wisp { animation: rise 4s var(--lu-ease) infinite; }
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
    .sending, .arming-spin { animation: none; border-top-color: color-mix(in srgb, var(--catmat-arc) 30%, transparent); background: var(--catmat-arc); }
    [data-mode] .art-svg .wisp, [data-mode] .art-svg .halo { animation: none; }
    [data-status="heating"] .art-svg .wisp, [data-status="fast"] .art-svg .wisp, [data-status="sleep"] .art-svg .wisp { opacity: calc(.18 + var(--e, 0) * .35); }
    .art-svg .tint, .art-svg .halo, .switch, .switch .knob, .tile, .status { transition-duration: var(--lu-motion-reduce); }
  }

  @container (min-width: 600px) {
    .card {
      grid-template-columns: minmax(0, .92fr) minmax(0, 1.08fr);
      grid-template-areas:
        "head head"
        "art dial"
        "art modes"
        "art timer";
      column-gap: var(--lu-space-7);
      row-gap: var(--lu-space-4);
      align-content: start;
      padding: var(--lu-space-6);
    }
    .card.has-notice {
      grid-template-areas:
        "head head"
        "notice notice"
        "art dial"
        "art modes"
        "art timer";
    }
    .card:not(.has-timer) {
      grid-template-areas:
        "head head"
        "art dial"
        "art modes";
    }
    .card.has-notice:not(.has-timer) {
      grid-template-areas:
        "head head"
        "notice notice"
        "art dial"
        "art modes";
    }
    .art { align-self: center; padding-block: var(--lu-space-2); }
    .art-svg { max-height: none; }
  }
`;
