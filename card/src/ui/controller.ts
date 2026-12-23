// One controller per card: reads the bed from each new `hass`, follows every change to the bed's answer through
// `Ops`, keeps the last day's history, and runs its one-minute clock only while the card is on screen.
import { Ops, fireHaptic } from "lucent-ha";
import { DAY_MS, follow, loadDay, type Series } from "../core/day.ts";
import { fromC, type Hass, type HassState } from "../core/hass.ts";
import { HOURS_MAX, HOURS_MIN, MAX_C, MIN_C, STAGE_MAX_C, readMat, steadyEnd, type Mat } from "../core/mat.ts";
import { discover, type Role, type Roles } from "../core/roles.ts";

/** Repeated steps on a minus or plus become one call. */
const COALESCE_MS = 400;
/** After a reconnect the bed takes a few seconds, now and then a second round; say nothing before this. */
const ENABLING_QUIET_MS = 15_000;
const CLOCK_MS = 60_000;
/** History older than this is read again when the card comes back into view. */
const STALE_MS = 10 * 60_000;
const DAY_ROLES = ["climate", "temperature", "connection"] as const;

export class Controller {
  hass!: Hass;
  roles: Roles = {};
  mat: Mat | null = null;
  /** What Fast heat will return to: what the integration says, else remembered from while it was off. */
  backC: number | null = null;
  private endsAt: number | null = null;
  series: Series | null = null;
  /** Bumped when the history changes, so the strip only redraws then. */
  seriesAt = 0;
  /** True once the bed has been enabling its controls for longer than a normal reconnect takes. */
  slowStart = false;
  readonly ops = new Ops({ changed: () => this.changed(), refused: "The bed did not take that. Try again." });

  private entity = "";
  private registry: Hass["entities"] | null = null;
  private seen: (HassState | undefined)[] = [];
  private readonly listeners = new Set<() => void>();
  private readonly waiting = new Map<string, { timer: ReturnType<typeof setTimeout>; skip: () => void; send: () => void }>();
  private visible = false;
  private clock: ReturnType<typeof setInterval> | undefined;
  private enabling: ReturnType<typeof setTimeout> | undefined;
  private loading = false;
  private loadedAt = 0;

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private changed(): void {
    for (const listener of this.listeners) listener();
  }

  /** Cheap when nothing of this bed changed: Home Assistant hands a new `hass` for every state anywhere. */
  update(hass: Hass, entity: string): void {
    const settings = this.hass?.locale !== hass.locale || this.hass?.themes !== hass.themes;
    this.hass = hass;
    let fresh = settings;
    if (entity !== this.entity || hass.entities !== this.registry) {
      if (entity !== this.entity) this.reset();
      this.entity = entity;
      this.registry = hass.entities;
      this.roles = discover(hass, entity);
      fresh = true;
    }
    const ids = Object.values(this.roles);
    if (ids.length !== this.seen.length) fresh = true;
    for (let i = 0; i < ids.length; i++) {
      const state = hass.states[ids[i]!];
      if (state !== this.seen[i]) fresh = true;
      this.seen[i] = state;
    }
    this.seen.length = ids.length;
    if (!fresh) return;
    this.read();
    this.changed();
  }

  private read(): void {
    const before = this.mat;
    const mat = (this.mat = readMat(this.hass, this.roles));
    this.endsAt = mat.endsAt = steadyEnd(this.endsAt, mat.endsAt);
    // Entities arrive one by one: Fast heat's own 55 can show before its switch does, so 55 teaches nothing.
    if (mat.returnsToC !== null) this.backC = mat.returnsToC;
    else if (mat.targetC !== null && mat.targetC < MAX_C && mat.fast === false) this.backC = mat.targetC;
    if (!mat.reachable && before?.reachable) this.forget();
    this.ops.settle();
    if (mat.link !== "enabling") {
      clearTimeout(this.enabling);
      this.enabling = undefined;
      this.slowStart = false;
    } else if (!this.enabling && !this.slowStart) {
      this.enabling = setTimeout(() => { this.enabling = undefined; this.slowStart = true; this.changed(); }, ENABLING_QUIET_MS);
    }
    if (this.series && follow(this.series, this.hass, this.roles, Date.now())) this.seriesAt++;
  }

  /** Nothing asked for can arrive any more. */
  private forget(): void {
    for (const [key, wait] of this.waiting) {
      clearTimeout(wait.timer);
      wait.skip();
      this.ops.clear(key);
    }
    this.waiting.clear();
  }

  private reset(): void {
    this.forget();
    this.ops.dispose();
    this.seen = [];
    this.mat = null;
    this.backC = null;
    this.endsAt = null;
    this.series = null;
    this.loadedAt = 0;
  }

  // ---- on screen ----

  setVisible(visible: boolean): void {
    if (visible === this.visible) return;
    this.visible = visible;
    clearInterval(this.clock);
    if (!visible) return;
    this.clock = setInterval(() => { this.changed(); this.load(); }, CLOCK_MS);
    this.load();
    this.changed();
  }

  /** History is read when the card is first seen, and again after it has been away a while. */
  private load(): void {
    const now = Date.now();
    if (this.loading || !this.hass || !this.mat || (this.series && now - this.loadedAt < STALE_MS)) {
      if (this.series) this.loadedAt = now;
      return;
    }
    this.loading = true;
    const entity = this.entity;
    void loadDay(this.hass, this.roles, now)
      .then((series) => {
        if (entity !== this.entity) return;
        follow(series, this.hass, this.roles, Date.now());
        this.series = series;
        this.seriesAt++;
        this.loadedAt = Date.now();
        this.changed();
      })
      // Without history the strip stays empty; the next clock tick asks again.
      .catch((error: unknown) => console.warn("catmat-card: history", error))
      .finally(() => { this.loading = false; });
  }

  /** Where the strip's window starts and ends now. */
  day(): { from: number; to: number; unit: string } {
    const to = Date.now();
    const id = this.roles.temperature;
    const unit = (id && this.hass.states[id]?.attributes.unit_of_measurement) || this.mat?.unit || "°C";
    return { from: to - DAY_MS, to, unit: String(unit) };
  }

  get dayRoles(): boolean {
    return DAY_ROLES.some((role) => this.roles[role]);
  }

  dispose(): void {
    // A step pressed a moment before leaving the page is still sent.
    for (const wait of this.waiting.values()) { clearTimeout(wait.timer); wait.send(); }
    this.waiting.clear();
    clearInterval(this.clock);
    clearTimeout(this.enabling);
    this.visible = false;
    this.ops.dispose();
  }

  // ---- changing the bed ----

  private call(domain: string, service: string, role: Role, data: object = {}): Promise<unknown> {
    const entity = this.roles[role];
    if (!entity) return Promise.reject(new Error("The integration does not offer this yet"));
    return this.hass.callService(domain, service, { entity_id: entity, ...data });
  }

  private run(key: string, value: unknown, send: () => Promise<unknown>, echo?: () => unknown): void {
    fireHaptic("light");
    void this.ops.run(key, value, send, echo);
  }

  /** Shows `value` at once and sends it when the presses stop. */
  private later(key: string, value: number, send: () => Promise<unknown>, echo: () => unknown): void {
    const old = this.waiting.get(key);
    clearTimeout(old?.timer);
    let go = (): void => undefined;
    let skip = (): void => undefined;
    const work = new Promise<unknown>((resolve, reject) => {
      skip = () => resolve(undefined);
      go = () => {
        this.waiting.delete(key);
        if (echo() === value) resolve(undefined);
        else send().then(resolve, reject);
        this.changed();
      };
    });
    this.waiting.set(key, { timer: setTimeout(go, COALESCE_MS), skip, send: go });
    void this.ops.run(key, value, () => work, echo);
    // The older run is replaced by now, so letting it finish changes nothing.
    old?.skip();
  }

  /** Minus or plus is still being pressed: the target has not been sent yet. */
  get stepping(): boolean {
    return this.waiting.has("target");
  }

  shown<T>(key: string, real: T): T {
    return this.ops.shown(key, real);
  }

  power(on: boolean): void {
    this.run("power", on, () => this.call("climate", "set_hvac_mode", "climate", { hvac_mode: on ? "heat" : "off" }), () => this.mat?.power);
  }

  private targetCall(celsius: number): [() => Promise<unknown>, () => unknown] {
    return [() => this.call("climate", "set_temperature", "climate", { temperature: fromC(celsius, this.mat!.unit) }), () => this.mat?.targetC];
  }

  /** The dial let go. */
  target(celsius: number): void {
    if (celsius === MAX_C && !this.mat?.fast) this.backC = null;
    const wait = this.waiting.get("target");
    if (wait) { clearTimeout(wait.timer); this.waiting.delete("target"); }
    const [send, echo] = this.targetCall(celsius);
    void this.ops.run("target", celsius, send, echo);
    wait?.skip();
  }

  /** One press of minus or plus, or one arrow key. */
  stepTarget(by: number): void {
    const current = this.shown("target", this.mat?.targetC ?? null);
    if (current === null) return;
    const next = Math.min(MAX_C, Math.max(MIN_C, current + by));
    if (next === current) return;
    if (next === MAX_C && !this.mat?.fast) this.backC = null;
    this.later("target", next, ...this.targetCall(next));
  }

  fast(on: boolean): void {
    this.run("fast", on, () => this.call("switch", on ? "turn_on" : "turn_off", "fast"), () => this.mat?.fast);
  }

  sleep(on: boolean): void {
    this.run("sleep", on, () => this.call("switch", on ? "turn_on" : "turn_off", "sleep"), () => this.mat?.sleep);
  }

  hours(value: number): void {
    const next = Math.min(HOURS_MAX, Math.max(HOURS_MIN, value));
    this.later("hours", next, () => this.call("number", "set_value", "timer", { value: next }), () => this.mat?.hours);
  }

  schedule(on: boolean): void {
    this.run("schedule", on, () => this.call("switch", on ? "turn_on" : "turn_off", "schedule"), () => this.mat?.schedule.on);
  }

  start(time: string): void {
    this.run("start", time, () => this.call("time", "set_value", "start", { time: `${time}:00` }), () => this.mat?.schedule.start);
  }

  duration(value: number): void {
    this.later("duration", value, () => this.call("number", "set_value", "duration", { value }), () => this.mat?.schedule.hours);
  }

  repeat(value: string): void {
    this.run("repeat", value, () => this.call("select", "select_option", "repeat", { option: value }), () => this.mat?.schedule.repeat);
  }

  stage(index: number, celsius: number): void {
    const next = Math.min(STAGE_MAX_C, Math.max(MIN_C, celsius));
    const role = `stage${index + 1}` as Role;
    this.later(`stage${index}`, next, () => this.call("number", "set_value", role, { value: fromC(next, this.mat!.unit) }), () => this.mat?.stages[index]);
  }

  displayUnit(unit: "°C" | "°F"): void {
    this.run("unit", unit, () => this.call("select", "select_option", "unit", { option: unit === "°C" ? "celsius" : "fahrenheit" }), () => this.mat?.displayUnit);
  }

  quickLook(option: string): void {
    this.run("quickLook", option, () => this.call("select", "select_option", "quickLook", { option }), () => this.mat?.quickLook);
  }

  refresh(): void {
    this.run("refresh", true, () => this.call("button", "press", "refresh"));
  }
}
