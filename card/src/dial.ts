import { LitElement, css, html, svg, type PropertyValues } from "lit";
import { MAX_C, MIN_C, cToUnit, type Unit } from "./model.ts";

/** The temperature dial: a 240 degree arc with one tick per degree the mat can reach, the warmed-so-far part drawn solid, the part still to warm
 * drawn soft, and a thumb at the target. The target number is the hero in the middle; `controls` is the row beneath (minus, power, plus).
 * It only ever reports a choice (`catmat-dial-change`, whole degrees Celsius); the card decides what to do with it. */
const W = 240;
const H = 182;
const CX = 120;
const CY = 112;
const R = 92;
const START = 150;
const SWEEP = 240;

const rad = (deg: number): number => (deg * Math.PI) / 180;
const point = (fraction: number, radius: number): [number, number] => {
  const a = rad(START + SWEEP * fraction);
  return [CX + radius * Math.cos(a), CY + radius * Math.sin(a)];
};
const f2 = (n: number): string => n.toFixed(2);

function arc(from: number, to: number): string {
  const [x0, y0] = point(from, R);
  const [x1, y1] = point(to, R);
  const large = (to - from) * SWEEP > 180 ? 1 : 0;
  return `M${f2(x0)} ${f2(y0)}A${R} ${R} 0 ${large} 1 ${f2(x1)} ${f2(y1)}`;
}

const fractionOf = (c: number): number => Math.min(1, Math.max(0, (c - MIN_C) / (MAX_C - MIN_C)));

export class CatmatDial extends LitElement {
  static properties = {
    value: { type: Number },
    measured: { attribute: false },
    unit: { type: String },
    power: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
    pending: { type: Boolean },
    caption: { type: String },
    _dragging: { state: true },
  };

  declare value: number | null;
  declare measured: number | null;
  declare unit: Unit;
  declare power: boolean;
  declare disabled: boolean;
  declare pending: boolean;
  declare caption: string;
  declare _dragging: boolean;

  constructor() {
    super();
    this.value = null;
    this.measured = null;
    this.unit = "°C";
    this.power = false;
    this.disabled = false;
    this.pending = false;
    this.caption = "";
    this._dragging = false;
  }

  private _svg(): SVGSVGElement | null {
    return this.renderRoot.querySelector("svg");
  }

  /** Pointer position in the drawing's own units, then the degree under it. `previous` keeps a drag from jumping across the open gap. */
  private _degreeAt(event: PointerEvent): number | null {
    const box = this._svg()?.getBoundingClientRect();
    if (!box || box.width === 0) return null;
    const x = ((event.clientX - box.left) / box.width) * W - CX;
    const y = ((event.clientY - box.top) / box.height) * H - CY;
    const angle = (Math.atan2(y, x) * 180) / Math.PI;
    const along = (((angle - START) % 360) + 360) % 360;
    let fraction: number;
    if (along <= SWEEP) fraction = along / SWEEP;
    else {
      // In the open gap: stay at whichever end is nearer to where the thumb was.
      const was = this.value === null ? 0 : fractionOf(this.value);
      fraction = was > 0.5 ? 1 : 0;
    }
    return Math.round(MIN_C + fraction * (MAX_C - MIN_C));
  }

  private _choose(c: number | null): void {
    if (c === null || c === this.value) return;
    this.dispatchEvent(new CustomEvent("catmat-dial-change", { detail: { value: c }, bubbles: true, composed: true }));
  }

  private _down = (event: PointerEvent): void => {
    if (this.disabled || event.button !== 0) return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this._dragging = true;
    event.preventDefault();
  };

  private _move = (event: PointerEvent): void => {
    if (this._dragging) this._choose(this._degreeAt(event));
  };

  private _up = (event: PointerEvent): void => {
    if (!this._dragging) return;
    this._dragging = false;
    (event.currentTarget as HTMLElement).releasePointerCapture?.(event.pointerId);
  };

  private _tap = (event: MouseEvent): void => {
    if (this.disabled) return;
    this._choose(this._degreeAt(event as PointerEvent));
  };

  private _key = (event: KeyboardEvent): void => {
    if (this.disabled || this.value === null) return;
    const step = event.key === "ArrowUp" || event.key === "ArrowRight" ? 1 : event.key === "ArrowDown" || event.key === "ArrowLeft" ? -1
      : event.key === "PageUp" ? 5 : event.key === "PageDown" ? -5 : 0;
    let next: number | null = null;
    if (step !== 0) next = Math.min(MAX_C, Math.max(MIN_C, this.value + step));
    else if (event.key === "Home") next = MIN_C;
    else if (event.key === "End") next = MAX_C;
    if (next === null) return;
    event.preventDefault();
    this._choose(next);
  };

  protected willUpdate(_changed: PropertyValues<this>): void {
    // Nothing derived is cached: the drawing is a few paths and is cheap to rebuild.
  }

  render() {
    const value = this.value;
    const known = value !== null;
    const ft = known ? fractionOf(value) : 0;
    const measured = this.measured;
    const fm = known && measured !== null ? Math.min(ft, fractionOf(measured)) : ft;
    const behind = known && measured !== null && measured < value;
    const warmed = known && this.power && (!behind || measured! >= MIN_C);

    const lit: string[] = [];
    const dim: string[] = [];
    for (let c = MIN_C; c <= MAX_C; c++) {
      const f = fractionOf(c);
      const [x0, y0] = point(f, 77);
      const [x1, y1] = point(f, c % 5 === 0 ? 84 : 81);
      (known && this.power && c <= value ? lit : dim).push(`M${f2(x0)} ${f2(y0)}L${f2(x1)} ${f2(y1)}`);
    }
    const [tx, ty] = point(ft, R);
    const [mx0, my0] = point(fractionOf(measured ?? MIN_C), 74);
    const [mx1, my1] = point(fractionOf(measured ?? MIN_C), 104);
    // The marker adds nothing within 1.5 °C of the thumb (it would sit on top of it), and the caption already gives the number.
    const showMarker = known && measured !== null && measured >= MIN_C && measured <= MAX_C && Math.abs(measured - value) >= 1.5;
    const number = known ? String(cToUnit(value, this.unit)) : "–";
    const unitLabel = this.unit === "°F" ? "Fahrenheit" : "Celsius";

    return html`<div class=${`dial${this.power && known ? " on" : ""}${this.disabled ? " disabled" : ""}`}>
      <div class="gauge">
        <svg viewBox=${`0 0 ${W} ${H}`} role="presentation" focusable="false">
          <path class="track" d=${arc(0, 1)}></path>
          ${known && this.power ? (behind
            ? svg`${measured! >= MIN_C ? svg`<path class="fill" d=${arc(0, fm)}></path>` : null}<path class="fill soft" d=${arc(fm, ft)}></path>`
            : svg`<path class="fill" d=${arc(0, ft)}></path>`) : known ? svg`<path class="fill idle" d=${arc(0, ft)}></path>` : null}
          <path class="tick" d=${dim.join("")}></path>
          <path class="tick lit" d=${lit.join("")}></path>
          ${showMarker && warmed ? svg`<path class="marker" d=${`M${f2(mx0)} ${f2(my0)}L${f2(mx1)} ${f2(my1)}`}></path>` : null}
          <path class="hit" d=${arc(0, 1)} @click=${this._tap}></path>
          ${known ? svg`
            ${this.pending ? svg`<circle class="pending" cx=${f2(tx)} cy=${f2(ty)} r="21"></circle>` : null}
            <circle class="thumb" cx=${f2(tx)} cy=${f2(ty)} r="13"></circle>
            <circle class="thumb-dot" cx=${f2(tx)} cy=${f2(ty)} r="3.4"></circle>` : null}
        </svg>
        ${known ? html`<div class="grip" role="slider" tabindex=${this.disabled ? -1 : 0} aria-label="Target temperature"
            aria-valuemin=${MIN_C} aria-valuemax=${MAX_C} aria-valuenow=${value} aria-valuetext=${`${number} degrees ${unitLabel}`}
            aria-disabled=${this.disabled ? "true" : "false"}
            style=${`left:${(tx / W) * 100}%;top:${(ty / H) * 100}%`}
            @pointerdown=${this._down} @pointermove=${this._move} @pointerup=${this._up} @pointercancel=${this._up} @keydown=${this._key}></div>` : null}
        <div class="hero" aria-hidden=${known ? "true" : "false"}>
          <div class="number"><span class="digits">${number}</span>${known ? html`<span class="unit">${this.unit}</span>` : null}</div>
          ${this.caption ? html`<div class="caption">${this.caption}</div>` : null}
        </div>
      </div>
      <div class="controls"><slot name="controls"></slot></div>
    </div>`;
  }

  static styles = css`
    :host { display: block; }
    .dial { width: min(100%, 288px); margin-inline: auto; container-type: inline-size; }
    .gauge { position: relative; aspect-ratio: ${W} / ${H}; }
    svg { display: block; width: 100%; height: 100%; overflow: visible; }
    .track, .fill, .tick, .marker, .hit { fill: none; stroke-linecap: round; }
    .track { stroke: var(--lu-track-off); stroke-width: 10; }
    .fill { stroke: var(--catmat-arc); stroke-width: 10; }
    .fill.soft { stroke: var(--catmat-arc); stroke-opacity: .34; }
    .fill.idle { stroke: color-mix(in srgb, var(--lu-ink) 38%, transparent); }
    .tick { stroke: color-mix(in srgb, var(--lu-ink) 28%, transparent); stroke-width: 1.6; }
    .tick.lit { stroke: var(--catmat-arc); }
    .marker { stroke: var(--lu-ink); stroke-width: 3; }
    .hit { stroke: transparent; stroke-width: 34; cursor: pointer; pointer-events: stroke; }
    .disabled .hit { cursor: default; pointer-events: none; }
    .thumb { fill: var(--lu-card, var(--card-background-color)); stroke: var(--lu-ink-2); stroke-width: 3; }
    .on .thumb { stroke: var(--catmat-arc); }
    .thumb-dot { fill: var(--lu-ink-2); }
    .on .thumb-dot { fill: var(--catmat-arc); }
    .pending { fill: none; stroke: var(--catmat-arc); stroke-width: 2; stroke-dasharray: 3 5; opacity: .75; transform-box: fill-box; transform-origin: center; animation: spin 2.4s linear infinite; }
    .grip { position: absolute; width: var(--lu-target, 48px); height: var(--lu-target, 48px); margin: calc(var(--lu-target, 48px) / -2) 0 0 calc(var(--lu-target, 48px) / -2); border-radius: 50%; touch-action: none; cursor: grab; outline: none; }
    .grip:active { cursor: grabbing; }
    .grip:focus-visible { box-shadow: var(--lu-focus-ring, 0 0 0 2px var(--lu-ink)); background: var(--lu-focus-wash, transparent); }
    .grip[aria-disabled="true"] { cursor: default; }
    .hero { position: absolute; left: 50%; top: ${(CY / H) * 100 - 1}%; transform: translate(-50%, -50%); text-align: center; pointer-events: none; width: 62%; }
    .number { display: flex; justify-content: center; align-items: flex-start; line-height: 1; color: var(--lu-ink); }
    .digits { font-size: clamp(40px, 21cqi, 64px); font-weight: 500; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
    .unit { font-size: clamp(15px, 7cqi, 22px); font-weight: 500; margin: .32em 0 0 .12em; color: var(--lu-ink-2); }
    .dial:not(.on) .digits { color: var(--lu-ink-2); }
    .disabled .digits { color: var(--lu-ink-3); }
    .caption { margin-top: 6px; font-size: var(--lu-type-label, 14px); line-height: 1.3; color: var(--lu-ink-2); font-variant-numeric: tabular-nums; }
    .controls { position: relative; margin-top: -26px; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .pending { animation: none; } }
  `;
}
