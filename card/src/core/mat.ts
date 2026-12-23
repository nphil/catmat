// One reading of the bed's real state: what is on, what may be pressed, and when things happen. No DOM.
import { tempUnit, toC, type Hass, type HassState, type Unit } from "./hass.ts";
import type { Role, Roles } from "./roles.ts";

export const MIN_C = 27;
export const MAX_C = 55;
export const STAGE_MAX_C = 54;
export const HOURS_MIN = 1;
export const HOURS_MAX = 23;
/** The mat warms about 8 °C a minute. */
const WARM_C_PER_MIN = 8;

export type Link = "online" | "enabling" | "no_controls" | "reconnecting" | "no_wifi" | "no_power" | "offline";
const LINKS: readonly string[] = ["online", "enabling", "no_controls", "reconnecting", "no_wifi", "no_power", "offline"];

export interface Schedule {
  on: boolean;
  /** "HH:MM" */
  start: string | null;
  hours: number | null;
  repeat: "once" | "daily" | null;
}

export interface PowerCut {
  at: number;
  back: number | null;
  restored: boolean | null;
}

export interface Mat {
  unit: Unit;
  link: Link;
  /** The bed answers, so its values are real and buttons are shown. */
  reachable: boolean;
  /** A button press can reach the heater. */
  usable: boolean;
  power: boolean;
  heating: boolean;
  targetC: number | null;
  /** The bed's temperature: live while on, from a short look while off. Null without a recent reading. */
  measuredC: number | null;
  /** When that reading was taken, when the integration says. */
  measuredAt: number | null;
  /** How often it looks while off; null when the integration cannot. */
  quickLook: string | null;
  /** The target after Fast heat, when the integration says (`returns_to` on its switch). */
  returnsToC: number | null;
  /** Null when the integration has no such switch. */
  fast: boolean | null;
  sleep: boolean | null;
  hours: number | null;
  endsAt: number | null;
  schedule: Schedule;
  stages: (number | null)[];
  displayUnit: Unit | null;
  powerCut: PowerCut | null;
}

/** Undefined for a missing entity and for one that has no value. */
function read(hass: Hass, roles: Roles, role: Role): HassState | undefined {
  const id = roles[role];
  const state = id ? hass.states[id] : undefined;
  return state && state.state !== "unavailable" && state.state !== "unknown" ? state : undefined;
}

const num = (value: unknown): number | null => {
  if (value === null || value === "" || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

const onOff = (state: HassState | undefined): boolean | null => (state ? state.state === "on" : null);

function linkOf(hass: Hass, roles: Roles, climate: HassState | undefined): Link {
  const word = read(hass, roles, "connection")?.state;
  if (word && LINKS.includes(word) && (climate || word === "no_power" || word === "no_wifi" || word === "offline" || word === "reconnecting")) return word as Link;
  if (!climate || read(hass, roles, "connected")?.state === "off") return "offline";
  return read(hass, roles, "controls")?.state === "off" ? "no_controls" : "online";
}

export function readMat(hass: Hass, roles: Roles): Mat {
  const climate = read(hass, roles, "climate");
  const unit = tempUnit(hass, climate);
  const link = linkOf(hass, roles, climate);
  const reachable = link !== "no_wifi" && link !== "no_power" && link !== "offline";
  const attr = climate?.attributes ?? {};
  const power = climate?.state === "heat";
  const target = num(attr.temperature);

  const reading = (state: HassState | undefined): number | null => {
    const value = num(state?.state);
    return value === null ? null : toC(value, String(state?.attributes.unit_of_measurement ?? unit));
  };
  let measuredC: number | null = null;
  let measuredAt = NaN;
  if (roles.temperature) {
    const sensor = read(hass, roles, "temperature");
    measuredC = reading(sensor);
    if (typeof sensor?.attributes.measured_at === "string") measuredAt = Date.parse(sensor.attributes.measured_at);
  } else {
    const current = num(attr.current_temperature);
    measuredC = current === null ? null : toC(current, unit);
  }

  const remaining = read(hass, roles, "remaining");
  const minutes = num(remaining?.state);
  const perUnit = remaining?.attributes.unit_of_measurement === "h" ? 60 : remaining?.attributes.unit_of_measurement === "s" ? 1 / 60 : 1;
  // The bed counts whole minutes down and shows 0 for its last one, so the run ends one minute after the count.
  const endsAt = power && remaining && minutes !== null ? Date.parse(remaining.last_changed) + (minutes * perUnit + 1) * 60_000 : null;

  const scheduleStart = read(hass, roles, "start")?.state;
  const repeat = read(hass, roles, "repeat")?.state;
  const cut = read(hass, roles, "powerCut");
  const cutAt = cut ? Date.parse(cut.state) : NaN;
  const back = typeof cut?.attributes.power_back === "string" ? Date.parse(cut.attributes.power_back) : NaN;
  const restored = cut?.attributes.settings_restored;
  const display = read(hass, roles, "unit")?.state;

  return {
    unit,
    link,
    reachable,
    // Right after a Home Assistant restart the climate has no value yet: a press would go nowhere.
    usable: reachable && link !== "no_controls" && climate !== undefined,
    power,
    heating: power && attr.hvac_action === "heating",
    targetC: target === null ? null : Math.round(toC(target, unit)),
    measuredC,
    measuredAt: Number.isFinite(measuredAt) ? measuredAt : null,
    quickLook: read(hass, roles, "quickLook")?.state ?? null,
    returnsToC: num(read(hass, roles, "fast")?.attributes.returns_to),
    fast: onOff(read(hass, roles, "fast")),
    sleep: onOff(read(hass, roles, "sleep")),
    hours: num(read(hass, roles, "timer")?.state),
    endsAt,
    schedule: {
      on: read(hass, roles, "schedule")?.state === "on",
      start: scheduleStart ? scheduleStart.slice(0, 5) : null,
      hours: num(read(hass, roles, "duration")?.state),
      repeat: repeat === "once" || repeat === "daily" ? repeat : null,
    },
    stages: (["stage1", "stage2", "stage3", "stage4"] as const).map((role) => {
      const value = reading(read(hass, roles, role));
      return value === null ? null : Math.round(value);
    }),
    displayUnit: display === "celsius" ? "°C" : display === "fahrenheit" ? "°F" : null,
    powerCut: Number.isFinite(cutAt) ? { at: cutAt, back: Number.isFinite(back) ? back : null, restored: typeof restored === "boolean" ? restored : null } : null,
  };
}

/** Reports arrive every few seconds and each one moves the estimate a little: keep the end already shown unless
 * the new one is more than a minute away from it. */
export const steadyEnd = (previous: number | null, next: number | null): number | null =>
  previous !== null && next !== null && Math.abs(next - previous) <= 60_000 ? previous : next;

/** The time today (or `days` from today) that the clock reads `hhmm`. */
function clockOn(now: number, hhmm: string, days: number): number {
  const [hour = 0, minute = 0] = hhmm.split(":").map(Number);
  const date = new Date(now);
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date.getTime();
}

export function nextStart(schedule: Schedule, now: number): number | null {
  if (!schedule.on || !schedule.start) return null;
  const today = clockOn(now, schedule.start, 0);
  return today > now ? today : clockOn(now, schedule.start, 1);
}

/** The scheduled start whose window `now` is inside, or null. */
export function scheduledNow(schedule: Schedule, now: number): number | null {
  if (!schedule.on || !schedule.start || schedule.hours === null) return null;
  const today = clockOn(now, schedule.start, 0);
  const start = today <= now ? today : clockOn(now, schedule.start, -1);
  return now < start + schedule.hours * 3_600_000 ? start : null;
}

/** When the schedule that is on now was missed because the power was out at its start. */
export function missedStart(mat: Mat, now: number): number | null {
  const start = scheduledNow(mat.schedule, now);
  const cut = mat.powerCut;
  if (start === null || mat.power || !cut) return null;
  return cut.at <= start && (cut.back === null || cut.back >= start) ? start : null;
}

/** "today", "tonight" or "tomorrow" for a start within the next day. */
export function dayWord(start: number, now: number): "today" | "tonight" | "tomorrow" {
  const at = new Date(start), current = new Date(now);
  if (at.toDateString() === current.toDateString()) return at.getHours() >= 18 ? "tonight" : "today";
  return at.getHours() < 5 && current.getHours() >= 5 ? "tonight" : "tomorrow";
}

/** Really on its way up. The thermostat saws about a degree around the target; that is holding, not warming. */
export const warming = (mat: Mat): boolean =>
  mat.heating && (mat.measuredC === null || mat.targetC === null || mat.targetC - mat.measuredC > 1.5);

/** Whole minutes until the target is reached, or 0 for less than a minute. */
export function minutesToTarget(measuredC: number, targetC: number): number {
  const minutes = (targetC - measuredC) / WARM_C_PER_MIN;
  return minutes < 1 ? 0 : Math.ceil(minutes);
}
