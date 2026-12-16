import test from "node:test";
import assert from "node:assert/strict";
import { cToUnit, discover, formatDuration, heatFraction, matClimates, modeOf, readView, statusOf, unitToC } from "../src/model.ts";
import { Optimistic } from "../src/optimistic.ts";

const entities = {
  "climate.heated_bed": { entity_id: "climate.heated_bed", device_id: "d1", platform: "catmat", translation_key: "mat" },
  "switch.heated_bed_fast_heat": { entity_id: "switch.heated_bed_fast_heat", device_id: "d1", translation_key: "fast_heat" },
  "binary_sensor.heated_bed_connected": { entity_id: "binary_sensor.heated_bed_connected", device_id: "d1", translation_key: "connected" },
  "binary_sensor.heated_bed_controls_ready": { entity_id: "binary_sensor.heated_bed_controls_ready", device_id: "d1", translation_key: "controls_ready" },
  "sensor.heated_bed_timer_remaining": { entity_id: "sensor.heated_bed_timer_remaining", device_id: "d1", translation_key: "timer_remaining" },
  "switch.other_fast_heat": { entity_id: "switch.other_fast_heat", device_id: "d2", translation_key: "fast_heat" },
  "climate.house": { entity_id: "climate.house", device_id: "d3", platform: "nest", translation_key: null },
};
const hass = (over = {}) => ({
  entities,
  config: { unit_system: { temperature: "°F" } },
  states: {
    "climate.heated_bed": { entity_id: "climate.heated_bed", state: "heat", attributes: { temperature: 104, current_temperature: 98, hvac_action: "heating" } },
    "switch.heated_bed_fast_heat": { state: "on", attributes: {} },
    "binary_sensor.heated_bed_connected": { state: "on", attributes: {} },
    "binary_sensor.heated_bed_controls_ready": { state: "on", attributes: {} },
    "sensor.heated_bed_timer_remaining": { state: "479", attributes: {} },
    ...over,
  },
});

test("discovery uses the device and the translation key only", () => {
  const roles = discover(hass(), "climate.heated_bed");
  assert.equal(roles.entities.fast_heat, "switch.heated_bed_fast_heat");
  assert.equal(roles.entities.timer_remaining, "sensor.heated_bed_timer_remaining");
  assert.equal(roles.entities.sleep_mode, undefined);
  assert.equal(discover(hass(), "climate.missing"), undefined);
  assert.deepEqual(matClimates(hass()), ["climate.heated_bed"]);
});

test("Fahrenheit values round-trip through whole Celsius", () => {
  for (let c = 27; c <= 55; c++) assert.equal(unitToC(cToUnit(c, "°F"), "°F"), c);
  assert.equal(cToUnit(40, "°F"), 104);
  assert.equal(heatFraction(27), 0);
  assert.equal(heatFraction(55), 1);
});

test("a connected mat reads in whole Celsius", () => {
  const h = hass();
  const view = readView(h, discover(h, "climate.heated_bed"));
  assert.equal(view.online, true);
  assert.equal(view.controlsReady, true);
  assert.equal(view.targetC, 40);
  assert.equal(view.measuredC, 37);
  assert.equal(view.fast, true);
  assert.equal(view.remainingMin, 479);
  assert.equal(modeOf(view), "fast");
  assert.equal(statusOf(view), "fast");
});

test("controls_ready distinguishes armed, arming, unknown and absent", () => {
  const armingH = hass({ "binary_sensor.heated_bed_controls_ready": { state: "off", attributes: {} } });
  assert.equal(readView(armingH, discover(armingH, "climate.heated_bed")).controlsReady, false);

  const unknownH = hass({ "binary_sensor.heated_bed_controls_ready": { state: "unknown", attributes: {} } });
  assert.equal(readView(unknownH, discover(unknownH, "climate.heated_bed")).controlsReady, null);

  const legacyEntities = { ...entities };
  delete legacyEntities["binary_sensor.heated_bed_controls_ready"];
  const legacyH = { ...hass(), entities: legacyEntities };
  assert.equal(readView(legacyH, discover(legacyH, "climate.heated_bed")).controlsReady, null);
});

test("statusOf distinguishes Heating, Holding and Cooling honestly", () => {
  const heatingH = hass({ "switch.heated_bed_fast_heat": { state: "off", attributes: {} } });
  assert.equal(statusOf(readView(heatingH, discover(heatingH, "climate.heated_bed"))), "heating");

  const holdingH = hass({
    "switch.heated_bed_fast_heat": { state: "off", attributes: {} },
    "climate.heated_bed": { entity_id: "climate.heated_bed", state: "heat", attributes: { temperature: 104, current_temperature: 104, hvac_action: "off" } },
  });
  assert.equal(statusOf(readView(holdingH, discover(holdingH, "climate.heated_bed"))), "holding");

  const coolingH = hass({
    "switch.heated_bed_fast_heat": { state: "off", attributes: {} },
    "climate.heated_bed": { entity_id: "climate.heated_bed", state: "heat", attributes: { temperature: 95, current_temperature: 104, hvac_action: "off" } },
  });
  assert.equal(statusOf(readView(coolingH, discover(coolingH, "climate.heated_bed"))), "cooling");
});

test("an unconnected mat shows no values at all", () => {
  const h = hass({ "binary_sensor.heated_bed_connected": { state: "off", attributes: {} } });
  const view = readView(h, discover(h, "climate.heated_bed"));
  assert.equal(view.online, false);
  assert.equal(view.targetC, null);
  assert.equal(view.fast, null);
  assert.equal(modeOf(view), "offline");
});

test("durations read in plain words", () => {
  assert.equal(formatDuration(479), "7 h 59 min");
  assert.equal(formatDuration(45), "45 min");
  assert.equal(formatDuration(180), "3 h");
});

test("a local value lasts until the echo or three seconds, whichever comes first", () => {
  let t = 0;
  const store = new Optimistic(() => t);
  store.edit("targetC", 41);
  t = 10_000;
  assert.equal(store.resolve("targetC", 40), 41, "still choosing: no timeout");
  store.send("targetC", 41);
  t += 1000;
  assert.equal(store.resolve("targetC", 40), 41);
  assert.equal(store.waiting, true);
  assert.equal(store.nextExpiry(), 2000);
  t += 2000;
  assert.equal(store.resolve("targetC", 40), 40, "time is up: the mat's state is the truth");
  store.send("targetC", 42);
  assert.equal(store.resolve("targetC", 42), 42);
  assert.equal(store.waiting, false, "the echo clears it");
});
