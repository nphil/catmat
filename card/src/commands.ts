/** Everything the card can change on the mat, as one table: which view field, which entity, which Home Assistant service. */
import { cForEntity, cToUnit, tempUnit, type Roles, type View } from "./model.ts";
import type { Optimistic } from "./optimistic.ts";
import type { HomeAssistant } from "./types.ts";

export type Field =
  | "power" | "targetC" | "fast" | "sleep" | "timerH" | "schedule" | "scheduleStart" | "scheduleDuration" | "scheduleRepeat"
  | "stage0" | "stage1" | "stage2" | "stage3" | "displayUnit";

export type Value = string | number | boolean;
export type Store = Optimistic<Field, Value>;

const STAGES = ["sleep_stage_1", "sleep_stage_2", "sleep_stage_3", "sleep_stage_4"] as const;

/** Puts what is waiting for the mat on top of what Home Assistant reports. An offline mat shows nothing local: it cannot have received it. */
export function withLocal(view: View, store: Store): View {
  if (!view.online) return view;
  const pick = <T extends Value>(field: Field, actual: T | null): T | null => store.resolve(field, actual) as T | null;
  const power = pick("power", view.power);
  const targetC = pick("targetC", view.targetC);
  const heating =
    power !== view.power || targetC !== view.targetC
      ? power && targetC !== null && view.measuredC !== null
        ? view.measuredC < targetC
        : power ? null : false
      : view.heating;
  return {
    ...view,
    power,
    heating,
    targetC,
    fast: pick("fast", view.fast),
    sleep: pick("sleep", view.sleep),
    timerH: pick("timerH", view.timerH),
    schedule: pick("schedule", view.schedule),
    scheduleStart: pick("scheduleStart", view.scheduleStart),
    scheduleDuration: pick("scheduleDuration", view.scheduleDuration),
    scheduleRepeat: pick("scheduleRepeat", view.scheduleRepeat),
    stages: view.stages.map((stage, i) => pick(`stage${i}` as Field, stage)),
    displayUnit: pick("displayUnit", view.displayUnit),
  };
}

function entity(roles: Roles, role: keyof Roles["entities"]): string {
  const id = roles.entities[role];
  if (!id) throw new Error(`The mat has no ${role} entity.`);
  return id;
}

/** Sends one change. Resolves when Home Assistant accepted the call (the mat's echo comes later). */
export function sendCommand(hass: HomeAssistant, roles: Roles, field: Field, value: Value): Promise<unknown> {
  const toggle = (id: string) => hass.callService("switch", value ? "turn_on" : "turn_off", { entity_id: id });
  switch (field) {
    case "power": return hass.callService("climate", "set_hvac_mode", { entity_id: roles.climate, hvac_mode: value ? "heat" : "off" });
    case "targetC": return hass.callService("climate", "set_temperature", { entity_id: roles.climate, temperature: cToUnit(Number(value), tempUnit(hass)) });
    case "fast": return toggle(entity(roles, "fast_heat"));
    case "sleep": return toggle(entity(roles, "sleep_mode"));
    case "schedule": return toggle(entity(roles, "schedule"));
    case "timerH": return hass.callService("number", "set_value", { entity_id: entity(roles, "timer"), value });
    case "scheduleDuration": return hass.callService("number", "set_value", { entity_id: entity(roles, "schedule_duration"), value });
    case "scheduleStart": return hass.callService("time", "set_value", { entity_id: entity(roles, "schedule_start"), time: `${value}:00` });
    case "scheduleRepeat": return hass.callService("select", "select_option", { entity_id: entity(roles, "schedule_repeat"), option: value });
    case "displayUnit": return hass.callService("select", "select_option", { entity_id: entity(roles, "display_unit"), option: value });
    case "stage0": case "stage1": case "stage2": case "stage3": {
      const id = entity(roles, STAGES[Number(field.slice(5))]!);
      const unit = hass.states[id]?.attributes.unit_of_measurement;
      return hass.callService("number", "set_value", { entity_id: id, value: cForEntity(Number(value), unit) });
    }
  }
}

export function refreshMat(hass: HomeAssistant, roles: Roles): Promise<unknown> {
  return hass.callService("button", "press", { entity_id: entity(roles, "refresh") });
}
