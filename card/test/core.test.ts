// The card's reading of the bed and its words, against the pretend mat.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ID, bed, dayRows, registry, states, type Bed } from "../dev/mat.ts";
import { DAY_MS, follow, loadDay, stretchAt, stretches, warmMs } from "../src/core/day.ts";
import type { Hass } from "../src/core/hass.ts";
import { nextStart, readMat, dayWord, steadyEnd } from "../src/core/mat.ts";
import { discover } from "../src/core/roles.ts";
import { say, scheduleSummary, startsSoon } from "../src/core/words.ts";

/** A Monday, 3 PM local time. */
const NOW = new Date(2026, 0, 5, 15, 0).getTime();

function hassFor(spec: Bed, now = NOW): Hass {
  return {
    entities: registry(spec),
    states: Object.fromEntries(states(spec).map((row) => [row.id, { state: row.state, attributes: row.attributes, last_changed: new Date(now - row.ago * 1000).toISOString() }])),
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

test("warming up says the reading and how long is left", () => {
  assert.deepEqual(words({ power: true, heating: true, measured: 26, target: 38, remaining: 420 }), ["Warming up", "79°F now, ready in about 2 min"]);
  assert.deepEqual(words({ power: true, heating: true, measured: 36, target: 38, remaining: 420 }), ["Warming up", "97°F now, almost there"]);
  assert.deepEqual(words({ power: true, heating: true, measured: null, remaining: 420 }), ["Warming up", "Just switched on"]);
});

test("holding and cooling speak only of temperature", () => {
  assert.deepEqual(words({ power: true, measured: 37.6, remaining: 302 }), ["Warm", "100°F now"]);
  assert.deepEqual(words({ power: true, measured: null, remaining: 302 }), ["Warm", "Holding 100°F"]);
  // The thermostat's one degree saw-tooth is not cooling.
  assert.equal(words({ power: true, measured: 39, remaining: 300 })[0], "Warm");
  assert.deepEqual(words({ power: true, measured: 40, target: 35, remaining: 300 }), ["Cooling to 95°F", "104°F now"]);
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
  assert.deepEqual(words(fast, NOW, 38), ["Fast heat", "104°F now, then back to 100°F"]);
  assert.deepEqual(words(fast), ["Fast heat", "On its way to 131°F"]);
});

test("Sleep and off", () => {
  assert.deepEqual(words({ power: true, sleep: true, measured: 40, target: 40, remaining: 480 }), ["Sleep", "104°F now, cooler in steps"]);
  assert.deepEqual(words({ power: true, sleep: true, measured: null, target: 40, remaining: 480 }), ["Sleep", "Cooler in steps"]);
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
  assert.equal(said.line, "79°F now, ready in about 2 min");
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

test("the day strip: warm time, gaps and what a moment says", async () => {
  const spec = bed({ power: true, measured: 36 });
  const hass = hassFor(spec);
  const roles = discover(hass, ID.climate);
  const series = await loadDay(hass, roles, NOW);
  const list = stretches(series, NOW - DAY_MS, NOW, "°F");
  // 19 h to 11 h ago, and the last 0.6 h.
  assert.equal(Math.round(warmMs(list) / 60_000), 8 * 60 + 36);
  assert.equal(stretchAt(list, NOW - 6 * 3_600_000)?.kind, "no_power");
  assert.equal(stretchAt(list, NOW - 3 * 3_600_000)?.kind, "off");
  const night = stretchAt(list, NOW - 17 * 3_600_000)!;
  assert.equal(night.kind, "warm");
  assert.ok(Math.abs(night.tempC! - 37.8) < 0.3);
  assert.equal(list[0]!.from, NOW - DAY_MS);
  assert.equal(list.at(-1)!.to, NOW);
});

test("the day strip follows live changes and survives old history without temperatures", async () => {
  const spec = bed({ old: true });
  const hass = hassFor(spec);
  const roles = discover(hass, ID.climate);
  const series = await loadDay(hass, roles, NOW);
  assert.equal(stretches(series, NOW - DAY_MS, NOW, "°F").find((s) => s.kind === "warm")?.tempC, null);
  assert.equal(follow(series, hass, roles, NOW), false);
  hass.states[ID.climate] = { state: "heat", attributes: {}, last_changed: new Date(NOW).toISOString() };
  assert.equal(follow(series, hass, roles, NOW), true);
  assert.equal(stretches(series, NOW - DAY_MS + 60_000, NOW + 60_000, "°F").at(-1)!.kind, "warm");
});
