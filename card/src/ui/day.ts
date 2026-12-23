// The last 24 hours as one temperature curve he can point at: the heat colour while the bed was on, quiet ink while
// off, a break with its word where contact was lost, and the sum in the corner. While he points or drags, the corner
// tells that moment instead; it goes back to now after a few seconds. Sideways drags belong to the curve, up and down
// scroll the page.
import { LitElement, css, html, nothing, svg, type PropertyValues } from "lit";
import { fireHaptic } from "lucent-ha";
import { DAY_MS, curve, momentAt, stretches, warmMs, type Curve, type Kind, type Lost, type Series, type Stretch } from "../core/day.ts";
import { clockText, durationText, fromC, tempText, type Hass, type Unit } from "../core/hass.ts";
import { spline, type Spline } from "../core/spline.ts";

const BACK_TO_NOW_MS = 8_000;
const KEY_STEP_MS = 15 * 60_000;
const WORDS: Record<Kind, string> = { warm: "warm", off: "off", no_power: "no power", no_wifi: "no Wi-Fi", offline: "not connected" };
const BREAKS: Record<Exclude<Lost, null>, string> = { no_power: "No power", no_wifi: "Off Wi-Fi", offline: "No contact" };
/** The plot in its own 1000 by 100 units: the line lives between TOP and BOTTOM, the two labels outside. */
const TOP = 20, BOTTOM = 78;
/** A flat day is not noise made large. */
const MIN_SPAN_C = 15;

export class CatmatDay extends LitElement {
  static properties = {
    series: { attribute: false }, revision: { attribute: false }, hass: { attribute: false }, unit: { attribute: false },
    sensorUnit: { attribute: false }, targetC: { attribute: false }, now: { attribute: false },
  };
  declare series: Series | null;
  declare revision: number;
  declare hass: Hass | undefined;
  declare unit: Unit;
  /** The unit the recorder stored temperatures in. */
  declare sensorUnit: string;
  declare targetC: number | null;
  declare now: number;

  private list: Stretch[] = [];
  private drawn: Curve = { runs: [], breaks: [], quiet: [], warm: [] };
  private lines: Spline[] = [];
  /** The lowest and highest reading drawn, and the range of the plot. */
  private range: { min: number; max: number; low: number; high: number } | null = null;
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
    this.targetC = null;
    this.now = 0;
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (!(["series", "revision", "now", "sensorUnit", "targetC"] as const).some((key) => changed.has(key))) return;
    const from = this.now - DAY_MS;
    this.list = this.series ? stretches(this.series, from, this.now, this.sensorUnit) : [];
    this.drawn = this.series ? curve(this.list, from, this.now, this.targetC) : { runs: [], breaks: [], quiet: [], warm: [] };
    let min = Infinity, max = -Infinity;
    for (const run of this.drawn.runs) for (const { c } of run) { min = Math.min(min, c); max = Math.max(max, c); }
    const spare = Math.max(0, MIN_SPAN_C - (max - min)) / 2;
    this.range = min > max ? null : { min, max, low: min - spare, high: max + spare };
    this.lines = this.drawn.runs.map((run) => spline(run.map(({ at, c }) => [this.x1000(at), this.y(c)])));
  }

  private x1000(at: number): number {
    return ((at - (this.now - DAY_MS)) / DAY_MS) * 1000;
  }

  private y(celsius: number): number {
    const { low, high } = this.range!;
    return TOP + ((high - celsius) / (high - low)) * (BOTTOM - TOP);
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
    const moment = momentAt(this.list, this.drawn, at ?? this.now);
    const when = at === null ? "Now" : clockText(this.hass, at);
    const what = moment.tempC !== null ? tempText(moment.tempC, this.unit) : moment.kind ? WORDS[moment.kind] : "no record";
    return `${when}, ${what}`;
  }

  private sum(): string {
    if (!this.series) return "";
    const warm = warmMs(this.list);
    return warm < 60_000 ? "Not warm" : `${durationText(warm)} warm`;
  }

  private paint(): void {
    const root = this.renderRoot;
    const pointing = this.series !== null && this.at !== null;
    const at = this.at ?? this.now;
    const x = this.x1000(at);
    const cursor = root.querySelector<HTMLElement>(".cursor")!;
    const dot = root.querySelector<HTMLElement>(".dot")!;
    cursor.style.left = dot.style.left = `${x / 10}%`;
    cursor.hidden = !pointing;
    const line = pointing ? this.lines.find((l) => x >= l.first && x <= l.last) : undefined;
    dot.hidden = !line;
    if (line) {
      dot.style.top = `${line.at(x)}%`;
      dot.toggleAttribute("data-on", this.drawn.warm.some((s) => at >= s.from && at <= s.to));
    }
    const told = this.momentText(this.at);
    root.querySelector(".sum")!.textContent = pointing ? told : this.sum();
    const plot = root.querySelector(".plot")!;
    plot.setAttribute("aria-valuenow", String(Math.round((x / 1000) * 1440)));
    plot.setAttribute("aria-valuetext", told || "Loading");
  }

  private show(at: number | null): void {
    const before = momentAt(this.list, this.drawn, this.at ?? this.now).kind;
    this.at = at === null ? null : Math.min(this.now, Math.max(this.now - DAY_MS, at));
    if (this.drag && momentAt(this.list, this.drawn, this.at ?? this.now).kind !== before) fireHaptic("light");
    this.paint();
  }

  private showAt(clientX: number): void {
    const box = this.renderRoot.querySelector(".plot")!.getBoundingClientRect();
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

  /** Midnight, 6, noon and 18 o'clock inside the window, as places from 0 to 100. */
  private ticks(): { percent: number; at: number }[] {
    const from = this.now - DAY_MS;
    const first = new Date(from);
    first.setMinutes(0, 0, 0);
    first.setHours(Math.floor(first.getHours() / 6) * 6);
    const out = [];
    for (let k = 0; k <= 5; k++) {
      const date = new Date(first);
      date.setHours(first.getHours() + k * 6);
      const percent = ((date.getTime() - from) / DAY_MS) * 100;
      if (percent > 1 && percent < 99) out.push({ percent, at: date.getTime() });
    }
    return out;
  }

  private plot(ticks: { percent: number; at: number }[]) {
    const x = (at: number): string => this.x1000(at).toFixed(1);
    const on = this.drawn.warm.map((s) => ({ from: this.x1000(s.from), to: this.x1000(s.to) }));
    // Off is everything that is not on: the same line, cut at the moments of switching.
    const off = [0, ...on.flatMap((s) => [s.from, s.to]), 1000];
    const area = this.lines.map((l) => (l.last > l.first ? `${l.d}L${l.last.toFixed(2)} 100L${l.first.toFixed(2)} 100Z` : "")).join("");
    const line = this.lines.map((l) => l.d).join("");
    const paint = (kind: "on" | "off") => svg`<g class=${kind} clip-path=${`url(#clip-${kind})`}>
      <path class="area" fill=${`url(#fade-${kind})`} d=${area}></path><path class="line" d=${line}></path></g>`;
    // No hairline through a break: there is nothing there, and its word stays clean.
    const lines = ticks.filter((t) => !this.drawn.breaks.some((b) => t.at >= b.from && t.at <= b.to));
    return svg`<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <clipPath id="clip-on">${on.map((s) => svg`<rect x=${s.from} y="-10" width=${s.to - s.from} height="120"></rect>`)}</clipPath>
        <clipPath id="clip-off">${on.concat([{ from: 1000, to: 1000 }]).map((_, i) => svg`<rect x=${off[i * 2]!} y="-10" width=${Math.max(0, off[i * 2 + 1]! - off[i * 2]!)} height="120"></rect>`)}</clipPath>
        ${(["on", "off"] as const).map((kind) => svg`<linearGradient id=${`fade-${kind}`} class=${kind} gradientUnits="userSpaceOnUse" x1="0" y1=${TOP} x2="0" y2="100">
          <stop class="from" offset="0"></stop><stop class="to" offset="1"></stop></linearGradient>`)}
      </defs>
      <path class="hair" d=${lines.map((t) => `M${t.percent * 10} 0V100`).join("")}></path>
      <path class="quiet" d=${this.drawn.quiet.map((s) => `M${x(s.from)} ${BOTTOM}L${x(s.to)} ${BOTTOM}`).join("")}></path>
      ${paint("off")}${paint("on")}
    </svg>`;
  }

  render() {
    const ticks = this.ticks();
    const from = this.now - DAY_MS;
    const range = this.range;
    const degrees = (c: number): string => `${fromC(c, this.unit)}°`;
    const labelled = ticks.filter((t) => t.percent >= 6 && t.percent <= 94);
    const last = labelled.at(-1)?.percent ?? 0;
    return html`
      <div class="head"><span class="title">Last 24 hours</span><span class="sum"></span></div>
      <div class="plot" role="slider" tabindex="0" aria-label="Last 24 hours" aria-valuemin="0" aria-valuemax="1440"
        @pointerdown=${this.down} @pointermove=${this.move} @pointerup=${this.up} @pointercancel=${this.cancel} @keydown=${this.key}>
        ${this.plot(ticks)}
        ${range ? html`<span class="label high" style=${`bottom:calc(${100 - this.y(range.max)}% + 1px)`}>${degrees(range.max)}</span>
          ${degrees(range.min) === degrees(range.max) ? nothing : html`<span class="label low" style=${`top:calc(${this.y(range.min)}% + 1px)`}>${degrees(range.min)}</span>`}` : nothing}
        ${this.drawn.breaks.map((b) => (b.kind ? html`<span class="break" style=${`left:${((b.from - from) / DAY_MS) * 100}%;width:${((b.to - b.from) / DAY_MS) * 100}%`}><span>${BREAKS[b.kind]}</span></span>` : nothing))}
        <i class="cursor" hidden></i><i class="dot" hidden></i>
      </div>
      <div class="ticks" aria-hidden="true">
        ${this.hass ? labelled.map((t) => html`<span style=${`left:${t.percent}%`}>${clockText(this.hass!, t.at)}</span>`) : nothing}
        ${last <= 91 ? html`<span class=${last <= 82 ? "end" : "end tight"}>Now</span>` : nothing}
      </div>`;
  }

  static styles = css`
    :host { display: block; min-width: 0; }
    .head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 0 var(--lu-space-3); margin-bottom: var(--lu-space-1); font-size: var(--lu-type-label); line-height: 1.4; }
    .title { color: var(--lu-ink-2); }
    .sum { margin-left: auto; font-weight: 600; font-variant-numeric: tabular-nums; }
    .plot { position: relative; height: var(--catmat-strip, 84px); touch-action: pan-y; cursor: crosshair; -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
    .plot:focus-visible { outline: 3px solid var(--lu-ink); outline-offset: 2px; }
    svg { display: block; width: 100%; height: 100%; }
    path { vector-effect: non-scaling-stroke; }
    .line { fill: none; stroke-width: 2.25; stroke-linecap: round; stroke-linejoin: round; }
    .on .line { stroke: var(--catmat-heat); }
    .off .line { stroke: var(--catmat-quiet); }
    stop.from { stop-color: var(--catmat-quiet); stop-opacity: 0.22; }
    .on stop.from { stop-color: var(--catmat-heat); stop-opacity: 0.34; }
    stop.to { stop-color: var(--catmat-quiet); stop-opacity: 0; }
    .on stop.to { stop-color: var(--catmat-heat); }
    .hair { fill: none; stroke: var(--lu-edge); stroke-width: 1; opacity: .5; }
    .quiet { fill: none; stroke: var(--catmat-quiet); stroke-width: 2.25; stroke-linecap: round; stroke-dasharray: 0.1 6; }
    .label { position: absolute; left: 2px; font-size: var(--lu-type-caption); line-height: 1.2; color: var(--lu-ink-2); font-variant-numeric: tabular-nums; pointer-events: none; }
    .break { position: absolute; top: 0; bottom: 0; display: flex; align-items: center; justify-content: center; container-type: inline-size; pointer-events: none; font-size: var(--lu-type-caption); color: var(--lu-ink-2); white-space: nowrap; }
    @container (max-width: 66px) { .break span { display: none; } }
    .cursor { position: absolute; top: 0; bottom: 0; width: 1px; translate: -0.5px 0; background: var(--lu-ink-2); pointer-events: none; }
    .dot { position: absolute; width: 9px; height: 9px; box-sizing: border-box; translate: -50% -50%; border-radius: 50%; border: 2px solid var(--lu-ink); background: var(--catmat-quiet); pointer-events: none; }
    .dot[data-on] { background: var(--catmat-heat); }
    [hidden] { display: none; }
    .ticks { container-type: inline-size; position: relative; height: 1.5em; font-size: var(--lu-type-caption); line-height: 1.5; color: var(--lu-ink-2); }
    .ticks span { position: absolute; translate: -50% 0; white-space: nowrap; }
    .ticks .end { right: 0; translate: 0; }
    .ticks .tight { display: none; }
    @container (min-width: 600px) { .ticks .tight { display: inline; } }
    @media (forced-colors: active) { .on .line, .off .line { stroke: CanvasText; } .on .line { stroke: Highlight; } }
  `;
}
