// The slice of Home Assistant this card uses, temperatures, and the way times are written. No DOM.

export interface HassState {
  state: string;
  attributes: Record<string, unknown>;
  last_changed: string;
}

export interface HassEntry {
  entity_id: string;
  device_id?: string | null;
  platform?: string;
  translation_key?: string | null;
}

export interface Hass {
  states: Record<string, HassState | undefined>;
  entities: Record<string, HassEntry | undefined>;
  locale?: { language?: string; time_format?: string };
  language?: string;
  config?: { unit_system?: { temperature?: string } };
  themes?: unknown;
  user?: { is_admin?: boolean };
  /** The pages Home Assistant has, by their address. */
  panels?: Record<string, unknown>;
  callService(domain: string, service: string, data?: object, target?: object): Promise<unknown>;
  callWS<T>(message: { type: string; [key: string]: unknown }): Promise<T>;
}

export type Unit = "°C" | "°F";

/** Home Assistant's temperature unit. Test hass objects have no `config`; a minimum above 60 can only be Fahrenheit. */
export function tempUnit(hass: Hass, climate?: HassState): Unit {
  const configured = hass.config?.unit_system?.temperature;
  if (configured === "°F" || configured === "°C") return configured;
  return Number(climate?.attributes.min_temp) >= 60 ? "°F" : "°C";
}

export const toC = (value: number, unit: string): number => (unit === "°F" ? ((value - 32) * 5) / 9 : value);
export const fromC = (celsius: number, unit: Unit): number => Math.round(unit === "°F" ? (celsius * 9) / 5 + 32 : celsius);
export const tempText = (celsius: number, unit: Unit): string => `${fromC(celsius, unit)}${unit}`;

function hour12(hass: Hass): boolean | undefined {
  const format = hass.locale?.time_format;
  return format === "12" ? true : format === "24" ? false : undefined;
}

const formats = new Map<string, Intl.DateTimeFormat>();
function formatter(language: string, hours12: boolean | undefined, minutes: boolean): Intl.DateTimeFormat {
  const key = `${language} ${hours12} ${minutes}`;
  let format = formats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(language, { hour: "numeric", ...(minutes ? { minute: "2-digit" } : {}), ...(hours12 === undefined ? {} : { hour12: hours12 }) });
    formats.set(key, format);
  }
  return format;
}

/** "8:02 AM", "12 AM" on the full hour; 24 hour clocks keep the minutes ("00:00"). */
export function clockText(hass: Hass, at: number): string {
  const language = hass.locale?.language ?? hass.language ?? "en";
  const hours12 = hour12(hass);
  const usesTwelve = formatter(language, hours12, false).resolvedOptions().hour12 === true;
  const minutes = !usesTwelve || new Date(at).getMinutes() !== 0;
  return formatter(language, hours12, minutes).format(at).replace(/[\u00a0\u202f]/g, " ");
}

/** "45 min", "1 h 20 min", "8 h". */
export function durationText(ms: number): string {
  const minutes = Math.round(ms / 60_000);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60), rest = minutes % 60;
  if (hours >= 3 || rest < 5) return `${Math.round(minutes / 60)} h`;
  return `${hours} h ${rest} min`;
}
