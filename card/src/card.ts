// `custom:catmat-card`: the bed on one face. Name and settings, the dial with the bed's temperature, what it is
// doing in plain words, one main button, the two modes, how long, the schedule and the last day's curve. Laid out by
// the card's own width: one column, then dial beside words and buttons, then the buttons in two columns. The curve is
// always across the bottom.
import { LitElement, css, html, nothing } from "lit";
import { live } from "lit/directives/live.js";
import { observeInView, renderIcon } from "lucent-ha";
import { clockText, fromC, tempText, type Hass } from "./core/hass.ts";
import { HOURS_MAX, HOURS_MIN, MAX_C, warming, type Mat } from "./core/mat.ts";
import { measuredText, say, scheduleSummary, startsSoon } from "./core/words.ts";
import { Controller } from "./ui/controller.ts";
import type { CatmatConfig } from "./ui/editor.ts";
import { picture } from "./ui/picture.ts";
import { settingsSheet, settingsStyles, type Tab } from "./ui/settings.ts";

/** The pad's colour and halo start here and reach full at the hottest setting: faint at room temperature. */
const ROOM_C = 18;

function warmthOf(mat: Mat): number {
  if (!mat.reachable || !mat.power || mat.measuredC === null) return 0;
  return Math.min(1, Math.max(0.08, (mat.measuredC - ROOM_C) / (MAX_C - ROOM_C)));
}

export class CatmatCard extends LitElement {
  static properties = { config: { state: true }, open: { state: true }, tab: { state: true } };
  declare config: CatmatConfig | undefined;
  declare open: boolean;
  declare tab: Tab;

  private readonly ctl = new Controller();
  private latest: Hass | undefined;
  private stopWatching: (() => void)[] = [];

  constructor() {
    super();
    this.config = undefined;
    this.open = false;
    this.tab = "schedule";
  }

  static getConfigElement(): HTMLElement {
    return document.createElement("catmat-card-editor");
  }

  static getStubConfig(hass: Hass): Partial<CatmatConfig> {
    const bed = Object.values(hass.entities ?? {}).find((e) => e?.platform === "catmat" && e.entity_id.startsWith("climate."));
    return { entity: bed?.entity_id ?? "" };
  }

  setConfig(config: CatmatConfig): void {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    this.config = { ...config };
    this.sync();
  }

  set hass(hass: Hass) {
    this.latest = hass;
    this.sync();
  }

  get hass(): Hass | undefined {
    return this.latest;
  }

  private sync(): void {
    if (this.latest && this.config?.entity) this.ctl.update(this.latest, this.config.entity);
  }

  getCardSize(): number {
    return 12;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.stopWatching = [
      this.ctl.subscribe(() => this.requestUpdate()),
      observeInView(this, (visible) => this.ctl.setVisible(visible)),
    ];
    this.sync();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    for (const stop of this.stopWatching) stop();
    this.stopWatching = [];
    this.open = false;
    this.ctl.dispose();
  }

  private art(mat: Mat, on: boolean) {
    const image = this.config?.image;
    const warmth = warmthOf(mat);
    if (image?.startsWith("data:image/webp;base64,")) {
      return html`<span class="glow" style=${`opacity:${warmth}`}></span><img class=${this.config!.image_fit === "cover" ? "cover" : "contain"} src=${image} alt="" draggable="false" />`;
    }
    return picture({ warmth, warming: on && mat.reachable && mat.link !== "reconnecting" && warming(mat) });
  }

  private toggle(key: "fast" | "sleep", icon: string, title: string, line: string, mat: Mat) {
    const on = this.ctl.shown(key, mat[key]);
    if (on === null) return nothing;
    const busy = this.ctl.ops.pending(key);
    return html`<button type="button" class=${`tile ${key}`} aria-pressed=${String(on)} aria-busy=${String(busy)} ?disabled=${!mat.usable} @click=${() => this.ctl[key](!on)}>
      <span class="tile-icon">${busy ? html`<span class="spin" aria-hidden="true"></span>` : renderIcon(icon)}</span>
      <span class="tile-text"><span class="tile-title">${title}</span><span class="tile-line">${line}</span></span>
    </button>`;
  }

  private controls(mat: Mat, now: number) {
    const { ctl } = this;
    const { ops } = ctl;
    const on = ctl.shown("power", mat.power);
    const hours = ctl.shown("hours", mat.hours);
    const schedule = {
      on: ctl.shown("schedule", mat.schedule.on),
      start: ctl.shown("start", mat.schedule.start),
      hours: ctl.shown("duration", mat.schedule.hours),
      repeat: ctl.shown("repeat", mat.schedule.repeat),
    };
    const back = ctl.backC;
    const fastLine = back === null ? `${tempText(MAX_C, mat.unit)} for a quick warm up` : `${tempText(MAX_C, mat.unit)}, then back to ${tempText(back, mat.unit)}`;
    const error = ops.error("fast") || ops.error("sleep");
    return html`
      ${mat.reachable ? html`<div class="main">
        <catmat-lu-button fill kind=${on || startsSoon(schedule, now) ? "secondary" : "primary"} icon=${on ? "mdi:power" : "mdi:fire"}
          ?loading=${ops.pending("power")} ?disabled=${!mat.usable} @click=${() => ctl.power(!on)}>${on ? "Turn off" : "Warm the bed"}</catmat-lu-button>
        ${ops.error("power") ? html`<p class="error" role="alert">${ops.error("power")}</p>` : nothing}
      </div>` : nothing}
      ${mat.fast !== null || mat.sleep !== null ? html`<div class="toggles">
        ${this.toggle("fast", "mdi:lightning-bolt", "Fast heat", fastLine, mat)}
        ${this.toggle("sleep", "mdi:weather-night", "Sleep", "Cooler in steps, 8 hours", mat)}
      </div>` : nothing}
      ${error ? html`<p class="error" role="alert">${error}</p>` : nothing}
      ${!ctl.roles.timer || !mat.reachable || hours === null ? nothing : html`<catmat-lu-hours class="hours"
        label=${on && mat.endsAt !== null ? `Off at ${clockText(ctl.hass, mat.endsAt)}` : "Runs for"} unit="h"
        decrease-label="One hour less," increase-label="One hour more,"
        .value=${live(hours)} min=${HOURS_MIN} max=${HOURS_MAX} ?disabled=${!mat.usable} error=${ops.error("hours")}
        @lu-change=${(event: CustomEvent<{ value: number }>) => ctl.hours(event.detail.value)}></catmat-lu-hours>`}
      ${ctl.roles.schedule ? html`<button type="button" class="row" @click=${() => this.show("schedule")}>
        ${renderIcon("mdi:calendar-clock")}<span class="row-text">${mat.reachable
          ? html`<span class="row-label">Schedule</span><span>${scheduleSummary(ctl.hass, schedule)}</span>`
          : html`<span>Schedule</span>`}</span>${renderIcon("mdi:chevron-right")}
      </button>` : nothing}`;
  }

  private notice(mat: Mat) {
    const stuck = mat.link === "no_controls";
    if (!stuck && !(mat.link === "enabling" && this.ctl.slowStart)) return nothing;
    return html`<div class="notice" role="status">
      <p>${stuck ? "The bed is online but does not take commands yet. Home Assistant keeps trying" : "Still getting the buttons ready"}</p>
      ${this.ctl.roles.refresh ? html`<catmat-lu-button icon="mdi:refresh" ?loading=${this.ctl.ops.pending("refresh")} @click=${() => this.ctl.refresh()}>Try again</catmat-lu-button>` : nothing}
      ${this.ctl.ops.error("refresh") ? html`<p class="error" role="alert">${this.ctl.ops.error("refresh")}</p>` : nothing}
    </div>`;
  }

  private show(tab: Tab): void {
    this.tab = tab;
    this.open = true;
  }

  render() {
    const { config, ctl } = this;
    const mat = ctl.mat;
    if (!config || !this.latest) return nothing;
    const climate = this.latest.states[config.entity];
    if (!mat || !climate) {
      return html`<ha-card><catmat-lu-root mode="card"><p class="empty">Pick the bed in this card's settings.</p></catmat-lu-root></ha-card>`;
    }
    const now = Date.now();
    const said = say(ctl.hass, mat, now, ctl.backC);
    const name = config.name || String(climate.attributes.friendly_name ?? "Cat bed");
    const on = ctl.shown("power", mat.power);
    const gone = !mat.reachable;
    return html`<ha-card><catmat-lu-root mode="card">
      <div class="wrap" data-link=${mat.link}>
        <div class="layout">
          <header>
            <span class="name">${name}</span>
            <catmat-lu-button kind="quiet" icon-only icon="mdi:cog" label="Bed settings" @click=${() => this.show(this.tab)}></catmat-lu-button>
          </header>
          <catmat-dial class="dial"
            .value=${gone ? null : ctl.shown("target", mat.targetC)} .measured=${mat.measuredC} .caption=${measuredText(ctl.hass, mat, now)} .unit=${mat.unit} .on=${!gone && on}
            .disabled=${!mat.usable} .pending=${ctl.ops.pending("target")} .stepping=${ctl.stepping} .error=${ctl.ops.error("target")} .art=${this.art(mat, on)}
            @catmat-set=${(event: CustomEvent<{ value: number }>) => ctl.target(event.detail.value)}
            @catmat-step=${(event: CustomEvent<{ by: number }>) => ctl.stepTarget(event.detail.by)}></catmat-dial>
          <div class="side" ?data-gone=${gone}>
            <div class="words">
              <h2 aria-live="polite">${said.headline}</h2>
              <p class="line">${said.line}</p>
              ${this.notice(mat)}
            </div>
            <div class="controls">${this.controls(mat, now)}</div>
          </div>
          ${ctl.dayRoles ? html`<catmat-day class="day" .hass=${ctl.hass} .series=${ctl.series} .revision=${ctl.seriesAt} .unit=${mat.unit} .sensorUnit=${ctl.day().unit} .targetC=${mat.targetC} .now=${now}></catmat-day>` : nothing}
        </div>
      </div>
      ${settingsSheet(ctl, mat, this.open, this.tab, (tab) => (this.tab = tab), () => (this.open = false))}
    </catmat-lu-root></ha-card>`;
  }

  static styles = [
    settingsStyles,
    css`
      :host { display: block; --catmat-heat-light: var(--state-climate-heat-color, #ff8100); --catmat-heat: color-mix(in srgb, var(--catmat-heat-light) 76%, var(--primary-text-color)); --catmat-quiet: color-mix(in srgb, var(--primary-text-color) 52%, transparent); }
      ha-card { display: block; height: 100%; overflow: hidden; }
      .wrap { container: catmat / inline-size; }
      .layout { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-areas: "head" "dial" "side" "day"; gap: var(--lu-space-3); padding: var(--lu-space-2) var(--lu-space-4) var(--lu-space-4); }
      header { grid-area: head; display: flex; align-items: center; justify-content: space-between; gap: var(--lu-space-2); min-height: var(--lu-target); margin-bottom: calc(-1 * var(--lu-space-2)); }
      .name { min-width: 0; overflow-wrap: anywhere; font-size: var(--lu-type-label); line-height: 1.4; color: var(--lu-ink-2); }
      header catmat-lu-button { flex: none; margin-right: calc(-1 * var(--lu-space-2)); }
      .dial { grid-area: dial; }
      .side { grid-area: side; display: flex; flex-direction: column; gap: var(--lu-space-3); min-width: 0; }
      .words { text-align: center; min-width: 0; }
      h2 { margin: 0; font-size: var(--lu-type-title); font-weight: 650; line-height: 1.2; letter-spacing: -0.01em; overflow-wrap: anywhere; }
      .line { margin: var(--lu-space-1) 0 0; min-height: 1.45em; font-size: var(--lu-type-body); line-height: 1.45; color: var(--lu-ink-2); font-variant-numeric: tabular-nums; text-wrap: balance; }
      .notice { display: grid; justify-items: center; gap: var(--lu-space-2); margin-top: var(--lu-space-3); padding: var(--lu-space-3); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-tile); background: var(--lu-tile); }
      .notice p { margin: 0; font-size: var(--lu-type-label); line-height: 1.45; }
      .controls { display: flex; flex-direction: column; gap: var(--lu-space-3); min-width: 0; }
      catmat-lu-button[fill] { width: 100%; }
      .toggles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--lu-space-2); }
      .tile { display: flex; flex-direction: column; align-items: flex-start; gap: var(--lu-space-2); min-height: var(--lu-row); padding: var(--lu-space-3); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-tile); background: var(--lu-tile); color: var(--lu-ink); font: inherit; text-align: start; cursor: pointer; -webkit-tap-highlight-color: transparent; }
      .tile[aria-pressed="true"] { border-color: var(--catmat-heat); box-shadow: inset 0 0 0 1px var(--catmat-heat); background: color-mix(in srgb, var(--catmat-heat-light) 16%, var(--lu-tile)); }
      .tile:active:not(:disabled) { scale: var(--lu-scale-pressed); }
      .tile:disabled { cursor: not-allowed; opacity: var(--lu-material-disabled-opacity); }
      .tile-icon { display: grid; place-items: center; width: 24px; height: 24px; --mdc-icon-size: 24px; }
      .tile[aria-pressed="true"] .tile-icon { color: var(--catmat-heat); }
      .tile-icon svg, .row svg { width: 24px; height: 24px; fill: currentColor; }
      .tile-text { display: grid; gap: 2px; min-width: 0; max-width: 100%; }
      .tile-title { font-size: var(--lu-type-body); font-weight: 600; line-height: 1.25; }
      .tile-line { font-size: var(--lu-type-label); line-height: 1.35; color: var(--lu-ink-2); overflow-wrap: anywhere; text-wrap: balance; font-variant-numeric: tabular-nums; }
      .tile[aria-pressed="true"] .tile-line { color: var(--lu-ink); }
      .spin { width: 18px; height: 18px; box-sizing: border-box; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; }
      .row { display: flex; align-items: center; gap: var(--lu-space-3); min-height: 58px; padding: var(--lu-space-1) var(--lu-space-3) var(--lu-space-1) var(--lu-space-4); border: 1px solid var(--lu-edge); border-radius: calc(var(--lu-target) / 2 + 5px); background: var(--lu-tile); color: var(--lu-ink); font: inherit; font-size: var(--lu-type-label); line-height: 1.3; text-align: start; cursor: pointer; --mdc-icon-size: 24px; }
      .row > * { flex: none; }
      .row > .row-text { display: grid; flex: 1 1 auto; min-width: 0; font-weight: 600; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
      .row-label { font-weight: 400; color: var(--lu-ink-2); }
      .row:active { background: var(--lu-material-press-wash); }
      :is(.tile, .row):focus-visible { outline: 3px solid var(--lu-ink); outline-offset: 2px; }
      .day { grid-area: day; }
      .error { display: block; margin: 0; font-size: var(--lu-type-label); line-height: 1.4; color: var(--lu-ink); }
      .empty { margin: 0; padding: var(--lu-space-5); }
      /* Values that are only remembered are dimmed; a bed that cannot be reached is greyed. */
      /* Dimming never touches words or the arc: they still have to be read. */
      [data-link="reconnecting"] .dial { filter: saturate(0.5); --catmat-art-dim: 0.6; }
      [data-link="reconnecting"] .words h2 { color: var(--lu-ink-2); }
      :is([data-link="no_power"], [data-link="no_wifi"], [data-link="offline"]) .dial { filter: grayscale(1); --catmat-art-dim: 0.6; }
      @container catmat (min-width: 560px) {
        .layout { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-areas: "head head" "dial side" "day day"; column-gap: var(--lu-space-5); }
        .dial, .side { align-self: center; }
        .words { text-align: start; }
        .notice { justify-items: start; }
        .day { --catmat-strip: 110px; }
      }
      /* The buttons pair up in two columns with the same edges in every row, centred to the dial. */
      @container catmat (min-width: 900px) {
        .layout { grid-template-columns: minmax(0, 340px) minmax(0, 1fr); column-gap: var(--lu-space-6); }
        .side { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--lu-space-3); }
        .controls, .toggles { display: contents; }
        .words { grid-area: 1 / 1; align-self: center; }
        .main { grid-area: 1 / 2; align-self: center; }
        .tile.fast { grid-area: 2 / 1; }
        .tile.sleep { grid-area: 2 / 2; }
        .tile:only-child { grid-column: 1 / -1; }
        .hours { grid-area: 3 / 1; }
        .row { grid-area: 3 / 2; }
        .error { grid-column: 1 / -1; }
        .side[data-gone] .words { grid-column: 1 / -1; }
        .side[data-gone] .row, .controls:not(:has(.hours)) .row { grid-column: 1 / -1; }
      }
      @media (hover: hover) and (pointer: fine) { :is(.tile, .row):hover:not(:disabled) { background-image: linear-gradient(var(--lu-material-hover-wash), var(--lu-material-hover-wash)); } }
      @media (prefers-reduced-motion: no-preference) {
        .spin { animation: turn 0.9s linear infinite; }
      }
      @keyframes turn { to { rotate: 1turn; } }
      @media (forced-colors: active) { .tile[aria-pressed="true"] { border: 3px solid Highlight; } }
    `,
  ];
}
