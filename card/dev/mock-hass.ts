/** A stand-in `hass` for one mat, in Fahrenheit (a US Home Assistant), built from docs/contract.md. Service calls are recorded and answered like the
 * real integration would: the state changes after `echoMs` (the mat's own echo), or the call fails when `fail` is set. */
import type { HomeAssistant, HassState } from "../src/types.ts";

export type Scenario = "off" | "heat" | "fast" | "sleep" | "offline" | "cold" | "arming" | "cooling";

const D = "mat_device";
const ids = {
  climate: "climate.heated_bed",
  fast_heat: "switch.heated_bed_fast_heat",
  sleep_mode: "switch.heated_bed_sleep_mode",
  schedule: "switch.heated_bed_schedule",
  timer: "number.heated_bed_timer",
  schedule_duration: "number.heated_bed_schedule_duration",
  sleep_stage_1: "number.heated_bed_sleep_stage_1",
  sleep_stage_2: "number.heated_bed_sleep_stage_2",
  sleep_stage_3: "number.heated_bed_sleep_stage_3",
  sleep_stage_4: "number.heated_bed_sleep_stage_4",
  timer_remaining: "sensor.heated_bed_timer_remaining",
  schedule_start: "time.heated_bed_schedule_start",
  schedule_repeat: "select.heated_bed_schedule_repeat",
  display_unit: "select.heated_bed_display_unit",
  connected: "binary_sensor.heated_bed_connected",
  controls_ready: "binary_sensor.heated_bed_controls_ready",
  refresh: "button.heated_bed_refresh",
} as const;

const c2f = (c: number) => Math.round((c * 9) / 5 + 32);

export interface Mock {
  hass: HomeAssistant;
  calls: { domain: string; service: string; data: Record<string, unknown> }[];
  options: { echoMs: number; fail: boolean };
  /** Called with the new hass after a state change (the harness hands it to the card). */
  onChange: (hass: HomeAssistant) => void;
}

export function makeMock(scenario: Scenario, dark: boolean, unit: "°F" | "°C" = "°F"): Mock {
  const online = scenario !== "offline";
  const power = scenario === "heat" || scenario === "fast" || scenario === "sleep" || scenario === "cold" || scenario === "arming" || scenario === "cooling";
  const toUnit = (c: number) => (unit === "°F" ? c2f(c) : c);
  const mk = (entity_id: string, state: string, attributes: Record<string, unknown> = {}): HassState => ({ entity_id, state: online ? state : "unavailable", attributes });
  const states: Record<string, HassState> = {
    [ids.climate]: {
      entity_id: ids.climate,
      state: online ? (power ? "heat" : "off") : "unavailable",
      attributes: {
        friendly_name: "Heated bed", hvac_modes: ["off", "heat"], min_temp: toUnit(27), max_temp: toUnit(55), target_temp_step: 1,
        temperature: online ? toUnit(scenario === "sleep" ? 33 : scenario === "fast" ? 48 : scenario === "cooling" ? 35 : 40) : null,
        current_temperature: online ? toUnit(scenario === "cold" ? 21 : scenario === "heat" || scenario === "arming" ? 37 : scenario === "fast" ? 41 : scenario === "sleep" ? 32 : scenario === "cooling" ? 42 : 24) : null,
        hvac_action: power ? (scenario === "cold" || scenario === "fast" || scenario === "heat" || scenario === "arming" ? "heating" : "off") : "off",
      },
    },
    [ids.fast_heat]: mk(ids.fast_heat, scenario === "fast" ? "on" : "off"),
    [ids.sleep_mode]: mk(ids.sleep_mode, scenario === "sleep" ? "on" : "off"),
    [ids.schedule]: mk(ids.schedule, "on"),
    [ids.timer]: mk(ids.timer, "8", { min: 1, max: 23 }),
    [ids.schedule_duration]: mk(ids.schedule_duration, "6", { min: 1, max: 23 }),
    [ids.sleep_stage_1]: mk(ids.sleep_stage_1, String(toUnit(38)), { unit_of_measurement: unit }),
    [ids.sleep_stage_2]: mk(ids.sleep_stage_2, String(toUnit(36)), { unit_of_measurement: unit }),
    [ids.sleep_stage_3]: mk(ids.sleep_stage_3, String(toUnit(34)), { unit_of_measurement: unit }),
    [ids.sleep_stage_4]: mk(ids.sleep_stage_4, String(toUnit(32)), { unit_of_measurement: unit }),
    [ids.timer_remaining]: mk(ids.timer_remaining, power ? "479" : "unknown"),
    [ids.schedule_start]: mk(ids.schedule_start, "21:30:00"),
    [ids.schedule_repeat]: mk(ids.schedule_repeat, "daily"),
    [ids.display_unit]: mk(ids.display_unit, "fahrenheit"),
    [ids.connected]: { entity_id: ids.connected, state: online ? "on" : "off", attributes: {} },
    [ids.controls_ready]: mk(ids.controls_ready, scenario === "arming" ? "off" : "on"),
    [ids.refresh]: mk(ids.refresh, "unknown"),
  };
  const keys: Record<string, string> = { climate: "mat", ...Object.fromEntries(Object.keys(ids).filter((k) => k !== "climate").map((k) => [k, k])) };
  const entities = Object.fromEntries(Object.entries(ids).map(([role, entity_id]) => [entity_id, {
    entity_id, device_id: D, platform: "catmat", translation_key: keys[role],
  }]));
  const mock: Mock = {
    calls: [],
    options: { echoMs: 700, fail: false },
    onChange: () => {},
    hass: {
      states,
      entities,
      config: { unit_system: { temperature: unit } },
      themes: { darkMode: dark },
      language: "en",
      callService: async (domain, service, data = {}) => {
        mock.calls.push({ domain, service, data });
        if (mock.options.fail) throw new Error("mat unreachable");
        setTimeout(() => {
          const id = String(data.entity_id);
          const next = { ...mock.hass.states };
          const s = next[id];
          if (s) {
            const set = (state: string, attributes: Record<string, unknown> = {}) => (next[id] = { ...s, state, attributes: { ...s.attributes, ...attributes } });
            if (service === "turn_on") set("on");
            else if (service === "turn_off") set("off");
            else if (service === "set_hvac_mode") set(String(data.hvac_mode));
            else if (service === "set_temperature") set(s.state, { temperature: data.temperature });
            else if (service === "set_value") set(String(data.value ?? `${data.time}`));
            else if (service === "select_option") set(String(data.option));
          }
          mock.hass = { ...mock.hass, states: next };
          mock.onChange(mock.hass);
        }, mock.options.echoMs);
        return undefined;
      },
    },
  };
  return mock;
}
