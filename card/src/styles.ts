import { css } from "lit";
import { artStyles } from "./art.ts";

export const cardStyles = css`
  ${artStyles}
  :host, ha-card { display: block; min-width: 0; max-width: 100%; }
  .card, .settings {
    --catmat-ember: var(--state-climate-heat-color, #ff8100);
    --catmat-arc: color-mix(in srgb, var(--catmat-ember) 45%, #911800);
    --catmat-on-arc: white;
    --lu-accent: var(--catmat-arc);
    --lu-accent-ink: var(--catmat-on-arc);
    --lu-accent-soft: color-mix(in srgb, var(--catmat-arc) 13%, transparent);
    font-family: var(--lu-font);
    font-size: var(--lu-type-body);
    font-variant-numeric: tabular-nums;
    color: var(--lu-ink);
    color-scheme: light;
    overflow-wrap: anywhere;
    line-height: 1.35;
  }
  catmat-lu-root[data-scheme="dark"] .card, .settings[data-scheme="dark"] {
    --catmat-arc: var(--catmat-ember);
    --catmat-on-arc: #1d0f00;
    color-scheme: dark;
  }
  .card { container: mat / inline-size; padding: 16px 16px 8px; }
  .card *, .settings * { box-sizing: border-box; min-width: 0; }
  button, input, catmat-lu-button { touch-action: manipulation; }
  button { color: inherit; font: inherit; cursor: pointer; padding: 0; border: none; background: transparent; -webkit-tap-highlight-color: transparent; }
  button:disabled, input:disabled { opacity: var(--lu-material-disabled-opacity); cursor: default; }
  button:focus-visible, input:focus-visible, .timer-value:focus-visible { outline: none; box-shadow: var(--lu-focus-ring); }
  h2, h3, p { margin: 0; }
  .glyph { flex: none; width: 1.25em; height: 1.25em; fill: currentColor; }
  .head, .summary, .current, .status, .timer, .timer-control, .timer-title, .schedule, .tile, .message, .notice { display: flex; align-items: center; }
  .head { gap: 8px; }
  .titles { flex: 1; }
  .name { font-size: 1.2rem; line-height: 1.25; font-weight: 600; }
  .gear, .power { flex: none; }
  .summary { gap: 4px 12px; flex-wrap: wrap; margin-top: 4px; color: var(--lu-ink-2); font-size: var(--lu-type-label); }
  .status, .current { gap: 4px; }
  .status { font-weight: 500; color: var(--lu-ink); }
  .live { color: var(--catmat-arc); }
  .sending, .arming-spin { width: 15px; height: 15px; flex: none; border-radius: 50%; border: 2px solid var(--lu-accent-soft); border-top-color: var(--catmat-arc); }
  .visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .message { padding: 20px; gap: 12px; }
  .notice { flex-wrap: wrap; gap: 8px; padding: 12px; border-radius: var(--lu-radius-row); background: var(--lu-material-control); font-size: var(--lu-type-label); }
  .card > .notice { margin-block-start: 12px; }
  .notice p { flex: 1 1 10rem; }
  .offline .glyph { color: var(--lu-danger); }
  .arming { background: var(--lu-accent-soft); padding-block: 6px; }
  .retry { margin-inline-start: auto; }

  .body { display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; gap: 16px; padding-top: 12px; }
  .art, .picture { width: 100%; height: 100%; display: block; }
  .picture { border-radius: var(--lu-radius-row); }
  .dial-controls { display: flex; justify-content: space-between; margin: -18px 14% 0; }
  .dial-controls catmat-lu-button { position: relative; --lu-target: 52px; }
  .actions { display: grid; align-content: center; gap: 12px; }
  .actions:empty { display: none; }
  .modes { display: flex; flex-wrap: wrap; gap: 10px; }
  .tile {
    flex: 1 1 7rem; justify-content: center; gap: 10px; padding: 10px 12px;
    min-height: 52px; font-weight: 500; border-radius: var(--lu-radius-pill, 999px);
    background: var(--lu-material-control); border: 1px solid var(--lu-edge-raised);
  }
  .tile-icon { position: relative; display: grid; flex: none; }
  .tile .glyph { color: var(--lu-ink-2); width: 22px; height: 22px; }
  .tile .badge { position: absolute; right: -5px; bottom: -4px; width: 14px; height: 14px; transform: scale(0); fill: var(--catmat-arc); }
  .badge path { fill: var(--catmat-on-arc); }
  .tile[aria-pressed="true"] { background: var(--lu-accent-soft); border-color: var(--catmat-arc); }
  .tile[aria-pressed="true"] .badge { transform: scale(1); }
  .tile[aria-pressed="true"] .glyph { color: var(--catmat-arc); }
  .timer { flex-wrap: wrap; justify-content: space-between; gap: 10px 8px; }
  .timer-title { gap: 8px; font-weight: 500; }
  .left { display: block; margin-top: 2px; font-size: var(--lu-type-label); color: var(--lu-ink-2); }
  .timer-control { background: var(--lu-material-control); border-radius: var(--lu-radius-pill, 999px); justify-content: space-between; margin-inline-start: auto; }
  .timer-value { display: flex; align-items: baseline; justify-content: center; min-width: 4ch; gap: .2em; font-weight: 600; border-radius: var(--lu-radius-control); }
  .timer-unit { font-weight: 400; }
  .schedule { min-height: var(--lu-target); gap: 8px; border-top: 1px solid var(--lu-edge); text-align: start; font-size: var(--lu-type-label); }
  .schedule .glyph { width: 20px; height: 20px; color: var(--lu-ink-2); }
  .schedule span { flex: 1; }
  .schedule:dir(rtl) .glyph:last-child { transform: rotate(180deg); }
  @container mat (max-width: 275px) {
    .head { display: grid; grid-template-columns: 1fr auto auto; }
    .titles { display: contents; }
    .summary { grid-column: 1 / -1; grid-row: 2; margin-top: 0; }
    .dial-controls { margin: 2px 10% 0; }
    .tile { gap: 6px; padding-inline: 6px; }
    .timer-control { flex: auto; }
  }
  @container mat (min-width: 560px) {
    .head { padding-inline: 6px; }
    .body { grid-template-columns: minmax(0, 1fr) minmax(270px, 1fr); gap: clamp(20px, 5cqi, 64px); padding: 8px 6px 12px; }
    .actions { gap: 20px; }
    .modes { gap: 12px; }
    .tile { min-height: 56px; }
    .schedule { padding-block: 14px; font-size: var(--lu-type-body); }
    .timer { gap: 12px; }
    .timer-title { gap: 6px; }
  }
  @container mat (min-width: 820px) {
    .body { padding-inline: 4cqi; }
    .dial { --mat-dial-size: 390px; }
  }
  @media (hover: hover) and (pointer: fine) {
    .tile:enabled:hover { border-color: var(--lu-ink-2); }
    .schedule:hover .glyph:last-child { color: var(--catmat-arc); }
  }

  .settings, .group { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .settings { gap: 20px; padding-bottom: 8px; }
  .group + .group, .settings-actions { padding-top: 16px; border-top: 1px solid var(--lu-edge); }
  h3 { font-size: 1.08rem; font-weight: 600; }
  .field, .group-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: var(--lu-target); flex-wrap: wrap; }
  input[type="time"] { max-width: 100%; min-height: var(--lu-target); padding-inline: 12px; font: inherit; color: inherit; background: var(--lu-material-control); border: 1px solid var(--lu-edge-raised); border-radius: var(--lu-radius-control); }
  .switch { flex: none; display: grid; place-items: center; width: 56px; height: 48px; position: relative; }
  .switch::before { content: ""; position: absolute; inset: 8px 0; border: 1px solid var(--lu-track-readable); border-radius: 16px; background: var(--lu-material-control); }
  .knob { position: absolute; top: 12px; left: 4px; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; background: var(--lu-ink-2); color: transparent; }
  .knob svg { width: 16px; height: 16px; fill: currentColor; }
  .switch[aria-checked="true"]::before { background: var(--catmat-arc); border-color: var(--catmat-arc); }
  .switch[aria-checked="true"] .knob { transform: translateX(24px); background: var(--catmat-on-arc); color: var(--catmat-arc); }
  @media (prefers-reduced-motion: no-preference) {
    .tile, .knob, .badge, .power, .dial-controls catmat-lu-button { transition: transform 180ms var(--lu-ease), background-color 150ms ease, border-color 150ms ease; }
    .tile:enabled:active, .power:not([disabled]):active, .dial-controls catmat-lu-button:not([disabled]):active { transform: scale(.95); }
    .sending, .arming-spin { animation: spin 900ms linear infinite; }
    .card[data-paused] :is(.sending, .arming-spin) { animation-play-state: paused; }
  }
  @keyframes spin { to { transform: rotate(360deg); } }
`;
