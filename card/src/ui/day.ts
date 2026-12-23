// The last 24 hours as one strip he drags: warm time as a filled shape (taller is warmer), no power or no
// connection as hatched gaps, the sum at the end and the moment under the finger on the line below. It goes back to
// now after a few seconds. Sideways drags belong to the strip, up and down scroll the page.
import { LitElement, css, html, nothing, svg, type PropertyValues } from "lit";
import { fireHaptic } from "lucent-ha";
import { DAY_MS, stretchAt, stretches, warmMs, type Kind, type Series, type Stretch } from "../core/day.ts";
import { clockText, durationText, tempText, type Hass, type Unit } from "../core/hass.ts";
import { MAX_C, MIN_C } from "../core/mat.ts";

const BACK_TO_NOW_MS = 8_000;
const KEY_STEP_MS = 15 * 60_000;
const WORDS: Record<Kind, string> = { warm: "warm", off: "off", no_power: "no power", no_wifi: "no Wi-Fi", offline: "not connected" };

const height = (tempC: number | null): number => (tempC === null ? 55 : 30 + 70 * Math.min(1, Math.max(0, (tempC - MIN_C) / (MAX_C - MIN_C))));

export class CatmatDay extends LitElement {
  static properties = {
    series: { attribute: false }, revision: { attribute: false }, hass: { attribute: false }, unit: { attribute: false },
    sensorUnit: { attribute: false }, now: { attribute: false },
  };
  declare series: Series | null;
  declare revision: number;
  declare hass: Hass | undefined;
  declare unit: Unit;
  /** The unit the recorder stored temperatures in. */
  declare sensorUnit: string;
  declare now: number;

  private list: Stretch[] = [];
  /** The moment under the finger; null follows now. */
  private at: number | null = null;
  private drag: { id: number; x: number; y: number; held: boolean } | null = null;
  private x = 0;
  private frame = 0;
  private back: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
    this.series = null;
    this.revision = 0;
    this.hass = undefined;
    this.unit = "°C";
    this.sensorUnit = "°C";
    this.now = 0;
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (!changed.has("series") && !changed.has("revision") && !changed.has("now") && !changed.has("sensorUnit")) return;
    this.list = this.series ? stretches(this.series, this.now - DAY_MS, this.now, this.sensorUnit) : [];
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.back);
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.drag = null;
    this.at = null;
  }

  private momentText(at: number | null): string {
    if (!this.series || !this.hass) return "";
    const moment = at ?? this.now;
    const stretch = stretchAt(this.list, moment);
    const when = at === null ? "Now" : clockText(this.hass, at);
    if (!stretch) return `${when}, no record`;
    const what = stretch.kind === "warm" && stretch.tempC !== null ? tempText(stretch.tempC, this.unit) : WORDS[stretch.kind];
    return `${when}, ${what}`;
  }

  private paint(): void {
    const root = this.renderRoot;
    const told = this.momentText(this.at);
    const at = this.at ?? this.now;
    const percent = ((at - (this.now - DAY_MS)) / DAY_MS) * 100;
    const cursor = root.querySelector<HTMLElement>(".cursor")!;
    cursor.style.left = `${percent}%`;
    // Only while he is pointing at a moment; "now" is the right end.
    cursor.hidden = !this.series || this.at === null;
    root.querySelector(".told span")!.textContent = told;
    const track = root.querySelector(".track")!;
    track.setAttribute("aria-valuenow", String(Math.round((percent / 100) * 1440)));
    track.setAttribute("aria-valuetext", told || "Loading");
  }

  private show(at: number | null): void {
    const before = stretchAt(this.list, this.at ?? this.now)?.kind;
    this.at = at === null ? null : Math.min(this.now, Math.max(this.now - DAY_MS, at));
    if (stretchAt(this.list, this.at ?? this.now)?.kind !== before && this.drag) fireHaptic("light");
    this.paint();
  }

  private showAt(clientX: number): void {
    const box = this.renderRoot.querySelector(".track")!.getBoundingClientRect();
    this.show(this.now - DAY_MS + ((clientX - box.left) / box.width) * DAY_MS);
  }

  private returnLater(): void {
    clearTimeout(this.back);
    this.back = setTimeout(() => this.show(null), BACK_TO_NOW_MS);
  }

  private hold(event: PointerEvent): void {
    this.drag!.held = true;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    clearTimeout(this.back);
  }

  private down = (event: PointerEvent): void => {
    if (!event.isPrimary || event.button !== 0 || !this.series) return;
    this.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, held: false };
    // A finger may be about to scroll the page: wait for a sideways move or a lift.
    if (event.pointerType !== "touch") {
      this.hold(event);
      this.showAt(event.clientX);
    }
  };

  private move = (event: PointerEvent): void => {
    const drag = this.drag;
    if (drag?.id !== event.pointerId) return;
    if (!drag.held) {
      const dx = Math.abs(event.clientX - drag.x), dy = Math.abs(event.clientY - drag.y);
      if (dy > 8 && dy >= dx) this.drag = null;
      if (dx <= 8 || dx <= dy) return;
      this.hold(event);
    }
    this.x = event.clientX;
    this.frame ||= requestAnimationFrame(() => { this.frame = 0; this.showAt(this.x); });
  };

  private up = (event: PointerEvent): void => {
    if (this.drag?.id !== event.pointerId) return;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.showAt(event.clientX);
    this.drag = null;
    this.returnLater();
  };

  private cancel = (event: PointerEvent): void => {
    if (this.drag?.id !== event.pointerId) return;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.drag = null;
    this.returnLater();
  };

  private key = (event: KeyboardEvent): void => {
    if (!this.series) return;
    const from = this.at ?? this.now;
    const to = {
      ArrowLeft: from - KEY_STEP_MS, ArrowDown: from - KEY_STEP_MS, ArrowRight: from + KEY_STEP_MS, ArrowUp: from + KEY_STEP_MS,
      PageDown: from - 4 * KEY_STEP_MS, PageUp: from + 4 * KEY_STEP_MS, Home: this.now - DAY_MS, End: this.now, Escape: this.now,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    this.show(to >= this.now ? null : to);
    this.returnLater();
  };

  protected updated(): void {
    this.paint();
  }

  /** Midnight, 6, noon and 18 o'clock inside the window, away from the ends. */
  private ticks() {
    if (!this.hass) return nothing;
    const from = this.now - DAY_MS;
    const first = new Date(from);
    first.setMinutes(0, 0, 0);
    first.setHours(Math.floor(first.getHours() / 6) * 6);
    const out = [];
    for (let k = 0; k <= 5; k++) {
      const date = new Date(first);
      date.setHours(first.getHours() + k * 6);
      const percent = ((date.getTime() - from) / DAY_MS) * 100;
      if (percent >= 9 && percent <= 91) out.push(html`<span style=${`left:${percent}%`}>${clockText(this.hass, date.getTime())}</span>`);
    }
    return out;
  }

  private shape() {
    const from = this.now - DAY_MS;
    const x = (at: number): number => Math.round(((at - from) / DAY_MS) * 10000) / 10;
    let fill = "", edge = "";
    for (const stretch of this.list) {
      if (stretch.kind !== "warm") continue;
      const y = Math.round(100 - height(stretch.tempC));
      const x0 = x(stretch.from), x1 = Math.max(x0 + 2, x(stretch.to));
      fill += `M${x0} 100V${y}H${x1}V100Z`;
      edge += `M${x0} ${y}H${x1}`;
    }
    return svg`<path class="fill" d=${fill}></path><path class="edge" d=${edge}></path>`;
  }

  render() {
    const from = this.now - DAY_MS;
    const warm = warmMs(this.list);
    return html`
      <div class="head"><span class="title">Last 24 hours</span><span class="sum">${!this.series ? "" : warm < 60_000 ? "Not warm" : `${durationText(warm)} warm`}</span></div>
      <div class="track" role="slider" tabindex="0" aria-label="Last 24 hours" aria-valuemin="0" aria-valuemax="1440"
        @pointerdown=${this.down} @pointermove=${this.move} @pointerup=${this.up} @pointercancel=${this.cancel} @keydown=${this.key}>
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">${this.shape()}</svg>
        ${this.list.filter((s) => s.kind !== "warm" && s.kind !== "off").map((s) =>
          html`<i class="gap" style=${`left:${((s.from - from) / DAY_MS) * 100}%;width:${((s.to - s.from) / DAY_MS) * 100}%`}></i>`)}
        <i class="cursor"></i>
      </div>
      <div class="ticks" aria-hidden="true">${this.ticks()}</div>
      <p class="told"><span></span></p>`;
  }

  static styles = css`
    :host { display: flex; flex-direction: column; min-width: 0; }
    .head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 0 var(--lu-space-3); margin-bottom: var(--lu-space-2); font-size: var(--lu-type-label); line-height: 1.4; }
    .title { color: var(--lu-ink-2); }
    .sum { font-weight: 600; font-variant-numeric: tabular-nums; }
    .track { position: relative; flex: var(--catmat-strip-grow, 0) 0 56px; max-height: var(--catmat-strip-max, none); border-radius: var(--lu-radius-control); background: var(--lu-tile); overflow: hidden; touch-action: pan-y; cursor: crosshair; -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
    .track:focus-visible { outline: 3px solid var(--lu-ink); outline-offset: 2px; }
    svg { display: block; width: 100%; height: 100%; }
    .fill { fill: var(--catmat-heat); opacity: 0.45; }
    .edge { fill: none; stroke: var(--catmat-heat); stroke-width: 3; vector-effect: non-scaling-stroke; }
    .gap { position: absolute; top: 0; bottom: 0; min-width: 3px; background: repeating-linear-gradient(135deg, var(--lu-track-readable) 0 2px, transparent 2px 6px); border-inline: 1px solid var(--lu-track-readable); }
    .cursor { position: absolute; top: 0; bottom: 0; width: 2px; translate: -1px 0; background: var(--lu-ink); }
    .cursor[hidden] { display: none; }
    .ticks { position: relative; height: 1.5em; font-size: var(--lu-type-caption); line-height: 1.5; color: var(--lu-ink-2); }
    .ticks span { position: absolute; translate: -50% 0; white-space: nowrap; }
    .told { min-height: 1.4em; margin: 2px 0 0; font-size: var(--lu-type-label); line-height: 1.4; font-variant-numeric: tabular-nums; }
    @media (forced-colors: active) { .track { border: 1px solid CanvasText; } .edge { stroke: Highlight; } }
  `;
}
