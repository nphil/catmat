/** What the card knows about one mat, read from Home Assistant, and the pure rules around it (no DOM, no Lit).
 * The data contract is docs/contract.md: every entity of the mat's device is found by `device_id` + `translation_key`. */
import type { HomeAssistant } from "./types.ts";

export const ROLES = [
  "fast_heat", "sleep_mode", "timer", "timer_remaining", "schedule", "schedule_start", "schedule_duration",
  "schedule_repeat", "sleep_stage_1", "sleep_stage_2", "sleep_stage_3", "sleep_stage_4", "display_unit",
  "connected", "controls_ready", "refresh",
] as const;
export type Role = (typeof ROLES)[number];

export interface Roles {
  climate: string;
  deviceId: string;
  entities: Partial<Record<Role, string>>;
}

/** The mat's own range in whole degrees Celsius (the wire value is an integer 27 to 55). */
export const MIN_C = 27;
export const MAX_C = 55;
export const STAGE_MAX_C = 54;
export const TIMER_MIN_H = 1;
export const TIMER_MAX_H = 23;

export type Unit = "°C" | "°F";

/** The entities of the climate entity's device, by translation key. Undefined when the registry does not know the climate entity or its device. */
export function discover(hass: Pick<HomeAssistant, "entities">, climate: string): Roles | undefined {
  const registry = hass.entities;
  const deviceId = registry?.[climate]?.device_id;
  if (!registry || !deviceId) return undefined;
  const entities: Partial<Record<Role, string>> = {};
  for (const [entityId, entry] of Object.entries(registry)) {
    if (!entry || entry.device_id !== deviceId || !entry.translation_key) continue;
    const role = (ROLES as readonly string[]).includes(entry.translation_key) ? (entry.translation_key as Role) : undefined;
    if (role) entities[role] = entityId;
  }
  return { climate, deviceId, entities };
}

/** Climate entities that belong to the catmat integration (the editor's and the stub's candidates). */
export function matClimates(hass: Pick<HomeAssistant, "entities">): string[] {
  return Object.values(hass.entities ?? {})
    .filter((entry): entry is NonNullable<typeof entry> => !!entry && entry.platform === "catmat" && entry.translation_key === "mat" && entry.entity_id.startsWith("climate."))
    .map((entry) => entry.entity_id)
    .sort();
}

export function tempUnit(hass: Pick<HomeAssistant, "config">): Unit {
  return hass.config?.unit_system?.temperature === "°F" ? "°F" : "°C";
}

/** Whole degrees as Home Assistant shows them for a unit (it rounds Fahrenheit to whole degrees). */
export function cToUnit(c: number, unit: Unit): number {
  return unit === "°F" ? Math.round((c * 9) / 5 + 32) : c;
}

export function unitToC(value: number, unit: Unit): number {
  return unit === "°F" ? Math.round(((value - 32) * 5) / 9) : Math.round(value);
}

/** A reading in the unit an entity reports (`unit_of_measurement`) as whole degrees Celsius. */
export function readingToC(value: number, entityUnit: unknown): number {
  return entityUnit === "°F" ? Math.round(((value - 32) * 5) / 9) : Math.round(value);
}

export function clampC(c: number, max = MAX_C): number {
  return Math.min(max, Math.max(MIN_C, Math.round(c)));
}

/** Fraction of the heat range, 0 to 1. */
export function heatFraction(c: number): number {
  return (clampC(c) - MIN_C) / (MAX_C - MIN_C);
}

export function formatTemp(c: number | null | undefined, unit: Unit): string {
  return c === null || c === undefined ? "–" : `${cToUnit(c, unit)}${unit}`;
}

/** "7 h 59 min", "45 min", "3 h". */
export function formatDuration(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export type Repeat = "once" | "daily";

export interface View {
  online: boolean;
  /** True when commands can reach the heater, false while arming after reconnect, null when the entity is absent or unknown. */
  controlsReady: boolean | null;
  power: boolean | null;
  /** The mat's heating element is drawing power right now (`hvac_action`). */
  heating: boolean | null;
  targetC: number | null;
  measuredC: number | null;
  fast: boolean | null;
  sleep: boolean | null;
  timerH: number | null;
  remainingMin: number | null;
  schedule: boolean | null;
  scheduleStart: string | null;
  scheduleDuration: number | null;
  scheduleRepeat: Repeat | null;
  stages: (number | null)[];
  displayUnit: "celsius" | "fahrenheit" | null;
  /** Which optional entities the integration provided. */
  has: Record<Role, boolean>;
}

const UNUSABLE = new Set(["unavailable", "unknown", ""]);

function num(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** Reads the mat's state. `online` is false when the mat is not connected: then no value is trustworthy and all are null. */
export function readView(hass: HomeAssistant, roles: Roles): View {
  const states = hass.states;
  const unit = tempUnit(hass);
  const climate = states[roles.climate];
  const stateOf = (role: Role) => {
    const id = roles.entities[role];
    const s = id ? states[id] : undefined;
    return s && !UNUSABLE.has(s.state) ? s : undefined;
  };
  const has = Object.fromEntries(ROLES.map((role) => [role, !!roles.entities[role]])) as Record<Role, boolean>;
  const connected = roles.entities.connected ? states[roles.entities.connected] : undefined;
  const online = !!climate && climate.state !== "unavailable" && !(connected && connected.state !== "on");
  const empty: View = {
    online: false, controlsReady: null, power: null, heating: null, targetC: null, measuredC: null, fast: null, sleep: null, timerH: null, remainingMin: null,
    schedule: null, scheduleStart: null, scheduleDuration: null, scheduleRepeat: null, stages: [null, null, null, null], displayUnit: null, has,
  };
  if (!online || !climate) return empty;

  const attrs = climate.attributes;
  const target = num(attrs.temperature);
  const measured = num(attrs.current_temperature);
  const on = (role: Role): boolean | null => {
    const s = stateOf(role);
    return s ? s.state === "on" : null;
  };
  const whole = (role: Role): number | null => {
    const n = num(stateOf(role)?.state);
    return n === null ? null : Math.round(n);
  };
  const stages = (["sleep_stage_1", "sleep_stage_2", "sleep_stage_3", "sleep_stage_4"] as const).map((role) => {
    const s = stateOf(role);
    const n = s ? num(s.state) : null;
    return n === null ? null : readingToC(n, s?.attributes.unit_of_measurement);
  });
  const repeat = stateOf("schedule_repeat")?.state;
  const display = stateOf("display_unit")?.state;
  const start = stateOf("schedule_start")?.state;
  const remaining = num(stateOf("timer_remaining")?.state);
  return {
    online: true,
    controlsReady: on("controls_ready"),
    power: climate.state === "heat" ? true : climate.state === "off" ? false : null,
    heating: attrs.hvac_action === "heating" ? true : attrs.hvac_action === "off" || attrs.hvac_action === "idle" ? false : null,
    targetC: target === null ? null : clampC(unitToC(target, unit)),
    measuredC: measured === null ? null : unitToC(measured, unit),
    fast: on("fast_heat"),
    sleep: on("sleep_mode"),
    timerH: whole("timer"),
    remainingMin: remaining,
    schedule: on("schedule"),
    scheduleStart: start && /^\d{1,2}:\d{2}/.test(start) ? start.slice(0, 5).padStart(5, "0") : null,
    scheduleDuration: whole("schedule_duration"),
    scheduleRepeat: repeat === "once" || repeat === "daily" ? repeat : null,
    stages,
    displayUnit: display === "celsius" || display === "fahrenheit" ? display : null,
    has,
  };
}

export type Mode = "off" | "heat" | "fast" | "sleep" | "offline";
export type StatusKind = "off" | "offline" | "heating" | "holding" | "cooling" | "fast" | "sleep";

export function modeOf(view: View): Mode {
  if (!view.online) return "offline";
  if (!view.power) return "off";
  if (view.fast) return "fast";
  if (view.sleep) return "sleep";
  return "heat";
}

/** Human-facing status derived honestly from mode, heating element state, and measured vs. target temperature. */
export function statusOf(view: View): StatusKind {
  const mode = modeOf(view);
  if (mode === "heat" && view.heating === false) {
    return view.measuredC !== null && view.targetC !== null && view.measuredC > view.targetC ? "cooling" : "holding";
  }
  return mode === "heat" ? "heating" : mode;
}

/** The temperature unit the mat's own controller shows (falls back to the Home Assistant unit). */
export function controllerUnit(view: View, fallback: Unit): Unit {
  if (view.displayUnit === "celsius") return "°C";
  if (view.displayUnit === "fahrenheit") return "°F";
  return fallback;
}

/** The value in the unit an entity reports, for a service call. */
export function cForEntity(c: number, entityUnit: unknown): number {
  return entityUnit === "°F" ? Math.round((c * 9) / 5 + 32) : c;
}
