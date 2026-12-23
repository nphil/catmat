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
  /** Null without a reading: older history, the first seconds of a run, or contact lost. */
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
      const value = (kind === "warm" || kind === "off") && now[1] !== null ? Number(now[1]) : NaN;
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

/** Contact lost for less than this is bridged; longer breaks the line. */
export const BRIDGE_MS = 20 * 60_000;
/** A run shows its first reading within seconds; longer without one is history from before the sensor. */
const FIRST_READING_MS = 2 * 60_000;
/** The curve is the average of each such slice, so it stays smooth and does not move every minute. */
const BUCKET_MS = 10 * 60_000;

export type Lost = "no_power" | "no_wifi" | "offline" | null;

export interface Span {
  from: number;
  to: number;
}

export interface Sample {
  at: number;
  c: number;
}

export interface Curve {
  /** One line each, left to right. */
  runs: Sample[][];
  /** Long holes in contact, with their main cause (null: nothing recorded). */
  breaks: (Span & { kind: Lost })[];
  /** Off with no reading: there is no temperature to draw. */
  quiet: Span[];
  /** When the bed was on. */
  warm: Span[];
}

type Piece = Span & { c: number };

function sample(pieces: readonly Piece[]): Sample[] {
  const out: Sample[] = [];
  let bucket = NaN, weight = 0, sumAt = 0, sumC = 0;
  const close = (): void => {
    if (weight > 0) out.push({ at: sumAt / weight, c: sumC / weight });
    weight = sumAt = sumC = 0;
  };
  for (const piece of pieces) {
    for (let from = piece.from; from < piece.to; ) {
      const k = Math.floor(from / BUCKET_MS);
      const to = Math.min(piece.to, (k + 1) * BUCKET_MS);
      if (k !== bucket) close();
      bucket = k;
      weight += to - from;
      sumAt += ((from + to) / 2) * (to - from);
      sumC += piece.c * (to - from);
      from = to;
    }
  }
  close();
  // The ends are the readings themselves: the right end is what the bed says now. An average close to an end gives way,
  // or one degree of difference would stand up as a spike.
  const first = pieces[0]!, last = pieces[pieces.length - 1]!;
  while (out.length && out[0]!.at - first.from < BUCKET_MS / 2) out.shift();
  while (out.length && last.to - out[out.length - 1]!.at < BUCKET_MS / 2) out.pop();
  out.unshift({ at: first.from, c: first.c });
  out.push({ at: last.to, c: last.c });
  return out;
}

/** The temperature curve of [from, to]. `targetC` stands in for heat that was recorded without readings. */
export function curve(list: readonly Stretch[], from: number, to: number, targetC: number | null): Curve {
  const out: Curve = { runs: [], breaks: [], quiet: [], warm: [] };
  let pieces: Piece[] = [];
  const cut = (): void => {
    if (pieces.length) out.runs.push(sample(pieces));
    pieces = [];
  };
  let lost: (Span & { kinds: Map<Lost, number> }) | null = null;
  const lose = (a: number, b: number, kind: Lost): void => {
    lost ??= { from: a, to: b, kinds: new Map() };
    lost.to = b;
    lost.kinds.set(kind, (lost.kinds.get(kind) ?? 0) + b - a);
  };
  const found = (): void => {
    if (lost && lost.to - lost.from >= BRIDGE_MS) {
      cut();
      const kind = [...lost.kinds].sort((a, b) => Number(b[0] !== null) - Number(a[0] !== null) || b[1] - a[1])[0]![0];
      out.breaks.push({ from: lost.from, to: lost.to, kind });
    }
    lost = null;
  };
  let end = from, was: Kind | null = null;
  for (const s of list) {
    if (s.from > end) lose(end, s.from, null);
    end = s.to;
    if (s.kind !== "warm" && s.kind !== "off") {
      lose(s.from, s.to, s.kind);
      continue;
    }
    found();
    if (s.kind === "warm") {
      const last = out.warm[out.warm.length - 1];
      if (last && was === "warm" && s.from - last.to < BRIDGE_MS) last.to = s.to;
      else out.warm.push({ from: s.from, to: s.to });
    }
    was = s.kind;
    const c = s.tempC ?? (s.kind === "warm" && s.to - s.from >= FIRST_READING_MS ? targetC : null);
    if (c !== null) pieces.push({ from: s.from, to: s.to, c });
    else if (s.kind === "off" && s.to - s.from >= BRIDGE_MS) {
      cut();
      out.quiet.push({ from: s.from, to: s.to });
    }
  }
  if (end < to) lose(end, to, null);
  found();
  cut();
  return out;
}

export interface Moment {
  /** Null: nothing recorded. */
  kind: Kind | null;
  tempC: number | null;
}

/** What the bed was at `at`; a short loss of contact reads as what came before it. */
export function momentAt(list: readonly Stretch[], drawn: Curve, at: number): Moment {
  const gap = drawn.breaks.find((b) => at >= b.from && at <= b.to);
  if (gap) return { kind: gap.kind, tempC: null };
  let seen: Stretch | null = null;
  for (const s of list) {
    if (s.from > at) break;
    if (s.kind === "warm" || s.kind === "off") seen = s;
  }
  if (!seen || at - seen.to >= BRIDGE_MS) return { kind: null, tempC: null };
  return { kind: seen.kind, tempC: seen.tempC };
}
