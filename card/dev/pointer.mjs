// Real mouse, touch and keyboard input against the test page (`npm run dev` first).
//   CDP=http://127.0.0.1:<port> node dev/pointer.mjs        (PAGE overrides http://127.0.0.1:4191/)
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const PAGE = process.env.PAGE ?? "http://127.0.0.1:4191/";
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

const browser = await chromium.connectOverCDP(process.env.CDP);
const page = await browser.contexts()[0].newPage();
const cdp = await page.context().newCDPSession(page);
await page.setViewportSize({ width: 390, height: 640 });
await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true });
const pageErrors = [];
page.on("pageerror", (error) => pageErrors.push(error.message));
page.on("console", (message) => { if (message.type() === "error") pageErrors.push(message.text()); });

/** Runs in the page: the shadow roots the tests look into. */
const HELPERS = `
  window.$card = () => document.querySelector("catmat-card").shadowRoot;
  window.$dial = () => $card().querySelector("catmat-dial").shadowRoot;
  window.$day = () => $card().querySelector("catmat-day").shadowRoot;
`;

async function open(state, extra = "") {
  await page.goto(`${PAGE}?state=${state}&theme=flat-dark&width=full&chrome=0${extra}`);
  await page.waitForFunction(() => window.__luReady === true);
  await page.evaluate(HELPERS);
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(150);
}

const calls = () => page.evaluate(() => window.__catmat.hass.calls.map((c) => [`${c.domain}.${c.service}`, c.data.temperature ?? c.data.value ?? c.data.hvac_mode ?? null]));
/** The big number: the bed's temperature, or the target while it is being set. */
const shown = () => page.evaluate(() => $dial().querySelector(".digits").textContent);
/** The target between minus and plus. */
const aim = () => page.evaluate(() => $dial().querySelector(".aim strong").textContent);
const settled = async (target) => assert.deepEqual([await shown(), await aim()], ["100", `${target}°F`]);
const headline = () => page.evaluate(() => $card().querySelector("h2").textContent);
const center = (script) => page.evaluate(`(() => { const e = ${script}; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
const grip = () => center(`$dial().querySelector(".grip")`);
/** The point on the arc for a temperature in °C. */
const onArc = (celsius) => page.evaluate((c) => {
  const box = $dial().querySelector(".gauge > svg").getBoundingClientRect();
  const scale = box.width / 300, angle = ((159 + (c - 27) * (222 / 28)) * Math.PI) / 180;
  return { x: box.x + (150 + 132 * Math.cos(angle)) * scale, y: box.y + (144 + 132 * Math.sin(angle)) * scale };
}, celsius);

const touch = (type, point) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: point ? [{ x: point.x, y: point.y }] : [] });
async function swipe(from, to, steps = 8) {
  await touch("touchStart", from);
  for (let i = 1; i <= steps; i++) {
    await touch("touchMove", { x: from.x + ((to.x - from.x) * i) / steps, y: from.y + ((to.y - from.y) * i) / steps });
    await sleep(16);
  }
}
/** A drag along the arc, so the finger never crosses the dial's centre. */
async function along(move, from, to) {
  for (let i = 1; i <= 12; i++) {
    await move(await onArc(from + ((to - from) * i) / 12));
    await sleep(16);
  }
}

const coldSwitch = () => center(`$card().querySelector(".cold catmat-lu-switch").shadowRoot.querySelector("button")`);
const coldWords = () => page.evaluate(() => $card().querySelector(".cold-open .row-text").innerText.replace(/\s+/g, " "));
const sheet = () => page.evaluate(() => {
  const s = $card().querySelector("catmat-lu-sheet");
  return [s.open, s.querySelector(".panel:not([data-off])")?.dataset.tab];
});
const tap = async (point) => { await touch("touchStart", point); await touch("touchEnd"); };

const tests = {
  async "the too-cold switch turns the automation off and on without opening the sheet"() {
    await open("cold_on");
    await page.evaluate(() => $card().querySelector(".cold").scrollIntoView({ block: "center" }));
    await tap(await coldSwitch());
    await sleep(700);
    assert.deepEqual(await calls(), [["automation.turn_off", null]]);
    assert.equal(await coldWords(), "If it gets below 66°F Do nothing");
    assert.equal((await sheet())[0], false);
    await tap(await coldSwitch());
    await sleep(700);
    assert.deepEqual((await calls())[1], ["automation.turn_on", null]);
    assert.equal(await coldWords(), "If it gets below 66°F Warm to 100°F for 2 h");
  },
  async "the too-cold words open their own tab"() {
    await open("cold_on");
    await page.evaluate(() => $card().querySelector(".cold").scrollIntoView({ block: "center" }));
    await tap(await center(`$card().querySelector(".cold-open")`));
    await sleep(500);
    assert.deepEqual(await sheet(), [true, "cold"]);
    assert.deepEqual(await calls(), []);
  },
  async "a refused too-cold switch goes back and says why"() {
    await open("cold_on", "&refuse=1");
    await page.evaluate(() => $card().querySelector(".cold").scrollIntoView({ block: "center" }));
    await tap(await coldSwitch());
    await sleep(900);
    assert.equal(await page.evaluate(() => $card().querySelector(".cold catmat-lu-switch").checked), true);
    assert.equal(await coldWords(), "If it gets below 66°F Warm to 100°F for 2 h");
    assert.equal(await page.evaluate(() => $card().querySelector(".cold-cell .error")?.textContent), "The bed did not take the command");
  },
  async "holding a too-cold stepper sends one call with the last value"() {
    await open("cold_on");
    await page.evaluate(() => $card().querySelector(".cold-open").click());
    await sleep(600);
    const plus = await center(`$card().querySelector('.panel[data-tab="cold"] catmat-lu-stepper').shadowRoot.querySelectorAll("button")[1]`);
    await page.mouse.move(plus.x, plus.y);
    await page.mouse.down();
    await sleep(900);
    await page.mouse.up();
    await sleep(900);
    const sent = await calls();
    assert.equal(sent.length, 1, JSON.stringify(sent));
    assert.equal(sent[0][0], "input_number.set_value");
    assert.ok(sent[0][1] >= 69, `held up to ${sent[0][1]}`);
    assert.equal(await page.evaluate(() => $card().querySelector(".cold-open .row-label").textContent), `If it gets below ${sent[0][1]}°F`);
  },
  async "mouse drag on the dial sends once, on release"() {
    await open("warm");
    const start = await grip();
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await along((p) => page.mouse.move(p.x, p.y), 38, 45);
    assert.equal(await shown(), "113");
    assert.deepEqual(await calls(), []);
    await page.mouse.up();
    await sleep(600);
    assert.deepEqual(await calls(), [["climate.set_temperature", 113]]);
    await settled(113);
  },
  async "touch drag on the dial sends once and does not scroll"() {
    await open("off");
    await swipe(await grip(), await grip(), 1);
    await touch("touchEnd");
    assert.deepEqual(await calls(), []);
    const start = await grip();
    await touch("touchStart", start);
    await along((p) => touch("touchMove", p), 38, 31);
    await touch("touchEnd");
    await sleep(600);
    assert.deepEqual(await calls(), [["climate.set_temperature", 88]]);
    assert.equal(await page.evaluate(() => window.scrollY), 0);
  },
  async "scrolling from either side of the ring changes nothing"() {
    for (const side of [31, 50]) {
      await open("warm");
      await page.evaluate(() => { window.__haptics = 0; window.addEventListener("haptic", () => window.__haptics++); });
      const from = await onArc(side);
      await swipe(from, { x: from.x, y: from.y - 200 });
      assert.equal(await shown(), "100", `side ${side}, finger down`);
      await touch("touchEnd");
      await sleep(600);
      assert.ok((await page.evaluate(() => window.scrollY)) > 40, `side ${side}: the page did not scroll`);
      assert.equal(await shown(), "100");
      assert.deepEqual(await calls(), []);
      assert.equal(await page.evaluate(() => window.__haptics), 0);
    }
  },
  async "a tap on the ring sets once"() {
    await open("warm");
    await touch("touchStart", await onArc(45));
    await touch("touchEnd");
    await sleep(600);
    assert.deepEqual(await calls(), [["climate.set_temperature", 113]]);
    await settled(113);
  },
  async "a sideways drag along the top of the ring sets once, on release"() {
    await open("warm");
    await touch("touchStart", await onArc(41));
    await along((p) => touch("touchMove", p), 41, 46);
    assert.equal(await shown(), "115");
    assert.deepEqual(await calls(), []);
    await touch("touchEnd");
    await sleep(600);
    assert.deepEqual(await calls(), [["climate.set_temperature", 115]]);
    await settled(115);
    assert.equal(await page.evaluate(() => window.scrollY), 0);
  },
  async "the thumb drags straight up without scrolling"() {
    await open("warm");
    await page.evaluate(() => window.__catmat.change({ target: 31, measured: 31 }));
    await sleep(150);
    const start = await grip();
    await swipe(start, { x: start.x, y: start.y - 60 });
    await touch("touchEnd");
    await sleep(600);
    const sent = await calls();
    assert.equal(sent.length, 1, JSON.stringify(sent));
    assert.ok(sent[0][1] > 90, `dragged up to ${sent[0][1]}`);
    assert.equal(await page.evaluate(() => window.scrollY), 0);
  },
  async "a cancelled drag puts the target back and sends nothing"() {
    await open("warm");
    await touch("touchStart", await grip());
    await along((p) => touch("touchMove", p), 38, 50);
    assert.equal(await shown(), "122");
    await touch("touchCancel");
    await sleep(600);
    await settled(100);
    assert.deepEqual(await calls(), []);
  },
  async "swipes over the dial's middle, the minus button and the day strip scroll the page"() {
    for (const target of [`$dial().querySelector(".art")`, `$dial().querySelector(".minus")`, `$day().querySelector(".plot")`]) {
      await open("warm");
      await page.evaluate(`${target}.scrollIntoView({ block: "center" })`);
      const before = await page.evaluate(() => window.scrollY);
      const from = await center(target);
      // Toward whichever end of the page still has room.
      const room = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY);
      await swipe(from, { x: from.x, y: from.y + (room > 160 ? -160 : 160) });
      await touch("touchEnd");
      await sleep(500);
      const after = await page.evaluate(() => window.scrollY);
      assert.ok(Math.abs(after - before) > 40, `${target}: scrolled ${before} to ${after}`);
      assert.deepEqual(await calls(), [], target);
    }
  },
  async "holding plus repeats and sends the last value once"() {
    await open("warm");
    const plus = await center(`$dial().querySelector(".plus")`);
    await page.mouse.move(plus.x, plus.y);
    await page.mouse.down();
    await sleep(900);
    await page.mouse.up();
    await sleep(900);
    const sent = await calls();
    assert.equal(sent.length, 1, JSON.stringify(sent));
    assert.ok(sent[0][1] >= 108, `held up to ${sent[0][1]}`);
    await settled(sent[0][1]);
  },
  async "one tap is one degree; a touch hold repeats"() {
    await open("warm");
    const minus = await center(`$dial().querySelector(".minus")`);
    await touch("touchStart", minus);
    await touch("touchEnd");
    await sleep(900);
    assert.deepEqual(await calls(), [["climate.set_temperature", 99]]);
    await touch("touchStart", minus);
    await sleep(900);
    await touch("touchEnd");
    await sleep(900);
    const sent = await calls();
    assert.equal(sent.length, 2, JSON.stringify(sent));
    assert.ok(sent[1][1] <= 92, `held down to ${sent[1][1]}`);
  },
  async "arrow keys on the dial are one call"() {
    await open("warm");
    await page.evaluate(() => {
      // Every value the big number takes: it may already be back to the temperature when a busy machine looks.
      const digits = $dial().querySelector(".digits");
      window.__seen = [];
      new MutationObserver(() => window.__seen.push(digits.textContent)).observe(digits, { childList: true, characterData: true, subtree: true });
      $dial().querySelector(".grip").focus();
    });
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("PageUp");
    await sleep(900);
    // While the keys were going the big number was the target being set; then the temperature is back.
    assert.ok((await page.evaluate(() => window.__seen)).includes("113"));
    assert.deepEqual(await calls(), [["climate.set_temperature", 113]]);
    await settled(113);
  },
  async "keyboard reaches the buttons and opens settings"() {
    await open("off");
    const names = [];
    for (let i = 0; i < 14; i++) {
      await page.keyboard.press("Tab");
      names.push(await page.evaluate(() => {
        let e = document.activeElement;
        while (e?.shadowRoot?.activeElement) e = e.shadowRoot.activeElement;
        return (e.getAttribute("aria-label") || e.textContent.trim() || e.getRootNode().host?.textContent || "").trim().replace(/\s+/g, " ");
      }));
    }
    for (const wanted of ["Bed settings", "Target temperature", "Lower temperature", "Raise temperature", "Warm the bed", "Fast heat", "Sleep", "Last 24 hours"]) {
      assert.ok(names.some((name) => name.includes(wanted)), `no "${wanted}" in ${JSON.stringify(names)}`);
    }
  },
  async "a refusing bed is put back with a reason beside the control"() {
    await open("off", "&refuse=1");
    await page.getByRole("button", { name: "Warm the bed" }).click();
    await sleep(900);
    assert.equal(await headline(), "Off");
    assert.match(await page.evaluate(() => $card().querySelector(".main .error")?.textContent ?? ""), /\S/);
    await page.getByRole("button", { name: /Sleep/ }).click();
    await sleep(900);
    assert.equal(await page.evaluate(() => $card().querySelectorAll(".tile")[1].getAttribute("aria-pressed")), "false");
  },
  async "a bed that answers after 8 s stays on its way, then takes it"() {
    await open("warm", "&slow=8000");
    await page.getByRole("button", { name: /Fast heat/ }).click();
    const tile = () => page.evaluate(() => { const t = $card().querySelector(".tile"); return [t.getAttribute("aria-pressed"), t.getAttribute("aria-busy")]; });
    await sleep(6500);
    assert.deepEqual(await tile(), ["true", "true"]);
    await sleep(2500);
    assert.deepEqual(await tile(), ["true", "false"]);
    assert.equal(await headline(), "Fast heat");
  },
  async "going offline during a drag sends nothing and greys the bed"() {
    await open("warm");
    const start = await grip();
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await along((p) => page.mouse.move(p.x, p.y), 38, 47);
    await page.evaluate(() => window.__catmat.change({ link: "offline" }));
    await page.mouse.up();
    await sleep(600);
    assert.equal(await headline(), "Not connected");
    assert.equal(await shown(), "–");
    assert.deepEqual(await calls(), []);
    assert.equal(await page.getByRole("button", { name: /Warm the bed|Turn off/ }).count(), 0);
  },
  async "dragging the day's curve tells each moment and returns to now"() {
    await open("warm");
    await page.evaluate(() => $day().querySelector(".plot").scrollIntoView({ block: "center" }));
    await page.waitForFunction(() => $day().querySelector(".sum").textContent);
    const box = await page.evaluate(() => { const r = $day().querySelector(".plot").getBoundingClientRect(); return { x: r.x, y: r.y + r.height / 2, w: r.width }; });
    const told = () => page.evaluate(() => $day().querySelector(".sum").textContent);
    const at = (hoursAgo) => ({ x: box.x + box.w * (1 - hoursAgo / 24), y: box.y });
    /** Hours since the last time the clock read `hour`. */
    const since = (hour) => page.evaluate((h) => { const d = new Date(); d.setHours(h, 0, 0, 0); if (d > Date.now()) d.setDate(d.getDate() - 1); return (Date.now() - d) / 3600000; }, hour);
    const cut = await since(18), night = await since(4);
    await swipe(at(cut > 12 ? cut - 4 : cut + 4), at(cut));
    assert.match(await told(), /, no power$/);
    await touch("touchMove", at(night));
    await sleep(60);
    assert.match(await told(), /, (99|100|101)°F$/);
    await touch("touchEnd");
    assert.deepEqual(await calls(), []);
    await sleep(8600);
    assert.match(await told(), / warm$/);
  },
};

let failed = 0;
for (const [name, test] of Object.entries(tests)) {
  if (process.argv[2] && !name.includes(process.argv[2])) continue;
  try {
    await test();
    console.log(`ok    ${name}`);
  } catch (error) {
    failed++;
    console.log(`FAIL  ${name}\n      ${error.message.split("\n").slice(0, 6).join("\n      ")}`);
  }
}
if (pageErrors.length && ++failed) console.log(`FAIL  the page reported errors\n      ${pageErrors.slice(0, 6).join("\n      ")}`);
await page.close();
await browser.close();
console.log(failed ? `${failed} failed` : "all passed");
process.exitCode = failed ? 1 : 0;
