// A pretend CatMat: the entities the integration makes (docs/contract.md), how service calls change them, and a
// day of recorder rows. No DOM, so the tests use it too.
import { MAX_C, type Link } from "../src/core/mat.ts";
import { ROLE_KEYS, type Role } from "../src/core/roles.ts";

export const ID: Record<Role, string> = {
  climate: "climate.heated_bed", fast: "switch.heated_bed_fast_heat", sleep: "switch.heated_bed_sleep_mode",
  timer: "number.heated_bed_timer", remaining: "sensor.heated_bed_timer_remaining", temperature: "sensor.heated_bed_temperature",
  schedule: "switch.heated_bed_schedule", start: "time.heated_bed_schedule_start", duration: "number.heated_bed_schedule_duration",
  repeat: "select.heated_bed_schedule_repeat", stage1: "number.heated_bed_sleep_stage_1", stage2: "number.heated_bed_sleep_stage_2",
  stage3: "number.heated_bed_sleep_stage_3", stage4: "number.heated_bed_sleep_stage_4", unit: "select.heated_bed_display_unit",
  connection: "sensor.heated_bed_connection", powerCut: "sensor.heated_bed_last_power_cut", connected: "binary_sensor.heated_bed_connected",
  controls: "binary_sensor.heated_bed_controls_ready", refresh: "button.heated_bed_refresh",
};

/** Entities an older integration does not have yet. */
const NEW_ROLES: Role[] = ["temperature", "connection", "powerCut"];

export interface Bed {
  power: boolean;
  target: number;
  measured: number | null;
  heating: boolean;
  fast: boolean;
  /** The target Fast heat goes back to; null when the integration does not know it. */
  returnsTo: number | null;
  sleep: boolean;
  hours: number;
  remaining: number | null;
  schedule: boolean;
  start: string;
  duration: number;
  repeat: "once" | "daily";
  stages: number[];
  display: "celsius" | "fahrenheit";
  link: Link;
  cut: { at: number; back: number; restored: boolean } | null;
  /** Home Assistant's temperature unit. */
  unit: "°C" | "°F";
  old: boolean;
}

export const bed = (patch: Partial<Bed> = {}): Bed => ({
  power: false, target: 38, measured: null, heating: false, fast: false, returnsTo: null, sleep: false, hours: 7, remaining: null,
  schedule: true, start: "00:00", duration: 8, repeat: "daily", stages: [40, 37, 34, 31], display: "fahrenheit",
  link: "online", cut: null, unit: "°F", old: false, ...patch,
});

export function registry(spec: Bed): Record<string, { entity_id: string; device_id: string; platform: string; translation_key: string }> {
  const roles = (Object.keys(ID) as Role[]).filter((role) => !spec.old || !NEW_ROLES.includes(role));
  return Object.fromEntries(roles.map((role) => [ID[role], { entity_id: ID[role], device_id: "bed", platform: "catmat", translation_key: ROLE_KEYS[role] }]));
}

export interface Row {
  id: string;
  state: string;
  attributes: Record<string, unknown>;
  /** Seconds ago the state last changed. */
  ago: number;
}

export function states(spec: Bed): Row[] {
  const f = spec.unit === "°F";
  const whole = (c: number): number => Math.round(f ? (c * 9) / 5 + 32 : c);
  const fine = (c: number): number => Math.round((f ? (c * 9) / 5 + 32 : c) * 10) / 10;
  const gone = spec.link === "no_wifi" || spec.link === "no_power" || spec.link === "offline";
  const rows: Row[] = [];
  const put = (role: Role, state: string | number | null, attributes: Record<string, unknown> = {}, ago = 0): void => {
    if (spec.old && NEW_ROLES.includes(role)) return;
    const dead = gone && role !== "connection";
    // Home Assistant keeps an unavailable entity's name, unit and class, and drops its readings.
    const kept = dead ? Object.fromEntries(Object.entries(attributes).filter(([key]) => ["friendly_name", "unit_of_measurement", "device_class"].includes(key))) : attributes;
    rows.push({ id: ID[role], state: dead ? "unavailable" : state === null ? "unknown" : String(state), attributes: kept, ago });
  };
  const temp = (name: string): Record<string, unknown> => ({ friendly_name: name, unit_of_measurement: spec.unit, device_class: "temperature" });

  put("climate", spec.power ? "heat" : "off", {
    friendly_name: "Heated bed", hvac_modes: ["off", "heat"], min_temp: whole(27), max_temp: whole(55), temperature: whole(spec.target),
    current_temperature: spec.power && spec.measured !== null ? whole(spec.measured) : null,
    hvac_action: !spec.power ? "off" : spec.heating ? "heating" : "idle",
  });
  put("temperature", spec.power && spec.measured !== null ? fine(spec.measured) : null, temp("Temperature"));
  put("fast", spec.fast ? "on" : "off", spec.returnsTo === null || spec.old ? {} : { returns_to: spec.returnsTo });
  put("sleep", spec.sleep ? "on" : "off");
  put("timer", spec.hours, { unit_of_measurement: "h" });
  put("remaining", spec.power ? spec.remaining : null, { unit_of_measurement: "min" });
  put("schedule", spec.schedule ? "on" : "off");
  put("start", `${spec.start}:00`);
  put("duration", spec.duration, { unit_of_measurement: "h" });
  put("repeat", spec.repeat, { options: ["once", "daily"] });
  (["stage1", "stage2", "stage3", "stage4"] as const).forEach((role, i) => put(role, whole(spec.stages[i]!), temp(`Sleep step ${i + 1}`)));
  put("unit", spec.display, { options: ["celsius", "fahrenheit"] });
  put("connection", spec.link);
  put("powerCut", spec.cut ? new Date(spec.cut.at).toISOString() : null, spec.cut ? { power_back: new Date(spec.cut.back).toISOString(), settings_restored: spec.cut.restored } : {});
  put("connected", gone ? "off" : "on");
  put("controls", spec.link === "online" || spec.link === "reconnecting" ? "on" : "off");
  put("refresh", "unknown");
  return rows;
}

/** What one service call does to the bed. */
export function apply(spec: Bed, domain: string, service: string, data: Record<string, unknown>): void {
  const id = String(data.entity_id);
  const role = (Object.keys(ID) as Role[]).find((key) => ID[key] === id);
  const fromUnit = (value: number): number => Math.round(spec.unit === "°F" ? ((value - 32) * 5) / 9 : value);
  const start = (): void => {
    if (spec.power) return;
    spec.power = true;
    spec.remaining = spec.hours * 60;
    spec.measured = null;
    spec.heating = true;
  };
  if (domain === "climate" && service === "set_hvac_mode") {
    if (data.hvac_mode === "heat") start();
    else Object.assign(spec, { power: false, fast: false, returnsTo: null, sleep: false, measured: null, heating: false, remaining: null });
  } else if (domain === "climate") {
    spec.target = fromUnit(Number(data.temperature));
    spec.heating = spec.power && (spec.measured === null || spec.measured < spec.target);
  } else if (domain === "switch" && role) {
    const on = service === "turn_on";
    if (role === "schedule") spec.schedule = on;
    if (role === "fast" || role === "sleep") {
      if (on) {
        start();
        spec.fast = role === "fast";
        spec.sleep = role === "sleep";
        if (spec.sleep) Object.assign(spec, { hours: 8, remaining: 480, target: spec.stages[0] });
        else Object.assign(spec, { returnsTo: spec.target, target: MAX_C, heating: true });
      } else {
        if (role === "fast" && spec.returnsTo !== null) Object.assign(spec, { target: spec.returnsTo, returnsTo: null });
        spec[role] = false;
      }
    }
  } else if (domain === "number") {
    const value = Number(data.value);
    if (role === "timer") {
      spec.hours = value;
      if (spec.power) spec.remaining = value * 60;
    } else if (role === "duration") spec.duration = value;
    else if (role) spec.stages[Number(role.slice(-1)) - 1] = fromUnit(value);
  } else if (domain === "time") spec.start = String(data.time).slice(0, 5);
  else if (domain === "select") {
    if (role === "repeat") spec.repeat = data.option as Bed["repeat"];
    else spec.display = data.option as Bed["display"];
  }
}

const HOUR = 3_600_000;

/** Recorder rows for the last day: a night run, a power cut around noon and, when the bed is on, the run now. */
export function dayRows(spec: Bed, now: number): Record<string, { s: string; lu: number }[]> {
  const rows: Record<string, { s: string; lu: number }[]> = { [ID.climate]: [], [ID.temperature]: [], [ID.connection]: [] };
  const at = (hoursAgo: number): number => (now - hoursAgo * HOUR) / 1000;
  const push = (role: Role, hoursAgo: number, s: string): void => { rows[ID[role]]!.push({ s, lu: at(hoursAgo) }); };
  const show = (c: number): string => String(Math.round(spec.unit === "°F" ? (c * 9) / 5 + 32 : c));
  push("climate", 24.2, "off");
  push("temperature", 24.2, "unknown");
  push("connection", 24.2, "online");
  push("climate", 19, "heat");
  [[18.98, 26], [18.95, 31], [18.9, 36], [18.85, 38], [15, 37], [13, 38]].forEach(([h, c]) => push("temperature", h!, show(c!)));
  push("climate", 11, "off");
  push("temperature", 11, "unknown");
  push("connection", 7, "no_power");
  push("climate", 7, "unavailable");
  push("connection", 5.5, "online");
  push("climate", 5.5, "off");
  if (spec.power) {
    push("climate", 0.6, "heat");
    [[0.58, 24], [0.55, 30], [0.5, 34], [0.4, spec.measured ?? 36]].forEach(([h, c]) => push("temperature", h!, show(c!)));
  }
  return rows;
}
