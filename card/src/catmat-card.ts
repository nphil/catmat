import { LitElement, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { fireHaptic, InViewController, showToast } from "lucent-ha";
import { renderArt } from "./art.ts";
import { refreshMat, sendCommand, withLocal, type Field, type Store, type Value } from "./commands.ts";
import { mdiChevronRight, mdiThermometer } from "@mdi/js";
import * as icon from "./icons.ts";
import {
  MAX_C, MIN_C, STAGE_MAX_C, TIMER_MAX_H, TIMER_MIN_H, clampC, cToUnit, controllerUnit, discover, formatDuration, formatTemp, heatFraction,
  matClimates, modeOf, readView, statusOf, tempUnit, type Mode, type Roles, type StatusKind, type View,
} from "./model.ts";
import { ECHO_MS, Optimistic } from "./optimistic.ts";
import { cardStyles } from "./styles.ts";
import type { CatmatConfig, HomeAssistant } from "./types.ts";

const COMMIT_DELAY_MS = 400;
/** Shorter than the commit delay, so a held button keeps pushing the send back and one call goes out after release. */
const HOLD_DELAY_MS = 350;
let instances = 0;

const STATUS: Record<StatusKind, { glyph: string; text: string; active: boolean }> = {
  off: { glyph: icon.power, text: "Off", active: false },
  heating: { glyph: icon.heatWave, text: "Heating", active: true },
  holding: { glyph: icon.heatWave, text: "Holding", active: false },
  cooling: { glyph: icon.cooling, text: "Cooling", active: false },
  fast: { glyph: icon.flash, text: "Fast heat", active: true },
  sleep: { glyph: icon.moon, text: "Sleep mode", active: true },
  offline: { glyph: icon.wifiOff, text: "Offline", active: false },
};

export class CatmatCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _sheet: { state: true },
  };

  declare hass: HomeAssistant;
  declare _config: CatmatConfig | undefined;
  declare _sheet: boolean;

  private readonly _uid = `c${++instances}`;
  private readonly _store: Store = new Optimistic();
  private readonly _timers = new Map<Field, ReturnType<typeof setTimeout>>();
  private _redraw?: ReturnType<typeof setTimeout>;
  private _roles?: Roles;
  private _rolesFor?: unknown;
  private _deps: unknown[] = [];
  private readonly _inView = new InViewController(this);

  constructor() {
    super();
    this._sheet = false;
  }

  static getConfigElement(): HTMLElement {
    return document.createElement("catmat-card-editor");
  }

  static getStubConfig(hass: HomeAssistant): CatmatConfig {
    return { type: "custom:catmat-card", entity: matClimates(hass)[0] ?? "" };
  }

  setConfig(config: CatmatConfig): void {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    if (this._config?.entity !== config.entity) this._discardPending();
    this._config = { ...config };
  }

  getCardSize(): number {
    return 10;
  }

  getGridOptions() {
    return { columns: 12, rows: "auto", min_columns: 6 };
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._discardPending();
    clearTimeout(this._redraw);
  }

  /** Home Assistant sends a new `hass` on every state change in the house. Redraw only when something this mat uses changed. */
  protected shouldUpdate(changed: PropertyValues<this>): boolean {
    if (!changed.has("hass") || changed.size > 1) return true;
    const hass = this.hass;
    const roles = this._rolesNow();
    const deps: unknown[] = [hass.entities, hass.config?.unit_system?.temperature, hass.themes?.darkMode];
    if (roles) deps.push(hass.states[roles.climate], ...Object.values(roles.entities).map((id) => hass.states[id!]));
    const same = deps.length === this._deps.length && deps.every((dep, i) => dep === this._deps[i]);
    this._deps = deps;
    return !same;
  }

  private _rolesNow(): Roles | undefined {
    const entity = this._config?.entity;
    if (!entity || !this.hass) return undefined;
    if (this._rolesFor !== this.hass.entities || this._roles?.climate !== entity) {
      this._roles = discover(this.hass, entity);
      this._rolesFor = this.hass.entities;
    }
    return this._roles;
  }

  // ---- changing the mat ----

  /** Step buttons coalesce repeats; the dial itself previews drags until release. */
  private _set(field: Field, value: Value, delay = 0): void {
    if (field === "power" && !value) {
      this._stopHold();
      clearTimeout(this._timers.get("targetC"));
      this._timers.delete("targetC");
      this._store.drop("targetC");
    }
    this._store.edit(field, value);
    if (field === "power" || field === "fast" || field === "sleep" || field === "schedule") fireHaptic("light");
    clearTimeout(this._timers.get(field));
    if (delay === 0) this._commit(field, value);
    else this._timers.set(field, setTimeout(() => this._commit(field, value), delay));
    this.requestUpdate();
  }

  private _discardPending(): void {
    this._stopHold();
    for (const [field, timer] of this._timers) {
      clearTimeout(timer);
      this._store.drop(field);
    }
    this._timers.clear();
  }

  private _commit(field: Field, value: Value): void {
    const roles = this._rolesNow();
    if (!roles) return;
    this._timers.delete(field);
    this._store.send(field, value);
    this.requestUpdate();
    clearTimeout(this._redraw);
    this._redraw = setTimeout(() => this.requestUpdate(), ECHO_MS + 40);
    sendCommand(this.hass, roles, field, value).catch(() => {
      this._store.drop(field);
      this.requestUpdate();
      showToast(this, { message: "Couldn't reach the mat", kind: "error", id: "catmat-send" });
    });
  }

  private _press(): void {
    const roles = this._rolesNow();
    if (!roles) return;
    refreshMat(this.hass, roles).catch(() => showToast(this, { message: "Couldn't reach the mat", kind: "error", id: "catmat-send" }));
  }

  private _holdDelay?: ReturnType<typeof setTimeout>;
  private _holdRepeat?: ReturnType<typeof setInterval>;

  private _tapStep?: () => boolean;

  /** On touch, wait for lift or a sustained hold. A swipe that starts on a stepper must still scroll. */
  private _startHold = (step: () => boolean) => (event: PointerEvent): void => {
    if (!event.isPrimary || event.button !== 0) return;
    this._stopHold();
    if (event.pointerType === "touch") this._tapStep = step;
    else if (step()) fireHaptic("light");
    else return;
    this._holdDelay = setTimeout(() => {
      this._tapStep = undefined;
      if (!step()) return;
      fireHaptic("light");
      this._holdRepeat = setInterval(() => {
        if (!step()) this._stopHold();
        else fireHaptic("light");
      }, 100);
    }, HOLD_DELAY_MS);
  };

  private _endHold = (): void => {
    if (this._tapStep?.()) fireHaptic("light");
    this._stopHold();
  };

  private _stopHold = (): void => {
    this._tapStep = undefined;
    clearTimeout(this._holdDelay);
    clearInterval(this._holdRepeat);
  };

  private _keyStep = (step: () => boolean) => (event: MouseEvent): void => {
    if (event.detail === 0) step();
  };

  private _nudgeTarget(by: number): boolean {
    const now = this._lastTarget;
    if (now === null || !this._adjustable) return false;
    const next = clampC(now + by);
    if (next === now) return false;
    this._lastTarget = next;
    this._set("targetC", next, COMMIT_DELAY_MS);
    return true;
  }

  private _nudgeTimer(by: number): boolean {
    const now = this._lastTimer;
    if (now === null || !this._canControl) return false;
    const next = Math.min(TIMER_MAX_H, Math.max(TIMER_MIN_H, now + by));
    if (next === now) return false;
    this._lastTimer = next;
    this._set("timerH", next, COMMIT_DELAY_MS);
    return true;
  }

  private _timerKey = (event: KeyboardEvent): void => {
    const now = this._lastTimer;
    if (now === null || !this._canControl) return;
    let next: number | null = null;
    if (event.key === "ArrowUp" || event.key === "ArrowRight") next = Math.min(TIMER_MAX_H, now + 1);
    else if (event.key === "ArrowDown" || event.key === "ArrowLeft") next = Math.max(TIMER_MIN_H, now - 1);
    else if (event.key === "PageUp") next = Math.min(TIMER_MAX_H, now + 4);
    else if (event.key === "PageDown") next = Math.max(TIMER_MIN_H, now - 4);
    else if (event.key === "Home") next = TIMER_MIN_H;
    else if (event.key === "End") next = TIMER_MAX_H;
    if (next === null || next === now) return;
    event.preventDefault();
    this._lastTimer = next;
    this._set("timerH", next, COMMIT_DELAY_MS);
  };

  private _lastTarget: number | null = null;
  private _lastTimer: number | null = null;
  private _canControl = false;
  private _adjustable = false;

  // ---- drawing ----

  protected render(): TemplateResult {
    const config = this._config;
    const roles = this._rolesNow();
    if (!config?.entity || !roles) return this._message(config?.entity ? "This isn't a CatMat mat. Pick the climate entity of your mat." : "Pick your mat in the card settings.");

    const unit = tempUnit(this.hass);
    const actual = readView(this.hass, roles);
    if (!actual.online || actual.controlsReady === false) this._discardPending();
    const view = withLocal(actual, this._store);
    this._lastTarget = view.targetC;
    this._lastTimer = view.timerH;
    const mode = modeOf(view);
    const statusKind = statusOf(view);
    const waiting = this._store.waiting;
    const dark = this.hass.themes?.darkMode === true;
    const name = config.name?.trim() || this._deviceName(roles) || "Heated bed";
    const online = view.online;
    const arming = online && view.controlsReady === false;
    const canControl = online && !arming;
    this._canControl = canControl;
    const controller = controllerUnit(view, unit);
    const hours = view.remainingMin !== null ? Math.max(1, Math.ceil(view.remainingMin / 60)) : view.timerH;
    const art = config.image?.startsWith("data:image/webp;base64,")
      ? html`<img class="picture" src=${config.image} alt="" draggable="false" style=${`object-fit:${config.image_fit === "cover" ? "cover" : "contain"}`}>`
      : renderArt({
          mode,
          energy: this._energy(view, mode),
          tempText: online && view.power && view.targetC !== null ? String(cToUnit(view.targetC, controller)) : "",
          timeText: online && view.power ? (hours !== null ? String(hours) : "--") : "",
          uid: this._uid,
        });
    const status = STATUS[statusKind];
    const adjustable = canControl && view.power === true && view.targetC !== null;
    this._adjustable = adjustable;
    const schedule = view.schedule === false ? "Schedule off" : view.scheduleStart
      ? `${view.scheduleRepeat === "daily" ? "Every day" : view.scheduleRepeat === "once" ? "Once" : "Scheduled"} at ${view.scheduleStart}`
      : "Schedule on";
    const showTimer = view.has.timer && online && view.timerH !== null;

    return html`<ha-card>
      <catmat-lu-root mode="card" data-scheme=${dark ? "dark" : "light"}>
        <div class="card" data-mode=${mode} data-status=${statusKind} ?data-heating=${actual.heating === true && !!view.power} ?data-paused=${!this._inView.visible}>
          <header class="head">
            <div class="titles">
              <h2 class="name">${name}</h2>
              <div class="summary">
                <span class="status" role="status"><svg class=${`glyph${status.active ? " live" : ""}`} viewBox="0 0 24 24" aria-hidden="true"><path d=${status.glyph}></path></svg>${status.text}</span>
                ${view.measuredC !== null ? html`<span class="current"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${mdiThermometer}></path></svg>Now ${formatTemp(view.measuredC, unit)}</span>` : nothing}
                ${waiting ? html`<span class="sending" role="status" title="Sending to the mat"><span class="visually-hidden">Sending to the mat</span></span>` : nothing}
              </div>
            </div>
            <catmat-lu-button class="power" kind=${view.power ? "primary" : "secondary"} icon-only icon=${icon.power} label=${view.power ? "Turn off" : "Turn on"}
              ?disabled=${!canControl || view.power === null} @click=${() => this._set("power", !view.power)}></catmat-lu-button>
            <catmat-lu-button class="gear" kind="quiet" icon-only icon=${icon.cog} label="Mat settings" @click=${() => (this._sheet = true)}></catmat-lu-button>
          </header>

          ${!online ? html`<div class="notice offline" role="status"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${icon.wifiOff}></path></svg>
            <p><strong>Can't reach the mat.</strong> Check it's plugged in and on Wi-Fi.</p></div>`
            : arming ? html`<div class="notice arming" role="status">
              <span class="arming-spin" aria-hidden="true"></span>
              <p>Enabling controls…</p>
              ${view.has.refresh ? html`<catmat-lu-button class="retry" kind="secondary" label="Retry" @click=${() => this._press()}></catmat-lu-button>` : nothing}
            </div>` : nothing}

          <div class="body">

          <catmat-dial class="dial" .value=${view.targetC} .measured=${view.measuredC} .unit=${unit} .power=${view.power === true}
              .disabled=${!adjustable}
              @catmat-dial-change=${(event: CustomEvent<{ value: number; immediate: boolean }>) =>
                this._set("targetC", event.detail.value, event.detail.immediate ? 0 : COMMIT_DELAY_MS)}>
            <div slot="art" class="art" aria-hidden="true">${art}</div>
            <div slot="controls" class="dial-controls">
              <catmat-lu-button kind="secondary" icon-only icon=${icon.minus} label="Lower temperature" ?disabled=${!adjustable || (view.targetC ?? MIN_C) <= MIN_C}
                @pointerdown=${this._startHold(() => this._nudgeTarget(-1))} @pointerup=${this._endHold} @pointercancel=${this._stopHold} @pointerleave=${this._stopHold} @click=${this._keyStep(() => this._nudgeTarget(-1))}></catmat-lu-button>
              <catmat-lu-button kind="secondary" icon-only icon=${icon.plus} label="Raise temperature" ?disabled=${!adjustable || (view.targetC ?? MAX_C) >= MAX_C}
                @pointerdown=${this._startHold(() => this._nudgeTarget(1))} @pointerup=${this._endHold} @pointercancel=${this._stopHold} @pointerleave=${this._stopHold} @click=${this._keyStep(() => this._nudgeTarget(1))}></catmat-lu-button>
            </div>
          </catmat-dial>

          <div class="actions">
          ${view.has.fast_heat || view.has.sleep_mode ? html`<div class="modes">
            ${view.has.fast_heat ? this._tile("Fast heat", icon.flash, view.fast, !canControl, (on) => this._set("fast", on)) : nothing}
            ${view.has.sleep_mode ? this._tile("Sleep", icon.moon, view.sleep, !canControl, (on) => this._set("sleep", on)) : nothing}
          </div>` : nothing}

          ${showTimer ? html`<div class=${`timer${!canControl ? " disabled" : ""}`}>
            <div class="timer-head">
              <div class="timer-title"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${icon.timer}></path></svg>
                <span id=${`${this._uid}-timer-label`}>Auto-off</span></div>
              ${view.remainingMin !== null && view.power ? html`<span class="left">${formatDuration(view.remainingMin)} left</span>` : nothing}
            </div>
            <div class="timer-control">
              <catmat-lu-button kind="quiet" icon-only icon=${icon.minus} label="Shorter Auto-off"
                ?disabled=${!canControl || (view.timerH ?? TIMER_MIN_H) <= TIMER_MIN_H}
                @pointerdown=${this._startHold(() => this._nudgeTimer(-1))} @pointerup=${this._endHold} @pointercancel=${this._stopHold} @pointerleave=${this._stopHold}
                @click=${this._keyStep(() => this._nudgeTimer(-1))}></catmat-lu-button>
              <div class="timer-value" role="spinbutton" tabindex=${canControl ? 0 : nothing}
                aria-labelledby=${`${this._uid}-timer-label`} aria-valuenow=${view.timerH!} aria-valuemin=${TIMER_MIN_H} aria-valuemax=${TIMER_MAX_H}
                aria-valuetext=${`${view.timerH} h`} aria-disabled=${!canControl ? "true" : nothing} @keydown=${this._timerKey}>
                <span class="timer-num">${view.timerH}</span><span class="timer-unit">h</span>
              </div>
              <catmat-lu-button kind="quiet" icon-only icon=${icon.plus} label="Longer Auto-off"
                ?disabled=${!canControl || (view.timerH ?? TIMER_MAX_H) >= TIMER_MAX_H}
                @pointerdown=${this._startHold(() => this._nudgeTimer(1))} @pointerup=${this._endHold} @pointercancel=${this._stopHold} @pointerleave=${this._stopHold}
                @click=${this._keyStep(() => this._nudgeTimer(1))}></catmat-lu-button>
            </div>
          </div>` : nothing}

          ${view.schedule !== null ? html`<button class="schedule" type="button" @click=${() => (this._sheet = true)} aria-haspopup="dialog">
            <svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${icon.calendar}></path></svg>
            <span>${schedule}</span>
            <svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${mdiChevronRight}></path></svg>
          </button>` : nothing}
          </div>
          </div>
        </div>

        <catmat-lu-sheet .open=${this._sheet} .history=${false} heading="Mat settings" @lu-close=${() => (this._sheet = false)}>
          ${this._settings(view, unit)}
        </catmat-lu-sheet>
      </catmat-lu-root>
    </ha-card>`;
  }

  private _message(text: string): TemplateResult {
    return html`<ha-card><catmat-lu-root mode="card"><div class="card message"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${icon.heatWave}></path></svg><p>${text}</p></div></catmat-lu-root></ha-card>`;
  }

  private _deviceName(roles: Roles): string | undefined {
    const friendly = this.hass.states[roles.climate]?.attributes.friendly_name;
    return typeof friendly === "string" ? friendly : undefined;
  }

  /** 0 to 1: how hot the drawing glows. Off is cold; sleep is dimmer; fast heat is full. */
  private _energy(view: View, mode: Mode): number {
    if (mode === "off" || mode === "offline" || view.targetC === null) return 0;
    const base = 0.3 + 0.7 * heatFraction(view.targetC);
    return mode === "fast" ? 1 : mode === "sleep" ? base * 0.55 : base;
  }

  private _tile(label: string, glyph: string, on: boolean | null, disabled: boolean, toggle: (on: boolean) => void): TemplateResult {
    return html`<button class="tile" type="button" aria-pressed=${on ? "true" : "false"} ?disabled=${disabled || on === null} @click=${() => toggle(!on)}>
      <span class="tile-icon"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${glyph}></path></svg>
        <svg class="badge" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12"></circle><path d=${icon.check} transform="translate(4 4) scale(.67)"></path></svg></span>
      <span class="tile-label">${label}</span>
    </button>`;
  }

  private _settings(view: View, unit: ReturnType<typeof tempUnit>): TemplateResult {
    const online = view.online;
    const arming = online && view.controlsReady === false;
    const canControl = online && !arming;
    const stageMin = cToUnit(MIN_C, unit);
    const stageMax = cToUnit(STAGE_MAX_C, unit);
    return html`<div class="settings" data-scheme=${this.hass.themes?.darkMode === true ? "dark" : "light"}>
      ${!online ? html`<div class="notice offline" role="status"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d=${icon.wifiOff}></path></svg><p>Settings can be changed when the mat is back online.</p></div>` : html`
      ${arming ? html`<div class="notice arming" role="status"><span class="arming-spin" aria-hidden="true"></span><p>Enabling controls…</p></div>` : nothing}
      ${view.has.schedule ? html`<section class="group">
        <div class="group-head"><h3>Schedule</h3>
          <button class="switch" type="button" role="switch" aria-label="Schedule" aria-checked=${view.schedule ? "true" : "false"} ?disabled=${!canControl || view.schedule === null}
            @click=${() => this._set("schedule", !view.schedule)}><span class="knob"><svg viewBox="0 0 24 24" aria-hidden="true"><path d=${icon.check}></path></svg></span></button></div>
        ${view.has.schedule_start ? html`<label class="field"><span>Start</span>
          <input type="time" .value=${view.scheduleStart ?? ""} ?disabled=${!canControl || view.schedule !== true}
            @change=${(event: Event) => { const v = (event.target as HTMLInputElement).value; if (v) this._set("scheduleStart", v); }}></label>` : nothing}
        ${view.has.schedule_duration ? html`<catmat-lu-stepper label="Runs for" unit="h" min=${TIMER_MIN_H} max=${TIMER_MAX_H} step="1" .value=${view.scheduleDuration ?? TIMER_MIN_H}
          ?disabled=${!canControl || view.schedule !== true} decrease-label="Shorter" increase-label="Longer"
          @lu-change=${(event: CustomEvent<{ value: number }>) => this._set("scheduleDuration", event.detail.value, COMMIT_DELAY_MS)}></catmat-lu-stepper>` : nothing}
        ${view.has.schedule_repeat ? html`<catmat-lu-segmented label="Repeat" .value=${view.scheduleRepeat ?? ""} ?disabled=${!canControl || view.schedule !== true}
          .options=${[{ value: "once", label: "Once" }, { value: "daily", label: "Every day" }]}
          @lu-change=${(event: CustomEvent<{ value: string }>) => this._set("scheduleRepeat", event.detail.value)}></catmat-lu-segmented>` : nothing}
      </section>` : nothing}

      ${view.has.sleep_stage_1 ? html`<section class="group"><h3>Sleep temperatures</h3>
        ${view.stages.map((stage, i) => view.has[`sleep_stage_${i + 1}` as "sleep_stage_1"] ? html`<catmat-lu-stepper label=${`Stage ${i + 1}`} unit=${unit} min=${stageMin} max=${stageMax} step="1"
          .value=${stage === null ? stageMin : cToUnit(stage, unit)} ?disabled=${!canControl || stage === null} decrease-label="Cooler" increase-label="Warmer"
          @lu-change=${(event: CustomEvent<{ value: number }>) => this._stage(i, stage, event)}></catmat-lu-stepper>` : nothing)}
      </section>` : nothing}

      ${view.has.display_unit ? html`<section class="group"><h3>Mat display</h3>
        <catmat-lu-segmented label="Temperature unit" .value=${view.displayUnit ?? ""} ?disabled=${!canControl}
          .options=${[{ value: "celsius", label: "°C" }, { value: "fahrenheit", label: "°F" }]}
          @lu-change=${(event: CustomEvent<{ value: string }>) => this._set("displayUnit", event.detail.value)}></catmat-lu-segmented></section>` : nothing}

      ${view.has.refresh ? html`<div class="settings-actions">
        <catmat-lu-button kind="secondary" icon=${icon.refresh} label="Update now" @click=${() => this._press()}></catmat-lu-button>
      </div>` : nothing}`}
    </div>`;
  }

  /** A stage stepper shows whole degrees in the Home Assistant unit. One Fahrenheit step is 0.56 degrees Celsius, so two neighbouring Fahrenheit
   * values can be the same Celsius value: follow the direction of the press instead, and show the Celsius value's own Fahrenheit. */
  private _stage(index: number, stageC: number | null, event: CustomEvent<{ value: number }>): void {
    if (stageC === null) return;
    const unit = tempUnit(this.hass);
    const shown = event.detail.value;
    const direction = shown > cToUnit(stageC, unit) ? 1 : -1;
    const next = Math.min(STAGE_MAX_C, Math.max(MIN_C, unit === "°C" ? shown : stageC + direction));
    (event.target as HTMLElement & { value: number }).value = cToUnit(next, unit);
    this._set(`stage${index}` as Field, next, COMMIT_DELAY_MS);
  }

  static styles = cardStyles;
}
