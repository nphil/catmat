// The round temperature dial with the bed's pad inside. The big number is the bed's temperature now; the target sits
// between minus and plus and takes the big number's place only while it is being set. The arc is solid up to the
// measured temperature and hollow from there to the target; the thumb is the target. The finger's path is never
// stepped: the grip moves freely, painted once per frame, snaps to a whole degree on release and sends once per
// gesture. The centre scrolls the page.
import { LitElement, css, html, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { fireHaptic } from "lucent-ha";
import { fromC, type Unit } from "../core/hass.ts";
import { MAX_C, MIN_C } from "../core/mat.ts";
import { pictureStyles } from "./picture.ts";

const WIDTH = 300, HEIGHT = 262, BUTTONS_Y = 240, CX = 150, CY = 144, R = 132, START = 159, SWEEP = 222;
const STEP = SWEEP / (MAX_C - MIN_C);
const degreesOf = (celsius: number): number => (Math.min(MAX_C, Math.max(MIN_C, celsius)) - MIN_C) * STEP;
const point = (degrees: number): string => {
  const radians = ((degrees + START) * Math.PI) / 180;
  return `${CX + R * Math.cos(radians)} ${CY + R * Math.sin(radians)}`;
};
const ARC = `M${point(0)} A${R} ${R} 0 1 1 ${point(SWEEP)}`;
const HOLD_MS = 350, REPEAT_MS = 100;
/** A finger that moved less than this has not moved. */
const SLOP = 8;
const MINUS = "M19,13H5V11H19V13Z", PLUS = "M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z";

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
    value: { attribute: false }, measured: { attribute: false }, unit: { attribute: false }, on: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true }, pending: { type: Boolean }, stepping: { type: Boolean }, caption: { attribute: false },
    error: { attribute: false }, art: { attribute: false },
  };
  /** Target in the bed's whole °C. */
  declare value: number | null;
  declare measured: number | null;
  declare unit: Unit;
  declare on: boolean;
  declare disabled: boolean;
  declare pending: boolean;
  /** Minus or plus is still being pressed. */
  declare stepping: boolean;
  /** When the shown temperature was read. */
  declare caption: string;
  declare error: string;
  declare art: TemplateResult | typeof nothing;

  private drag: Drag | null = null;
  /** A finger on the ring that may still turn out to be scrolling the page. */
  private waiting: { id: number; x: number; y: number } | null = null;
  private frame = 0;
  private holdDelay: ReturnType<typeof setTimeout> | undefined;
  private holdRepeat: ReturnType<typeof setInterval> | undefined;
  private repeated = false;

  constructor() {
    super();
    this.value = null;
    this.measured = null;
    this.unit = "°C";
    this.on = false;
    this.disabled = false;
    this.pending = false;
    this.stepping = false;
    this.caption = "";
    this.error = "";
    this.art = nothing;
  }

  private bearing(event: PointerEvent, drag: Drag): number {
    const angle = (Math.atan2(event.clientY - drag.y, event.clientX - drag.x) * 180) / Math.PI;
    return (angle - START + 360) % 360;
  }

  private down = (event: PointerEvent): void => {
    if (this.disabled || this.value === null || this.drag || !event.isPrimary || event.button !== 0) return;
    const target = event.target as Element;
    if (!target.matches(".grip, .hit")) return;
    // Scrolling the page must never change a heater: a finger on the ring first has to tap or move sideways.
    if (event.pointerType === "touch" && target.matches(".hit")) {
      this.waiting = { id: event.pointerId, x: event.clientX, y: event.clientY };
      return;
    }
    event.preventDefault();
    this.take(event, target.classList.contains("grip"));
  };

  /** The pointer is the dial's from here. */
  private take(event: PointerEvent, byGrip: boolean): void {
    if (this.value === null) return;
    const surface = event.currentTarget as HTMLElement;
    const box = surface.querySelector("svg")!.getBoundingClientRect();
    const scale = box.width / WIDTH;
    const drag: Drag = (this.drag = {
      id: event.pointerId, x: box.left + CX * scale, y: box.top + CY * scale, radius: R * scale,
      offset: 0, degrees: degreesOf(this.value), lastTick: -Infinity,
    });
    surface.setPointerCapture(event.pointerId);
    this.toggleAttribute("dragging", true);
    // Grabbing the edge of the large grip must not make the temperature jump.
    if (byGrip) drag.offset = this.bearing(event, drag) - drag.degrees;
    else this.move(event);
  }

  private move = (event: PointerEvent): void => {
    const waiting = this.waiting;
    if (waiting?.id === event.pointerId) {
      const dx = Math.abs(event.clientX - waiting.x), dy = Math.abs(event.clientY - waiting.y);
      if (dx <= SLOP && dy <= SLOP) return;
      this.waiting = null;
      if (dx > dy) this.take(event, false);
      return;
    }
    const drag = this.drag;
    if (!drag || drag.id !== event.pointerId) return;
    // The centre has no useful direction: keep the last position rather than flipping sides.
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < drag.radius * 0.4) return;
    const raw = (this.bearing(event, drag) - drag.offset + 360) % 360;
    const was = drag.degrees;
    drag.degrees = raw <= SWEEP ? raw : was > SWEEP / 2 ? SWEEP : 0;
    this.frame ||= requestAnimationFrame(this.paintDrag);
  };

  private paintDrag = (): void => {
    this.frame = 0;
    const drag = this.drag;
    if (!drag) return;
    const before = this.shownC;
    this.paint(drag.degrees);
    const now = performance.now();
    if (this.shownC !== before && now - drag.lastTick >= 60) {
      fireHaptic("light");
      drag.lastTick = now;
    }
  };

  private up = (event: PointerEvent): void => {
    const waiting = this.waiting;
    if (waiting?.id === event.pointerId) {
      this.waiting = null;
      if (Math.hypot(event.clientX - waiting.x, event.clientY - waiting.y) >= SLOP) return;
      // A tap: the target goes where the finger was.
      this.take(event, false);
    }
    const drag = this.drag;
    if (drag?.id !== event.pointerId) return;
    const next = MIN_C + Math.round(drag.degrees / STEP);
    const changed = next !== this.value;
    if (changed && drag.lastTick === -Infinity) fireHaptic("light");
    this.release();
    this.paint(degreesOf(changed ? next : (this.value ?? MIN_C)));
    if (changed) this.dispatchEvent(new CustomEvent("catmat-set", { detail: { value: next } }));
  };

  /** A finger's own first capture moves from the ring to the dial when a drag starts: that loss is not the dial's. */
  private lost = (event: PointerEvent): void => {
    if (event.target === event.currentTarget) this.cancel(event);
  };

  private cancel = (event: PointerEvent): void => {
    if (event.pointerId === this.waiting?.id) this.waiting = null;
    if (event.pointerId !== this.drag?.id) return;
    this.release();
    this.paint();
  };

  private release(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.drag = null;
    this.waiting = null;
    this.toggleAttribute("dragging", false);
  }

  private step(by: number): void {
    if (this.disabled || this.value === null) return;
    const next = this.value + by;
    if (next < MIN_C || next > MAX_C) return this.stopHold();
    fireHaptic("light");
    this.dispatchEvent(new CustomEvent("catmat-step", { detail: { by } }));
  }

  private startHold(by: number, event: PointerEvent): void {
    if (!event.isPrimary || event.button !== 0 || this.disabled) return;
    this.stopHold();
    this.repeated = false;
    this.holdDelay = setTimeout(() => {
      this.repeated = true;
      this.step(by);
      this.holdRepeat = setInterval(() => this.step(by), REPEAT_MS);
    }, HOLD_MS);
  }

  private stopHold = (): void => {
    clearTimeout(this.holdDelay);
    clearInterval(this.holdRepeat);
  };

  private key = (event: KeyboardEvent): void => {
    if (this.disabled || this.value === null || this.drag) return;
    const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5, Home: MIN_C - this.value, End: MAX_C - this.value }[event.key];
    if (by === undefined) return;
    event.preventDefault();
    this.step(Math.min(MAX_C - this.value, Math.max(MIN_C - this.value, by)));
  };

  private shownC: number | null = null;

  /** Draws the arc, thumb and numbers for a target position (the value's own, or the finger's during a drag). */
  private paint(degrees = degreesOf(this.value ?? MIN_C)): void {
    const root = this.renderRoot;
    const known = this.value !== null;
    const celsius = known ? MIN_C + Math.round(degrees / STEP) : null;
    this.shownC = celsius;
    const target = celsius === null ? "" : String(fromC(celsius, this.unit));
    const setting = known && (this.drag !== null || this.stepping);
    this.toggleAttribute("setting", setting);
    const number = setting ? target : this.measured === null ? "–" : String(fromC(this.measured, this.unit));
    root.querySelector(".digits")!.textContent = number;
    root.querySelector<HTMLElement>(".unit")!.hidden = number === "–";
    root.querySelector(".when")!.textContent = setting ? "Target" : this.caption;
    root.querySelector(".aim strong")!.textContent = known ? `${target}${this.unit}` : "–";
    const grip = root.querySelector(".grip")!;
    grip.setAttribute("aria-valuenow", target);
    grip.setAttribute("aria-valuetext", known ? `${target} ${this.unit}` : "unknown");
    for (const rotor of root.querySelectorAll<SVGElement | HTMLElement>(".rotor")) rotor.style.transform = `rotate(${degrees + START}deg)`;

    const measured = this.on && this.measured !== null && known ? degreesOf(this.measured) : null;
    const span = (selector: string, from: number, to: number): void => {
      const paths = root.querySelectorAll<SVGPathElement>(selector);
      for (const path of paths) {
        path.style.strokeDasharray = `${Math.max(0, to - from)} ${SWEEP * 2}`;
        path.style.strokeDashoffset = String(-from);
        path.style.visibility = known && to - from > 0.5 ? "visible" : "hidden";
      }
    };
    if (measured === null) {
      span(".done", 0, 0);
      span(".ahead", 0, 0);
      span(".quiet", 0, degrees);
    } else {
      span(".quiet", 0, 0);
      span(".done", 0, Math.min(measured, degrees));
      span(".ahead", Math.min(measured, degrees), Math.max(measured, degrees));
    }
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (this.drag && (this.disabled || this.value === null || changed.has("unit"))) this.release();
    if (this.disabled) this.stopHold();
  }

  protected updated(): void {
    this.paint(this.drag?.degrees);
  }

  disconnectedCallback(): void {
    this.release();
    this.stopHold();
    super.disconnectedCallback();
  }

  render() {
    const unit = this.unit;
    return html`<div class="dial">
      <div class="gauge" @pointerdown=${this.down} @pointermove=${this.move} @pointerup=${this.up} @pointercancel=${this.cancel} @lostpointercapture=${this.lost}>
        <svg viewBox="0 0 ${WIDTH} ${HEIGHT}" aria-hidden="true" focusable="false">
          <path class="track" d=${ARC}></path>
          <path class="arc quiet" d=${ARC} pathLength=${SWEEP}></path>
          <path class="arc ahead" d=${ARC} pathLength=${SWEEP}></path>
          <path class="arc ahead inner" d=${ARC} pathLength=${SWEEP}></path>
          <path class="arc done" d=${ARC} pathLength=${SWEEP}></path>
          ${this.value === null ? nothing : svg`<g class="rotor"><circle class="halo" cx=${CX + R} cy=${CY} r="24"></circle><circle class="thumb" cx=${CX + R} cy=${CY} r="13"></circle></g>`}
          <path class="hit" d=${ARC}></path>
        </svg>
        <div class="art">${this.art}</div>
        <div class="orbit rotor"><div class="grip" role="slider" tabindex=${this.disabled || this.value === null ? -1 : 0} aria-label="Target temperature"
          aria-valuemin=${fromC(MIN_C, unit)} aria-valuemax=${fromC(MAX_C, unit)} aria-disabled=${String(this.disabled)}
          ?hidden=${this.value === null} @keydown=${this.key}></div></div>
        <div class="readout" ?data-old=${this.caption !== "Now"}>
          <div class="number"><span class="sr">Bed temperature </span><span class="digits"></span><span class="unit">${unit}</span></div>
          <div class="when"></div>
        </div>
        <div class="aim" aria-hidden="true"><span>Target <strong></strong>${this.pending ? html`<i class="sending"></i>` : nothing}</span></div>
        ${[-1, 1].map((by) => this.stepButton(by as 1 | -1))}
      </div>
      ${this.error ? html`<p class="error" role="alert">${this.error}</p>` : nothing}
    </div>`;
  }

  private stepButton(by: 1 | -1) {
    const down = by < 0;
    const limit = this.value === null || this.value === (down ? MIN_C : MAX_C);
    return html`<button type="button" class=${down ? "step minus" : "step plus"} aria-label=${down ? "Lower temperature" : "Raise temperature"}
      ?disabled=${this.disabled || limit} @click=${() => { if (!this.repeated) this.step(by); this.repeated = false; }}
      @pointerdown=${(event: PointerEvent) => this.startHold(by, event)} @pointerup=${this.stopHold} @pointercancel=${this.stopHold}
      @pointerleave=${this.stopHold} @blur=${this.stopHold} @contextmenu=${(event: Event) => event.preventDefault()}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d=${down ? MINUS : PLUS}></path></svg></button>`;
  }

  static styles = [
    pictureStyles,
    css`
      :host { display: block; min-width: 0; }
      .dial { margin-inline: auto; width: min(100%, var(--catmat-dial, 340px)); container-type: inline-size; }
      /* Not on the arc itself: Chrome ignores touch-action on an SVG path. Vertical swipes scroll, sideways ones are ours. */
      .gauge { position: relative; aspect-ratio: ${WIDTH} / ${HEIGHT}; margin-bottom: max(0px, var(--lu-target) / 2 - ${((HEIGHT - BUTTONS_Y) / WIDTH) * 100}cqi); touch-action: pan-y pinch-zoom; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
      .gauge > svg { display: block; width: 100%; height: 100%; overflow: visible; }
      .track, .arc, .hit { fill: none; stroke-linecap: round; pointer-events: none; }
      .track { stroke: var(--lu-track-off); stroke-width: 13; }
      .arc { stroke-width: 13; }
      .quiet { stroke: var(--catmat-quiet); }
      .done { stroke: var(--catmat-heat); }
      /* The stretch still to go is the same colour drawn hollow. */
      .ahead { stroke: var(--catmat-heat); }
      .ahead.inner { stroke: color-mix(in srgb, var(--catmat-heat) 28%, var(--lu-canvas)); stroke-width: 8; }
      .hit { stroke: transparent; stroke-width: 48px; vector-effect: non-scaling-stroke; cursor: pointer; pointer-events: stroke; }
      .rotor { transform-origin: 50% ${(CY / HEIGHT) * 100}%; pointer-events: none; }
      .thumb { fill: var(--lu-canvas); stroke: var(--catmat-heat); stroke-width: 5; }
      :host(:not([on])) .thumb { stroke: var(--catmat-quiet); }
      .halo { fill: var(--catmat-heat); opacity: 0; }
      :host([dragging]) .halo { opacity: 0.22; }
      /* The pad is 60% of the dial wide; its margins to the arc and to the number match the number's to the buttons. */
      .art { position: absolute; left: 20%; right: 20%; top: ${(46 / HEIGHT) * 100}%; pointer-events: none; opacity: var(--catmat-art-dim, 1); }
      .art:has(img) { left: 25%; right: 25%; height: ${(84 / HEIGHT) * 100}%; }
      .glow { position: absolute; inset: -6% -4%; border-radius: 50%; background: radial-gradient(closest-side, var(--catmat-heat-light), transparent); }
      .art img { position: relative; display: block; width: 100%; height: 100%; object-fit: contain; }
      .art img.cover { object-fit: cover; border-radius: var(--lu-radius-tile); }
      /* A point at the dial's centre: rotating a whole overlay box would widen the card's scroll area. */
      .orbit { position: absolute; left: ${(CX / WIDTH) * 100}%; top: ${(CY / HEIGHT) * 100}%; width: 0; height: 0; transform-origin: 0 0; }
      .grip { position: absolute; left: ${(R / WIDTH) * 100}cqi; top: 0; width: 56px; height: 56px; translate: -50% -50%; border-radius: 50%; touch-action: none; cursor: grab; pointer-events: auto; }
      .grip:focus-visible { outline: 3px solid var(--lu-ink); outline-offset: -6px; }
      :host([disabled]) :is(.hit, .grip) { pointer-events: none; }
      :host([dragging]) .gauge { cursor: grabbing; }
      .readout { position: absolute; left: 0; right: 0; top: ${(125 / HEIGHT) * 100}%; text-align: center; pointer-events: none; }
      /* Only the digits are centred; the unit hangs to their right. */
      .number { position: relative; display: inline-block; font-size: 17cqi; font-weight: 600; line-height: 1.16; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; }
      .unit { position: absolute; left: 100%; top: 0.34em; margin-left: 0.14em; font-size: 0.4em; font-weight: 500; line-height: 1; letter-spacing: 0; }
      .unit[hidden] { display: none; }
      .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
      .readout[data-old] .number { color: var(--lu-ink-2); }
      :host([setting]) .readout .number { color: var(--catmat-heat); }
      .when { font-size: var(--lu-type-label); line-height: 1.3; color: var(--lu-ink-2); font-variant-numeric: tabular-nums; }
      .aim { position: absolute; left: 0; right: 0; top: ${(BUTTONS_Y / HEIGHT) * 100}%; translate: 0 -50%; text-align: center; font-size: var(--lu-type-label); line-height: 1.3; color: var(--lu-ink-2); pointer-events: none; }
      .aim span { position: relative; white-space: nowrap; }
      .aim strong { margin-left: 0.2em; font-size: var(--lu-type-body); font-weight: 650; color: var(--lu-ink); font-variant-numeric: tabular-nums; }
      .sending { position: absolute; left: 50%; top: calc(100% + 3px); width: 12px; height: 12px; margin-left: -6px; box-sizing: border-box; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: appear 0s 400ms both; }
      .step { position: absolute; top: ${(BUTTONS_Y / HEIGHT) * 100}%; translate: -50% -50%; display: grid; place-items: center; width: var(--lu-target); height: var(--lu-target); padding: 0; border: 1px solid var(--lu-edge-raised); border-radius: 50%; color: var(--lu-ink); background: var(--lu-glass-raised); box-shadow: var(--lu-highlight-rest); cursor: pointer; touch-action: manipulation; }
      .step svg { width: 24px; height: 24px; fill: currentColor; }
      /* Mirror images about the axis, under the arc's ends; never past the dial's own edge. */
      .minus { left: max(var(--lu-target) / 2, ${((CX + R * Math.cos((START * Math.PI) / 180)) / WIDTH) * 100 + 1}%); }
      .plus { left: min(100% - var(--lu-target) / 2, ${((CX - R * Math.cos((START * Math.PI) / 180)) / WIDTH) * 100 - 1}%); }
      .step:active:not(:disabled) { background: var(--lu-material-press-wash); scale: var(--lu-scale-pressed); }
      .step:disabled { opacity: var(--lu-material-disabled-opacity); cursor: not-allowed; }
      .step:focus-visible { outline: 3px solid var(--lu-ink); outline-offset: 2px; }
      .error { margin: var(--lu-space-1) 0 0; text-align: center; font-size: var(--lu-type-label); line-height: 1.4; }
      @keyframes appear { from { visibility: hidden; } to { visibility: visible; } }
      @media (hover: hover) and (pointer: fine) { .step:hover:not(:disabled) { background-image: linear-gradient(var(--lu-material-hover-wash), var(--lu-material-hover-wash)); } }
      @media (prefers-reduced-motion: no-preference) {
        .sending { animation: appear 0s 400ms both, spin 0.9s linear infinite; }
        :host(:not([dragging])) .rotor { transition: transform 160ms var(--lu-ease); }
        :host(:not([dragging])) .arc { transition: stroke-dasharray 160ms var(--lu-ease), stroke-dashoffset 160ms var(--lu-ease); }
        .number, .halo { transition: color 120ms ease, opacity 140ms ease; }
      }
      @keyframes spin { to { rotate: 1turn; } }
      @media (forced-colors: active) { .step { border-color: ButtonText; } .done, .ahead, .quiet { stroke: Highlight; } }
    `,
  ];
}
