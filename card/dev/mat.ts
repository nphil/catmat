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
  controls: "binary_sensor.heated_bed_controls_ready", refresh: "button.heated_bed_refresh", quickLook: "select.heated_bed_quick_look",
};

/** Entities an older integration does not have yet. */
const NEW_ROLES: Role[] = ["temperature", "connection", "powerCut", "quickLook"];

export interface Bed {
  power: boolean;
  target: number;
  measured: number | null;
  /** The pad's temperature while off, in °C, and the seconds since the bed last looked (null: not yet). */
  room: number;
  lookAgo: number | null;
  quickLook: string;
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
  /** The "too cold" automation and its helpers; null: the card is not given them. */
  cold: ColdBed | null;
}

export interface ColdBed {
  on: boolean;
  below: number;
  to: number;
  hours: number;
  /** Seconds since it last warmed the bed; null: never. */
  lastAgo: number | null;
  /** The automation is not there. */
  lost?: boolean;
}

export const coldBed = (patch: Partial<ColdBed> = {}): ColdBed => ({ on: true, below: 66, to: 100, hours: 2, lastAgo: null, ...patch });

export const COLD = {
  automation: "automation.warm_the_bed_when_cold",
  below: "input_number.bed_too_cold_below",
  temperature: "input_number.bed_too_cold_warm_to",
  hours: "input_number.bed_too_cold_hours",
} as const;

export const bed = (patch: Partial<Bed> = {}): Bed => ({
  power: false, target: 38, measured: null, room: 21.1, lookAgo: 240, quickLook: "10_min", heating: false, fast: false, returnsTo: null, sleep: false, hours: 7, remaining: null,
  schedule: true, start: "00:00", duration: 8, repeat: "daily", stages: [40, 37, 34, 31], display: "fahrenheit",
  link: "online", cut: null, unit: "°F", old: false, cold: null, ...patch,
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

export function states(spec: Bed, now = Date.now()): Row[] {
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

  // While on the reading is live; while off it is the last short look, if there is a recent one.
  const measured = spec.power ? spec.measured : spec.lookAgo === null ? null : spec.room;
  const measuredAt = new Date(now - (spec.power ? 0 : (spec.lookAgo ?? 0)) * 1000).toISOString();
  put("climate", spec.power ? "heat" : "off", {
    friendly_name: "Heated bed", hvac_modes: ["off", "heat"], min_temp: whole(27), max_temp: whole(55), temperature: whole(spec.target),
    current_temperature: measured === null ? null : whole(measured),
    hvac_action: !spec.power ? "off" : spec.heating ? "heating" : "idle",
  });
  put("temperature", measured === null ? null : fine(measured), measured === null ? temp("Temperature") : { ...temp("Temperature"), measured_at: measuredAt });
  put("quickLook", spec.quickLook, { options: ["never", "5_min", "10_min", "30_min", "60_min"] });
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
  const { cold } = spec;
  if (cold) {
    if (!cold.lost) {
      rows.push({ id: COLD.automation, state: cold.on ? "on" : "off", ago: 0, attributes: { friendly_name: "Warm the bed when cold", id: "1700000000000", last_triggered: cold.lastAgo === null ? null : new Date(now - cold.lastAgo * 1000).toISOString() } });
    }
    const helper = (id: string, value: number, min: number, max: number, unit: string): void => {
      rows.push({ id, state: value.toFixed(1), ago: 0, attributes: { unit_of_measurement: unit, min, max, step: 1, mode: "box" } });
    };
    helper(COLD.below, cold.below, 50, 80, spec.unit);
    helper(COLD.temperature, cold.to, 81, 131, spec.unit);
    helper(COLD.hours, cold.hours, 1, 12, "h");
  }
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
  if (domain === "automation") {
    if (spec.cold) spec.cold.on = service === "turn_on";
  } else if (domain === "input_number") {
    const value = Number(data.value);
    if (spec.cold) spec.cold[id === COLD.below ? "below" : id === COLD.temperature ? "to" : "hours"] = value;
  } else if (domain === "button") {
    spec.lookAgo = 0;
  } else if (domain === "climate" && service === "set_hvac_mode") {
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
    if (role === "quickLook") spec.quickLook = String(data.option);
    else if (role === "repeat") spec.repeat = data.option as Bed["repeat"];
    else spec.display = data.option as Bed["display"];
  }
}

const HOUR = 3_600_000;

/** Recorder rows for the last day. Every night the schedule runs from midnight to 8 AM at 100 °F, the pad cools for
 * 40 minutes and lies at room temperature; a power cut from 5 to 7 PM and two one-minute gaps in contact. When the
 * bed is on now, or cannot be reached now, the rows end that way. */
export function dayRows(spec: Bed, now: number): Record<string, { s: string; lu: number }[]> {
  type Event = { at: number; role: Role; s: string };
  const events: Event[] = [];
  const show = (c: number): string => String(Math.round(spec.unit === "°F" ? (c * 9) / 5 + 32 : c));
  const F = (f: number): string => show(((f - 32) * 5) / 9);
  const climate = (at: number, s: string): void => { events.push({ at, role: "climate", s }); };
  const reading = (at: number, s: string): void => { events.push({ at, role: "temperature", s }); };
  const link = (at: number, s: string): void => { events.push({ at, role: "connection", s }); };

  const start = now - 25 * HOUR;
  climate(start, "off");
  reading(start, F(70));
  link(start, "online");
  for (const back of [2, 1, 0]) {
    const midnight = new Date(now);
    midnight.setDate(midnight.getDate() - back);
    midnight.setHours(0, 0, 0, 0);
    const at = (hour: number, minute = 0): number => midnight.getTime() + (hour * 60 + minute) * 60_000;
    climate(at(0), "heat");
    [79, 90, 100].forEach((f, i) => reading(at(0, 1 + i), F(f)));
    for (let m = 30; m < 480; m += 20) reading(at(0, m), F([99, 100, 101, 100][(m / 10) % 4]!));
    climate(at(8), "off");
    for (let m = 5; m <= 40; m += 5) reading(at(8, m), F(Math.round(70 + 30 * Math.exp(-m / 13))));
    for (let h = 10; h < 24; h += 2) reading(at(h, 10), F([70, 71, 70, 69][(h / 2) % 4]!));
    for (const [hour, minute] of [[10, 30], [21, 0]] as const) {
      link(at(hour, minute), "offline");
      climate(at(hour, minute), "unavailable");
      link(at(hour, minute + 1), "online");
      climate(at(hour, minute + 1), "off");
    }
    link(at(17), "no_power");
    climate(at(17), "unavailable");
    reading(at(17), "unavailable");
    link(at(19), "online");
    climate(at(19), "off");
    reading(at(19, 1), F(70));
  }

  const gone = spec.link === "no_wifi" || spec.link === "no_power" || spec.link === "offline";
  const since = spec.power ? now - 0.6 * HOUR : gone ? now - 2 * HOUR : now;
  const past = events.filter((event) => event.at < since).sort((a, b) => a.at - b.at);
  events.length = 0;
  if (spec.power) {
    climate(since, "heat");
    const c = spec.measured ?? 36;
    reading(since + 60_000, show(Math.min(c, 26)));
    reading(since + 120_000, show(Math.min(c, 32)));
    reading(since + 200_000, show(c));
  } else if (gone) {
    link(since, spec.link);
    climate(since, "unavailable");
    reading(since, "unavailable");
  }

  const rows: Record<string, { s: string; lu: number }[]> = { [ID.climate]: [], [ID.temperature]: [], [ID.connection]: [] };
  for (const { at, role, s } of [...past, ...events]) rows[ID[role]]!.push({ s, lu: at / 1000 });
  if (spec.old) rows[ID.temperature] = [];
  return rows;
}
