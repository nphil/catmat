// The card's reading of the bed and its words, against the pretend mat.
import assert from "node:assert/strict";
import { test } from "node:test";
import { COLD, ID, bed, coldBed, dayRows, registry, states, type Bed, type ColdBed } from "../dev/mat.ts";
import { readCold, warmedByCold, type Cold } from "../src/core/cold.ts";
import { DAY_MS, curve, follow, loadDay, momentAt, stretchAt, stretches, warmMs, type Series } from "../src/core/day.ts";
import type { Hass } from "../src/core/hass.ts";
import { nextStart, readMat, dayWord, steadyEnd } from "../src/core/mat.ts";
import { discover } from "../src/core/roles.ts";
import { coldLine, coldRow, measuredText, say, scheduleSummary, startsSoon } from "../src/core/words.ts";
import { spline, type XY } from "../src/core/spline.ts";

/** A Monday, 3 PM local time. */
const NOW = new Date(2026, 0, 5, 15, 0).getTime();

function hassFor(spec: Bed, now = NOW): Hass {
  return {
    entities: registry(spec),
    states: Object.fromEntries(states(spec, now).map((row) => [row.id, { state: row.state, attributes: row.attributes, last_changed: new Date(now - row.ago * 1000).toISOString() }])),
    locale: { language: "en", time_format: "12" },
    callService: async () => undefined,
    callWS: async <T>() => dayRows(spec, now) as T,
  };
}

function read(spec: Partial<Bed>, now = NOW, backC: number | null = null) {
  const hass = hassFor(bed(spec), now);
  const mat = readMat(hass, discover(hass, ID.climate));
  return { hass, mat, said: say(hass, mat, now, backC) };
}

const words = (spec: Partial<Bed>, now = NOW, backC: number | null = null): [string, string] => {
  const { said } = read(spec, now, backC);
  return [said.headline, said.line];
};

test("the line under the headline says what is coming, not the temperature on the dial", () => {
  assert.deepEqual(words({ power: true, heating: true, measured: 26, target: 38, remaining: 420 }), ["Warming up", "Ready in about 2 min"]);
  assert.deepEqual(words({ power: true, heating: true, measured: 36, target: 38, remaining: 420 }), ["Warming up", "Almost there"]);
  assert.deepEqual(words({ power: true, heating: true, measured: null, remaining: 420 }), ["Warming up", "Just switched on"]);
  assert.deepEqual(words({ power: true, measured: 37.6, remaining: 302 }), ["Warm", "Holding 100°F"]);
  // The thermostat's one degree saw-tooth is not cooling.
  assert.equal(words({ power: true, measured: 39, remaining: 300 })[0], "Warm");
  assert.deepEqual(words({ power: true, measured: 40, target: 35, remaining: 300 }), ["Cooling to 95°F", "Slowly cooling down"]);
});

test("the temperature is read while off too, with when it was taken", () => {
  const caption = (spec: Partial<Bed>): [number | null, string] => {
    const { hass, mat } = read(spec);
    return [mat.measuredC === null ? null : Math.round(mat.measuredC), measuredText(hass, mat, NOW)];
  };
  assert.deepEqual(caption({ lookAgo: 240 }), [21, "Now"]);
  assert.deepEqual(caption({ lookAgo: 15 * 60 }), [21, "Now"]);
  assert.deepEqual(caption({ lookAgo: 58 * 60 }), [21, "At 2:02 PM"]);
  assert.deepEqual(caption({ lookAgo: null }), [null, "Not measured yet"]);
  assert.deepEqual(caption({ power: true, measured: 38, remaining: 300 }), [38, "Now"]);
  assert.deepEqual(caption({ link: "no_power" }), [null, "Not measured yet"]);
  assert.equal(read({}).mat.quickLook, "10_min");
  assert.equal(read({ old: true }).mat.quickLook, null);
});

test("the run ends a minute after the bed's count, and reports do not move it", () => {
  // 7 h just set reads 6:59; the last minute reads 0:00.
  assert.equal(read({ power: true, remaining: 419 }).mat.endsAt, NOW + 420 * 60_000);
  assert.equal(read({ power: true, remaining: 0 }).mat.endsAt, NOW + 60_000);
  assert.equal(read({}).mat.endsAt, null);
  assert.equal(steadyEnd(null, NOW), NOW);
  assert.equal(steadyEnd(NOW, NOW + 60_000), NOW);
  assert.equal(steadyEnd(NOW, NOW - 6_000), NOW);
  assert.equal(steadyEnd(NOW, NOW + 3_600_000), NOW + 3_600_000);
  assert.equal(steadyEnd(NOW, null), null);
});

test("the integration's return temperature is read from the Fast heat switch", () => {
  assert.equal(read({ power: true, fast: true, target: 55, returnsTo: 36 }).mat.returnsToC, 36);
  assert.equal(read({ power: true, fast: true, target: 55 }).mat.returnsToC, null);
});

test("nothing can be pressed while the climate has no value", () => {
  const hass = hassFor(bed({ link: "reconnecting" }));
  hass.states[ID.climate] = { state: "unavailable", attributes: {}, last_changed: new Date(NOW).toISOString() };
  const mat = readMat(hass, discover(hass, ID.climate));
  assert.deepEqual([mat.link, mat.reachable, mat.usable], ["reconnecting", true, false]);
});

test("Fast heat only claims the return temperature when it is known", () => {
  const fast = { power: true, heating: true, fast: true, target: 55, measured: 40, remaining: 300 };
  assert.deepEqual(words(fast, NOW, 38), ["Fast heat", "Then back to 100°F"]);
  assert.deepEqual(words(fast), ["Fast heat", "On its way to 131°F"]);
});

test("Sleep and off", () => {
  assert.deepEqual(words({ power: true, sleep: true, measured: 40, target: 40, remaining: 480 }), ["Sleep", "Cooler in steps"]);
  assert.deepEqual(words({}), ["Off", "Warms up tonight at 12 AM"]);
  assert.deepEqual(words({ start: "18:00" }), ["Off", "Warms up tonight at 6 PM"]);
  assert.deepEqual(words({ start: "16:30" }), ["Off", "Warms up today at 4:30 PM"]);
  assert.deepEqual(words({ start: "07:00" }), ["Off", "Warms up tomorrow at 7 AM"]);
  assert.deepEqual(words({ schedule: false }), ["Off", "Runs for 7 h when you start it"]);
});

test("a start missed because the power was out is said, but only inside its window", () => {
  const morning = new Date(2026, 0, 5, 3, 0).getTime();
  const midnight = new Date(2026, 0, 5, 0, 0).getTime();
  const cut = { at: midnight - 3_600_000, back: midnight + 3_600_000, restored: true };
  assert.deepEqual(words({ cut }, morning), ["Off", "Missed the 12 AM start, the power was out"]);
  assert.equal(words({ cut }, new Date(2026, 0, 5, 9, 0).getTime())[1], "Warms up tonight at 12 AM");
  assert.equal(words({ cut: { ...cut, back: midnight - 60_000 } }, morning)[1], "Warms up tomorrow at 12 AM");
});

test("a lost bed", () => {
  assert.deepEqual(words({ link: "reconnecting" }), ["Reconnecting", "Back in a moment"]);
  assert.equal(words({ link: "no_wifi" })[0], "Off Wi-Fi");
  assert.equal(words({ link: "no_power" })[0], "No power");
  assert.equal(words({ link: "offline" })[0], "Not connected");
  assert.equal(read({ link: "no_power" }).mat.reachable, false);
  const blocked = read({ link: "no_controls" }).mat;
  assert.deepEqual([blocked.reachable, blocked.usable], [true, false]);
});

test("an older integration without the new entities still reads", () => {
  const { mat, said } = read({ old: true, power: true, heating: true, measured: 26, remaining: 420 });
  assert.equal(mat.link, "online");
  assert.equal(said.line, "Ready in about 2 min");
  const lost = bed({ old: true });
  const hass = hassFor(lost);
  hass.states[ID.climate] = { state: "unavailable", attributes: {}, last_changed: new Date(NOW).toISOString() };
  assert.equal(readMat(hass, discover(hass, ID.climate)).link, "offline");
});

test("temperatures keep the bed's whole degrees whatever Home Assistant shows", () => {
  const { mat } = read({ target: 38, power: true, measured: 36.4, remaining: 60 });
  assert.equal(mat.unit, "°F");
  assert.equal(mat.targetC, 38);
  assert.ok(Math.abs(mat.measuredC! - 36.4) < 0.1);
  assert.deepEqual(mat.stages, [40, 37, 34, 31]);
  assert.equal(read({ unit: "°C", target: 41 }).mat.targetC, 41);
});

test("schedule summary and the day word", () => {
  const { hass, mat } = read({});
  assert.equal(scheduleSummary(hass, mat.schedule), "Every day, 12 AM to 8 AM");
  assert.equal(scheduleSummary(hass, { ...mat.schedule, repeat: "once", start: "22:30", hours: 2 }), "Once, 10:30 PM to 12:30 AM");
  assert.equal(scheduleSummary(hass, { ...mat.schedule, on: false }), "No schedule");
  const late = new Date(2026, 0, 5, 23, 30).getTime();
  assert.equal(startsSoon(mat.schedule, late), true);
  assert.equal(startsSoon(mat.schedule, NOW), false);
  assert.equal(dayWord(nextStart(mat.schedule, late)!, late), "tonight");
});

const MIN = 60_000, HOUR = 60 * MIN;
/** A series written as minutes before NOW. */
const series = (climate: [number, string][], temperature: [number, string][] = [], connection: [number, string][] = [[1500, "online"]]): Series => {
  const points = (rows: [number, string][]) => rows.map(([ago, value]) => ({ at: NOW - ago * MIN, value }));
  return { climate: points(climate), temperature: points(temperature), connection: points(connection) };
};
const drawn = (input: Series, targetC: number | null = 38) => {
  const list = stretches(input, NOW - DAY_MS, NOW, "°C");
  return { list, day: curve(list, NOW - DAY_MS, NOW, targetC) };
};

test("contact lost for under 20 minutes is bridged; longer breaks the line and names why", () => {
  const climate: [number, string][] = [[1500, "off"], [600, "unavailable"], [599, "off"], [300, "unavailable"], [180, "off"]];
  const connection: [number, string][] = [[1500, "online"], [600, "offline"], [599, "online"], [300, "no_power"], [180, "online"]];
  const { list, day } = drawn(series(climate, [[1500, "21"]], connection));
  assert.equal(day.runs.length, 2);
  assert.deepEqual(day.breaks.map((b) => [b.kind, (b.to - b.from) / MIN]), [["no_power", 120]]);
  assert.deepEqual(momentAt(list, day, NOW - 599.5 * MIN), { kind: "off", tempC: 21 });
  assert.deepEqual(momentAt(list, day, NOW - 4 * HOUR), { kind: "no_power", tempC: null });
});

test("heat without readings is drawn at the target; off without readings is a quiet baseline", () => {
  const { day } = drawn(series([[1500, "off"], [600, "heat"], [300, "off"]]), 40);
  assert.deepEqual(day.runs.map((run) => [...new Set(run.map((s) => s.c))]), [[40]]);
  assert.deepEqual(day.quiet.map((q) => (q.to - q.from) / MIN), [24 * 60 - 600, 300]);
  assert.deepEqual(day.warm.map((w) => (w.to - w.from) / MIN), [300]);
  // The first seconds of a run have no reading yet: that is no reason to jump to the target.
  const started = drawn(series([[1500, "off"], [30, "heat"]], [[1500, "unknown"], [29.5, "24"]]));
  assert.deepEqual(started.day.runs.map((run) => run[0]!.c), [24]);
});

test("the curve starts and ends on readings and is sampled in steady slices", () => {
  const input = series([[1500, "off"], [600, "heat"]], [[1500, "20"], [598, "38"]]);
  const { day } = drawn(input);
  assert.equal(day.runs.length, 1);
  const run = day.runs[0]!;
  assert.deepEqual([run[0]!.at, run[0]!.c, run.at(-1)!.at, run.at(-1)!.c], [NOW - DAY_MS, 20, NOW, 38]);
  assert.ok(run.length <= 147 && run.every((s, i) => i === 0 || s.at > run[i - 1]!.at));
  assert.ok(run.every((s) => s.c >= 20 && s.c <= 38));
});

test("the smooth line never overshoots its points", () => {
  const points: XY[] = [[0, 70], [10, 70], [20, 20], [21, 20], [60, 75], [61, 30], [100, 30]];
  const line = spline(points);
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i]!, points[i + 1]!];
    for (let k = 0; k <= 20; k++) {
      const y = line.at(a[0] + ((b[0] - a[0]) * k) / 20);
      assert.ok(y >= Math.min(a[1], b[1]) - 1e-9 && y <= Math.max(a[1], b[1]) + 1e-9, `between ${a} and ${b}: ${y}`);
    }
  }
  assert.equal(spline([[5, 5]]).d, "M5 5h0.01");
});

test("the day from the recorder: warm time, the night, the power cut and what a moment says", async () => {
  const spec = bed();
  const hass = hassFor(spec);
  const roles = discover(hass, ID.climate);
  const input = await loadDay(hass, roles, NOW);
  const list = stretches(input, NOW - DAY_MS, NOW, "°F");
  const day = curve(list, NOW - DAY_MS, NOW, 38);
  // Midnight to 8 AM today.
  assert.equal(Math.round(warmMs(list) / MIN), 8 * 60);
  assert.deepEqual(day.breaks.map((b) => b.kind), ["no_power"]);
  assert.equal(day.runs.length, 2);
  assert.equal(day.quiet.length, 0);
  assert.equal(stretchAt(list, NOW - 21 * HOUR)?.kind, "no_power");
  const night = momentAt(list, day, NOW - 12 * HOUR);
  assert.equal(night.kind, "warm");
  assert.ok(Math.abs(night.tempC! - 37.8) < 0.7);
  assert.equal(momentAt(list, day, NOW).kind, "off");
});

test("the day follows live changes and survives old history without temperatures", async () => {
  const spec = bed({ old: true });
  const hass = hassFor(spec);
  const roles = discover(hass, ID.climate);
  const input = await loadDay(hass, roles, NOW);
  assert.equal(stretches(input, NOW - DAY_MS, NOW, "°F").find((s) => s.kind === "warm")?.tempC, null);
  assert.equal(follow(input, hass, roles, NOW), false);
  hass.states[ID.climate] = { state: "heat", attributes: {}, last_changed: new Date(NOW).toISOString() };
  assert.equal(follow(input, hass, roles, NOW), true);
  assert.equal(stretches(input, NOW - DAY_MS + 60_000, NOW + 60_000, "°F").at(-1)!.kind, "warm");
});

function coldFor(cold: Partial<ColdBed>, spec: Partial<Bed> = {}): { hass: Hass; cold: Cold } {
  const hass = hassFor(bed({ ...spec, cold: coldBed(cold) }));
  return { hass, cold: readCold(hass, COLD)! };
}

test("the too-cold row reads as one sentence in each state", () => {
  const row = (spec: Partial<ColdBed>, at: { never?: boolean; running?: boolean; endsAt?: number | null } = {}): [string, string] => {
    const { hass, cold } = coldFor(spec);
    const { label, value } = coldRow(hass, cold, { on: cold.on, never: false, running: false, endsAt: null, unit: "°F", ...at });
    return [label, value];
  };
  assert.deepEqual(row({}), ["If it gets below 66°F", "Warm to 100°F for 2 h"]);
  assert.deepEqual(row({ on: false }), ["If it gets below 66°F", "Do nothing"]);
  assert.deepEqual(row({ on: false }, { never: true }), ["If it gets below 66°F", "Do nothing"]);
  assert.deepEqual(row({}, { never: true }), ["Needs “Measure while off”", "Tap to set it up"]);
  assert.deepEqual(row({}, { running: true, endsAt: NOW + 130 * 60_000 }), ["It got below 66°F", "Warm until 5:10 PM"]);
  assert.deepEqual(row({ lost: true }), ["If it gets too cold", "Its automation is missing"]);
});

test("a block with only some helpers leaves the others out", () => {
  const hass = hassFor(bed({ cold: coldBed() }));
  const words = (config: object) => coldRow(hass, readCold(hass, config)!, { on: true, never: false, running: false, endsAt: null, unit: "°F" });
  assert.deepEqual(words({ automation: COLD.automation }), { label: "If it gets too cold", value: "Warm it up" });
  assert.deepEqual(words({ automation: COLD.automation, hours: COLD.hours }), { label: "If it gets too cold", value: "Warm it for 2 h" });
  assert.deepEqual(words({ automation: COLD.automation, temperature: "input_number.gone" }), { label: "If it gets too cold", value: "One of its settings is missing" });
  assert.equal(readCold(hass, { below: COLD.below }), null);
});

test("the bed runs because of the cold only when both happened together", () => {
  const { cold } = coldFor({ lastAgo: 600 });
  const climate = (state: string, secondsAfter: number) => ({ state, attributes: {}, last_changed: new Date(cold.lastAt! + secondsAfter * 1000).toISOString() });
  assert.equal(warmedByCold(cold, climate("heat", 0)), true);
  assert.equal(warmedByCold(cold, climate("heat", -89)), true);
  assert.equal(warmedByCold(cold, climate("heat", 91)), false);
  assert.equal(warmedByCold(cold, climate("off", 0)), false);
  assert.equal(warmedByCold(coldFor({}).cold, climate("heat", 0)), false);
});

test("the Too cold tab says the temperature and when it last warmed", () => {
  const line = (spec: Partial<Bed>, lastAt: number | null): string => {
    const { hass, mat } = read(spec);
    return coldLine(hass, mat, lastAt, NOW);
  };
  const night = new Date(2026, 0, 5, 3, 12).getTime();
  assert.equal(line({ room: 22.8 }, night), "73°F now. Last warmed today at 3:12 AM");
  assert.equal(line({ room: 22.8 }, night - 86_400_000), "73°F now. Last warmed yesterday at 3:12 AM");
  assert.equal(line({ room: 22.8 }, night - 2 * 86_400_000), "73°F now. Last warmed on Jan 3 at 3:12 AM");
  assert.equal(line({ room: 22.8, lookAgo: 58 * 60 }, null), "73°F at 2:02 PM. Not needed so far");
  assert.equal(line({ lookAgo: null }, null), "Not needed so far");
});
