// "Too cold": the Home Assistant automation that warms the bed when it gets too cold, and the three number helpers
// it reads. The card only shows and changes them. No DOM.
import type { Hass, HassState } from "./hass.ts";

/** The card's `too_cold` block. Everything is optional; without `automation` the card shows nothing of it. */
export interface TooColdConfig {
  automation?: string;
  /** `input_number`: below this it is too cold, in the helper's own unit. */
  below?: string;
  /** `input_number`: warm the bed to this. */
  temperature?: string;
  /** `input_number`: for this many hours. */
  hours?: string;
}

export const COLD_NUMBERS = ["below", "temperature", "hours"] as const;
export type ColdNumber = (typeof COLD_NUMBERS)[number];

/** One `input_number`, in its own unit. */
export interface Helper {
  value: number;
  unit: string;
  min: number;
  max: number;
  step: number;
}

export interface Cold {
  /** The automation's switch; null while it is missing or unavailable. */
  on: boolean | null;
  /** When it last really warmed the bed. */
  lastAt: number | null;
  /** What Home Assistant's automation editor knows it by. */
  id: string | null;
  below: Helper | null;
  temperature: Helper | null;
  hours: Helper | null;
  /** Configured entities that are not there, or have no value. */
  lost: { entity: string; part: "automation" | ColdNumber; unavailable: boolean }[];
}

export function coldIds(config: TooColdConfig | undefined): string[] {
  if (!config?.automation) return [];
  return [config.automation, ...COLD_NUMBERS.map((part) => config[part]).filter((id): id is string => Boolean(id))];
}

export function readCold(hass: Hass, config: TooColdConfig | undefined): Cold | null {
  if (!config?.automation) return null;
  const cold: Cold = { on: null, lastAt: null, id: null, below: null, temperature: null, hours: null, lost: [] };
  const lose = (entity: string, part: "automation" | ColdNumber, state: HassState | undefined): void => {
    cold.lost.push({ entity, part, unavailable: state !== undefined });
  };

  const automation = hass.states[config.automation];
  if (automation?.state === "on" || automation?.state === "off") {
    cold.on = automation.state === "on";
    const { last_triggered: last, id } = automation.attributes;
    const at = typeof last === "string" ? Date.parse(last) : Number.NaN;
    cold.lastAt = Number.isNaN(at) ? null : at;
    cold.id = typeof id === "string" || typeof id === "number" ? String(id) : null;
  } else lose(config.automation, "automation", automation);

  for (const part of COLD_NUMBERS) {
    const entity = config[part];
    if (!entity) continue;
    const state = hass.states[entity];
    // Number("") is 0, so an empty state has to be caught by name.
    const value = state && state.state !== "" ? Number(state.state) : Number.NaN;
    if (!state || !Number.isFinite(value)) {
      lose(entity, part, state);
      continue;
    }
    const { min, max, step, unit_of_measurement: unit } = state.attributes;
    cold[part] = { value, unit: typeof unit === "string" ? unit : "", min: Number(min ?? 0), max: Number(max ?? 100), step: Number(step) > 0 ? Number(step) : 1 };
  }
  return cold;
}

/** Turning the bed on and noting that it did are two steps of the same run, this far apart at most. */
const SAME_RUN_MS = 90_000;

/** True when the run the bed is in now was started by the automation. */
export function warmedByCold(cold: Cold, climate: HassState | undefined): boolean {
  return cold.lastAt !== null && climate?.state === "heat" && Math.abs(cold.lastAt - Date.parse(climate.last_changed)) <= SAME_RUN_MS;
}
