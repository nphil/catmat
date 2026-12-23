// Which entity plays which part, found from the climate entity's device and each entry's translation key.
import type { Hass } from "./hass.ts";

export const ROLE_KEYS = {
  climate: "mat", fast: "fast_heat", sleep: "sleep_mode", timer: "timer", remaining: "timer_remaining", temperature: "temperature",
  schedule: "schedule", start: "schedule_start", duration: "schedule_duration", repeat: "schedule_repeat",
  stage1: "sleep_stage_1", stage2: "sleep_stage_2", stage3: "sleep_stage_3", stage4: "sleep_stage_4",
  unit: "display_unit", connection: "connection", powerCut: "last_power_cut", connected: "connected", controls: "controls_ready",
  refresh: "refresh", quickLook: "quick_look",
} as const;

export type Role = keyof typeof ROLE_KEYS;
export type Roles = Partial<Record<Role, string>>;

const BY_KEY = new Map<string, Role>((Object.entries(ROLE_KEYS) as [Role, string][]).map(([role, key]) => [key, role]));

/** An older integration has fewer entities; the card leaves those parts out. */
export function discover(hass: Hass, climate: string): Roles {
  const roles: Roles = { climate };
  const device = hass.entities[climate]?.device_id;
  if (!device) return roles;
  for (const entry of Object.values(hass.entities)) {
    if (!entry || entry.device_id !== device || (entry.platform !== undefined && entry.platform !== "catmat")) continue;
    const role = entry.translation_key ? BY_KEY.get(entry.translation_key) : undefined;
    if (role && role !== "climate") roles[role] = entry.entity_id;
  }
  return roles;
}
