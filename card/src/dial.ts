import { LitElement, css, html, svg, type PropertyValues } from "lit";
import { fireHaptic } from "lucent-ha";
import { MAX_C, MIN_C, cToUnit, clampC, type Unit } from "./model.ts";

// The physical controller accepts whole °C, but the rotating grip never quantizes the finger's path.
const CX = 150, CY = 148, R = 120, START = 159, SWEEP = 222;
const STEP = SWEEP / (MAX_C - MIN_C);
const angle = (c: number) => (c - MIN_C) * STEP;
const radians = (degrees: number) => (degrees * Math.PI) / 180;
const end = (a: number) => `${CX + R * Math.cos(radians(a))} ${CY + R * Math.sin(radians(a))}`;
const track = `M${end(START)} A${R} ${R} 0 1 1 ${end(START + SWEEP)}`;
const ticks = Array.from({ length: MAX_C - MIN_C + 1 }, (_, i) => {
  const major = (MIN_C + i) % 5 === 0;
  return svg`<path transform="rotate(${START + i * STEP} 150 148)" d="M250 148h${major ? 9 : 5}"></path>`;
});

interface Drag {
  id: number;
  x: number;
  y: number;
  radius: number;
  offset: number;
  degrees: number;
  lastTick: number;
}

export class CatmatDial extends LitElement {
  static properties = {
    value: { attribute: false }, measured: { attribute: false }, unit: { type: String },
    power: { type: Boolean }, disabled: { type: Boolean, reflect: true },
    _preview: { state: true },
  };
  value: number | null = null;
  measured: number | null = null;
  unit: Unit = "°C";
  power = false;
  disabled = false;
  private _preview: number | null = null;
  private _drag?: Drag;
  private _frame = 0;

  private _down = (event: PointerEvent): void => {
    if (this.disabled || this.value === null || this._drag || !event.isPrimary || event.button !== 0) return;
    if (!(event.target as Element).matches(".grip, .hit")) return;
    const surface = event.currentTarget as HTMLElement;
    const box = surface.getBoundingClientRect();
    const scale = box.width / 300;
    const drag = this._drag = {
      id: event.pointerId, x: box.left + CX * scale, y: box.top + CY * scale,
      radius: R * scale, offset: 0, degrees: angle(this.value), lastTick: -Infinity,
    };
    surface.setPointerCapture(event.pointerId);
    event.preventDefault();
    this._preview = drag.degrees;
    if ((event.target as Element).classList.contains("grip")) {
      // Grabbing the edge of the large hit area shouldn't jump the selected temperature.
      drag.offset = this._bearing(event, drag) - drag.degrees;
    } else {
      this._move(event);
    }
  };

  private _bearing(event: PointerEvent, drag: Drag): number {
    const a = Math.atan2(event.clientY - drag.y, event.clientX - drag.x) * 180 / Math.PI;
    return (a - START + 360) % 360;
  }

  private _move = (event: PointerEvent): void => {
    const drag = this._drag;
    if (!drag || drag.id !== event.pointerId) return;
    // The centre has no useful direction. Keep the last position rather than flipping sides.
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < drag.radius * 0.4) return;
    const raw = (this._bearing(event, drag) - drag.offset + 360) % 360;
    drag.degrees = raw <= SWEEP ? raw : drag.degrees > SWEEP / 2 ? SWEEP : 0;
    if (!this._frame) this._frame = requestAnimationFrame(this._paint);
  };

  private _paint = (): void => {
    this._frame = 0;
    const drag = this._drag;
    if (!drag || this.disabled || this.value === null) return;
    const was = this._preview ?? angle(this.value);
    this._preview = drag.degrees;
    const now = performance.now();
    if (Math.round(was / STEP) !== Math.round(drag.degrees / STEP) && now - drag.lastTick >= 60) {
      fireHaptic("light");
      drag.lastTick = now;
    }
  };

  private _up = (event: PointerEvent): void => {
    const drag = this._drag;
    if (drag?.id !== event.pointerId) return;
    const next = MIN_C + Math.round(drag.degrees / STEP);
    const changed = next !== this.value;
    if (changed && !this.disabled && drag.lastTick === -Infinity) fireHaptic("light");
    this._reset();
    if (changed) this._choose(next, true);
  };

  private _cancel = (event: PointerEvent): void => {
    if (event.pointerId === this._drag?.id) this._reset();
  };

  private _reset(): void {
    cancelAnimationFrame(this._frame);
    this._frame = 0;
    this._drag = undefined;
    this._preview = null;
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (this._drag && (this.disabled || this.value === null || changed.has('unit'))) this._reset();
  }

  disconnectedCallback(): void {
    this._reset();
    super.disconnectedCallback();
  }

  private _choose(value: number, immediate: boolean): void {
    if (this.disabled || this.value === null || value === this.value) return;
    this.dispatchEvent(new CustomEvent("catmat-dial-change", { detail: { value, immediate }, bubbles: true, composed: true }));
  }

  private _key = (event: KeyboardEvent): void => {
    if (this.disabled || this.value === null || this._drag) return;
    let next: number;
    switch (event.key) {
      case "ArrowUp": case "ArrowRight": next = this.value + 1; break;
      case "ArrowDown": case "ArrowLeft": next = this.value - 1; break;
      case "PageUp": next = this.value + 5; break;
      case "PageDown": next = this.value - 5; break;
      case "Home": next = MIN_C; break;
      case "End": next = MAX_C; break;
      default: return;
    }
    event.preventDefault();
    this._choose(clampC(next), false);
  };

  render() {
    const degrees = this._preview ?? angle(this.value ?? MIN_C);
    const value = this.value === null ? null : MIN_C + Math.round(degrees / STEP);
    const known = value !== null;
    const number = known ? String(cToUnit(value, this.unit)) : "–";
    const measured = this.measured;
    const mark = this.power && known && measured !== null && measured >= MIN_C && measured <= MAX_C && Math.abs(value - measured) >= 1.5;
    const rotation = `transform:rotate(${degrees + START}deg)`;
    return html`<div class="dial" ?data-dragging=${!!this._drag} ?data-on=${this.power && known}>
      <div class="gauge" @pointerdown=${this._down} @pointermove=${this._move} @pointerup=${this._up} @pointercancel=${this._cancel} @lostpointercapture=${this._cancel}>
        <svg viewBox="0 0 300 216" aria-hidden="true" focusable="false">
          <path class="track" d=${track}></path>
          <g class="ticks">${ticks}</g>
          ${known ? svg`<path class=${this.power ? 'fill' : 'fill idle'} d=${track} pathLength=${SWEEP} stroke-dasharray=${SWEEP} style=${`stroke-dashoffset:${SWEEP - degrees}`}></path>` : null}
          ${mark ? svg`<circle class="marker" cx="270" cy="148" r="4" transform="rotate(${angle(measured) + START} 150 148)"></circle>` : null}
          <g class="rotor" style=${rotation}>
            ${known ? svg`<circle class="halo" cx="270" cy="148" r="24"></circle>
              <circle class="thumb" cx="270" cy="148" r="14"></circle>
              <circle class="dot" cx="270" cy="148" r="5"></circle>` : null}
          </g>
          <path class="hit" d=${track}></path>
        </svg>
        <div class="art"><slot name="art"></slot></div>
        ${known ? html`<div class="orbit" style=${rotation}><div class="grip" role="slider" tabindex=${this.disabled ? -1 : 0} aria-label="Target temperature"
            aria-valuemin=${cToUnit(MIN_C, this.unit)} aria-valuemax=${cToUnit(MAX_C, this.unit)} aria-valuenow=${number}
            aria-valuetext=${`${number} degrees ${this.unit === '°F' ? 'Fahrenheit' : 'Celsius'}`}
            aria-disabled=${String(this.disabled)} @keydown=${this._key}></div></div>` : null}
      </div>
      <div class="readout" aria-hidden="true">
        <div class="number"><span class="digits">${number}</span>${known ? html`<span class="unit">${this.unit}</span>` : null}</div>
        <span class="caption">Target</span>
      </div>
      <slot name="controls"></slot>
    </div>`;
  }

  static styles = css`
    :host { display: block; min-width: 0; }
    .dial {
      --dial-ink: var(--lu-ink-2);
      position: relative; container-type: inline-size; margin-inline: auto;
      width: min(100%, var(--mat-dial-size, 340px)); user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent;
    }
    .dial[data-on] { --dial-ink: var(--catmat-arc); }
    .gauge { position: relative; aspect-ratio: 300 / 216; }
    svg { display: block; width: 100%; height: 100%; overflow: visible; }
    .track, .fill, .ticks, .hit { fill: none; stroke-linecap: round; pointer-events: none; }
    .track { stroke: var(--lu-track-off); stroke-width: 11; }
    .fill { stroke: var(--dial-ink); stroke-width: 11; }
    .fill.idle { opacity: .45; }
    .ticks { stroke: color-mix(in srgb, var(--lu-ink) 36%, transparent); stroke-width: 2; }
    .marker { stroke: var(--lu-canvas); stroke-width: 1.5; fill: var(--lu-ink); }
    .hit { stroke: transparent; stroke-width: 48px; vector-effect: non-scaling-stroke; cursor: pointer; pointer-events: stroke; touch-action: none; }
    .rotor, .orbit { transform-origin: 50% 68.51852%; pointer-events: none; }
    .orbit { position: absolute; inset: 0; }
    .thumb { stroke: var(--dial-ink); stroke-width: 3.5; fill: var(--lu-canvas); }
    .dot { fill: var(--dial-ink); }
    .halo { fill: var(--dial-ink); opacity: 0; }
    .grip {
      position: absolute; left: 90%; top: 68.51852%; width: 56px; height: 56px; transform: translate(-50%, -50%);
      border-radius: 50%; touch-action: none; cursor: grab; pointer-events: auto;
    }
    .grip:focus-visible { outline: 2px solid var(--lu-ink); outline-offset: -4px; }
    :host([disabled]) :is(.hit, .grip) { pointer-events: none; }
    .art { position: absolute; inset: 24% 23% auto; height: 46%; pointer-events: none; }
    .readout { position: relative; margin-top: -20cqi; text-align: center; pointer-events: none; }
    .number { display: flex; justify-content: center; align-items: flex-start; font-variant-numeric: tabular-nums; font-size: 17cqi; font-weight: 600; line-height: 1.05; letter-spacing: -.04em; }
    .unit { font-size: .43em; margin: .24em 0 0 .08em; font-weight: 500; letter-spacing: 0; }
    .caption { display: block; font-size: var(--lu-type-label); line-height: 1.35; color: var(--lu-ink-2); }
    .dial:not([data-on]) .number { color: var(--lu-ink-2); }
    .dial[data-dragging] .halo { opacity: .2; }
    .dial[data-dragging] .number { color: var(--catmat-arc); }
    .dial[data-dragging] .gauge { cursor: grabbing; }
    @media (prefers-reduced-motion: no-preference) {
      .halo, .number { transition: opacity 140ms ease, transform 180ms var(--lu-ease), color 120ms ease; }
      .dial[data-dragging] .number { transform: scale(1.07); }
      .dial:not([data-dragging]) :is(.rotor, .orbit) { transition: transform 150ms var(--lu-ease); }
      .dial:not([data-dragging]) .fill { transition: stroke-dashoffset 150ms var(--lu-ease); }
    }
  `;
}
