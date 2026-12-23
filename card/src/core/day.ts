// The last 24 hours as a row of stretches (warm, off, no power...), from recorder rows and then live states. No DOM.
import { toC, type Hass } from "./hass.ts";
import type { Roles } from "./roles.ts";

export const DAY_MS = 86_400_000;

export interface Point {
  at: number;
  value: string;
}

export interface Series {
  climate: Point[];
  temperature: Point[];
  connection: Point[];
}

export type Kind = "warm" | "off" | "no_power" | "no_wifi" | "offline";

export interface Stretch {
  from: number;
  to: number;
  kind: Kind;
  /** Only for warm stretches, and only when a reading exists (older history has none). */
  tempC: number | null;
}

const SERIES = [["climate", "climate"], ["temperature", "temperature"], ["connection", "connection"]] as const;

type Row = { s: string; lu?: number; lc?: number };

/** One call for the three entities: states only. */
export async function loadDay(hass: Hass, roles: Roles, now: number): Promise<Series> {
  const ids = SERIES.map(([, role]) => roles[role]).filter((id): id is string => !!id);
  const rows = await hass.callWS<Record<string, Row[]>>({
    type: "history/history_during_period",
    start_time: new Date(now - DAY_MS).toISOString(),
    end_time: new Date(now).toISOString(),
    entity_ids: ids,
    minimal_response: true,
    no_attributes: true,
    significant_changes_only: false,
  });
  const points = (id: string | undefined): Point[] =>
    (id ? rows[id] ?? [] : []).map((row) => ({ at: (row.lc ?? row.lu ?? 0) * 1000, value: row.s }));
  return { climate: points(roles.climate), temperature: points(roles.temperature), connection: points(roles.connection) };
}

/** Appends what the live states say now; keeps one point older than the window. True when something changed. */
export function follow(series: Series, hass: Hass, roles: Roles, now: number): boolean {
  let changed = false;
  for (const [key, role] of SERIES) {
    const id = roles[role];
    const state = id ? hass.states[id] : undefined;
    if (!state) continue;
    const list = series[key];
    const last = list[list.length - 1];
    if (last?.value === state.state) continue;
    const at = Date.parse(state.last_changed);
    list.push({ at: Number.isFinite(at) ? Math.max(at, last?.at ?? 0) : now, value: state.state });
    while (list.length > 1 && list[1]!.at <= now - DAY_MS) list.shift();
    changed = true;
  }
  return changed;
}

function kindOf(climate: string | null, connection: string | null): Kind | null {
  if (connection === "no_power" || connection === "no_wifi" || connection === "offline") return connection;
  if (climate === "heat") return "warm";
  if (climate === "off") return "off";
  return climate === null ? null : "offline";
}

/** Stretches inside [from, to]; time with no record at all is left out. `unit` is the temperature sensor's. */
export function stretches(series: Series, from: number, to: number, unit: string): Stretch[] {
  const events = [
    ...series.climate.map((point) => ({ ...point, key: 0 })),
    ...series.temperature.map((point) => ({ ...point, key: 1 })),
    ...series.connection.map((point) => ({ ...point, key: 2 })),
  ].sort((a, b) => a.at - b.at);
  const now: (string | null)[] = [null, null, null];
  const out: Stretch[] = [];
  let since = from;
  const close = (until: number): void => {
    const end = Math.min(until, to);
    if (end <= since) return;
    const kind = kindOf(now[0] ?? null, now[2] ?? null);
    if (kind) {
      const value = kind === "warm" && now[1] !== null ? Number(now[1]) : NaN;
      const tempC = Number.isFinite(value) ? toC(value, unit) : null;
      const last = out[out.length - 1];
      if (last && last.to === since && last.kind === kind && last.tempC === tempC) last.to = end;
      else out.push({ from: since, to: end, kind, tempC });
    }
    since = end;
  };
  for (const event of events) {
    if (event.at > since) close(event.at);
    now[event.key] = event.value;
  }
  close(to);
  return out;
}

export function warmMs(list: readonly Stretch[]): number {
  return list.reduce((sum, s) => (s.kind === "warm" ? sum + s.to - s.from : sum), 0);
}

export function stretchAt(list: readonly Stretch[], at: number): Stretch | null {
  return list.find((s) => at >= s.from && at <= s.to) ?? null;
}
