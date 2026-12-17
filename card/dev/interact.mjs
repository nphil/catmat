/** Behaviour checks in a real browser against the mock mat: node dev/interact.mjs (CATMAT_CDP=<url> reuses the preview tab of a running browser). Prints PASS/FAIL per check, exits 1 on any FAIL. */
import { connect } from "./browser.mjs";

const env = await connect();
let failed = 0;
const check = (name, ok, extra = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"} ${name}${extra ? ` (${extra})` : ""}`); };

async function open(query = "", viewport = { width: 430, height: 900 }, options = {}) {
  const page = await env.open(query, { viewport, ...options });
  await page.waitForTimeout(300);
  return page;
}
const hero = (page) => page.evaluate(() => window.__card.shadowRoot.querySelector("catmat-dial").shadowRoot.querySelector(".digits").textContent);
const calls = (page) => page.evaluate(() => window.__mock.calls.map((c) => `${c.domain}.${c.service} ${JSON.stringify(c.data)}`));
const click = (page, sel) => page.evaluate((s) => window.__card.shadowRoot.querySelector(s).click(), sel);

// 1. + step: shown at once, one call after the debounce, state settles after the echo
{
  const page = await open("state=heat&theme=flat-light");
  // Measure inside the preview, not the round trips for Playwright selectors, mouse movement and assertions.
  await page.evaluate(() => {
    document.addEventListener("pointerdown", () => {
      const start = performance.now();
      const digits = window.__card.shadowRoot.querySelector("catmat-dial").shadowRoot.querySelector(".digits");
      const observer = new MutationObserver(() => {
        if (digits.textContent !== "106") return;
        observer.disconnect();
        requestAnimationFrame(() => { window.__stepMs = performance.now() - start; });
      });
      observer.observe(digits, { subtree: true, characterData: true, childList: true });
    }, { capture: true, once: true });
  });
  const plus = await page.evaluateHandle(() => window.__card.shadowRoot.querySelector("catmat-lu-button[label='Raise temperature']"));
  const box = await plus.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForFunction(() => Number.isFinite(window.__stepMs));
  const ms = await page.evaluate(() => window.__stepMs);
  check("plus shows 106°F at once", ms < 400, `${ms.toFixed(1)} ms`);
  await page.waitForTimeout(500);
  check("sending glyph while waiting for the mat", await page.evaluate(() => !!window.__card.shadowRoot.querySelector(".sending")) === true);
  await page.waitForTimeout(100);
  const c = await calls(page);
  check("one set_temperature call with 106 (°F)", c.length === 1 && c[0].includes("climate.set_temperature") && c[0].includes('"temperature":106'), c.join(" | "));
  await page.waitForTimeout(1100);
  check("echo clears sending", await page.evaluate(() => !window.__card.shadowRoot.querySelector(".sending")));
  check("hero still 106 after echo", (await hero(page)) === "106");
  await env.release(page);
}
// 2. hold repeats, still one call
{
  const page = await open("state=heat");
  const minus = await page.evaluateHandle(() => window.__card.shadowRoot.querySelector("catmat-lu-button[label='Lower temperature']"));
  const box = await minus.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(1000);
  await page.mouse.up();
  await page.waitForTimeout(700);
  const c = await calls(page);
  check("hold lowers several degrees with one call", c.length === 1 && Number(/"temperature":(\d+)/.exec(c[0])?.[1]) < 100, c.join(" | "));
  await env.release(page);
}
// 3. drag the thumb along the arc to the far end
{
  const page = await open("state=heat");
  const grip = await page.evaluateHandle(() => window.__card.shadowRoot.querySelector("catmat-dial").shadowRoot.querySelector(".grip"));
  const g = await grip.boundingBox();
  const svg = await page.evaluateHandle(() => window.__card.shadowRoot.querySelector("catmat-dial").shadowRoot.querySelector("svg"));
  const s = await svg.boundingBox();
  const at = (x, y) => [s.x + (x / 300) * s.width, s.y + (y / 216) * s.height];
  await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2);
  await page.mouse.down();
  for (const [x, y] of [[150, 28], [238, 63], [270, 148], [250, 205], [150, 214], [50, 205]]) { await page.mouse.move(...at(x, y), { steps: 4 }); }
  await page.mouse.up();
  await page.waitForTimeout(150);
  const c = await calls(page);
  check("drag commits immediately on release with one call", c.length === 1, c.join(" | "));
  check("dragging through the gap ends at the nearer end (55 °C = 131 °F)", c[0]?.includes('"temperature":131'), c[0]);
  await env.release(page);
}
// 4. keyboard on the thumb
{
  const page = await open("state=heat");
  await page.evaluate(() => window.__card.shadowRoot.querySelector("catmat-dial").shadowRoot.querySelector(".grip").focus());
  await page.keyboard.press("PageUp");
  await page.waitForTimeout(600);
  const c = await calls(page);
  check("PageUp raises by 5 °C (45 °C = 113 °F)", c.length === 1 && c[0].includes('"temperature":113'), c.join(" | "));
  await env.release(page);
}
// 5. power, fast heat, sleep
{
  const page = await open("state=heat");
  await click(page, ".power");
  await click(page, ".tile:nth-child(1)");
  await click(page, ".tile:nth-child(2)");
  await page.waitForTimeout(200);
  const c = await calls(page);
  check("power off, fast heat on, sleep on", c.length === 3 && c[0].includes("set_hvac_mode") && c[0].includes('"off"') && c[1].includes("switch.turn_on") && c[2].includes("switch.turn_on"), c.join(" | "));
  check("tiles show pressed at once", await page.evaluate(() => [...window.__card.shadowRoot.querySelectorAll(".tile")].every((t) => t.getAttribute("aria-pressed") === "true")));
  await env.release(page);
}
// 6. a failed call: toast, local value dropped
{
  const page = await open("state=heat");
  await page.evaluate(() => (window.__mock.options.fail = true));
  await click(page, ".tile:nth-child(1)");
  await page.waitForTimeout(500);
  check("failed call: tile back to off", await page.evaluate(() => window.__card.shadowRoot.querySelector(".tile").getAttribute("aria-pressed")) === "false");
  const toast = await page.evaluate(() => {
    const root = window.__card.shadowRoot.querySelector("catmat-lu-root");
    return root.shadowRoot.querySelector("[data-toast]")?.shadowRoot?.textContent ?? "";
  });
  check("failed call: toast says so", /Couldn't reach the mat/.test(toast), toast.trim().slice(0, 60));
  await env.release(page);
}
// 7. a guess never outlives 3 s when the mat does not answer
{
  const page = await open("state=heat");
  await page.evaluate(() => (window.__mock.options.echoMs = 60000));
  await click(page, ".tile:nth-child(1)");
  await page.waitForTimeout(200);
  check("guess shown", await page.evaluate(() => window.__card.shadowRoot.querySelector(".tile").getAttribute("aria-pressed")) === "true");
  await page.waitForTimeout(3300);
  check("guess dropped after 3 s", await page.evaluate(() => window.__card.shadowRoot.querySelector(".tile").getAttribute("aria-pressed")) === "false");
  await env.release(page);
}
// 8. offline: no values, controls disabled
{
  const page = await open("state=offline");
  check("offline hero is a dash", (await hero(page)) === "–");
  check("offline controls disabled", await page.evaluate(() => [...window.__card.shadowRoot.querySelectorAll(".tile, .power, .dial-controls catmat-lu-button")].every((e) => e.disabled || e.hasAttribute("disabled"))));
  await env.release(page);
}
// 9. motion: reduced motion stops the loops; off-screen pauses them
{
  const page = await open("state=fast", { width: 430, height: 900 }, { reducedMotion: "reduce" });
  const running = await page.evaluate(() => window.__card.shadowRoot.getAnimations({ subtree: true }).filter((a) => a.playState === "running" && a.effect?.getTiming().iterations === Infinity).length);
  check("reduced motion: no looping animation", running === 0, `${running} running`);
  await env.release(page);
  const p2 = await open("state=fast");
  const live = await p2.evaluate(() => window.__card.shadowRoot.getAnimations({ subtree: true }).filter((a) => a.playState === "running" && a.effect?.getTiming().iterations === Infinity).length);
  check("fast heat: loops run", live > 0, `${live}`);
  await p2.evaluate(() => { document.getElementById("stage").style.marginTop = "3000px"; });
  await p2.waitForTimeout(400);
  check("off-screen: data-paused set", await p2.evaluate(() => window.__card.shadowRoot.querySelector(".card").hasAttribute("data-paused")));
  await env.release(p2);
}
// 10. Celsius home
{
  const page = await open("state=heat&unit=%C2%B0C");
  check("Celsius home shows 40", (await hero(page)) === "40", await hero(page));
  await env.release(page);
}
// 11. controls_ready arming state: live temp stays visible, controls disabled, Retry presses refresh
{
  const page = await open("state=arming&theme=flat-light");
  check("arming shows live target temperature", (await hero(page)) === "104", await hero(page));
  check("arming banner shown", await page.evaluate(() => /Enabling controls/.test(window.__card.shadowRoot.querySelector(".notice.arming")?.textContent ?? "")));
  check("arming disables actuation controls", await page.evaluate(() => [...window.__card.shadowRoot.querySelectorAll(".tile, .power, .dial-controls catmat-lu-button, .timer-control catmat-lu-button")].every((e) => e.disabled || e.hasAttribute("disabled"))));
  await click(page, ".notice.arming .retry");
  await page.waitForTimeout(100);
  const c = await calls(page);
  check("arming Retry calls button.press on refresh", c.length === 1 && c[0].includes("button.press") && c[0].includes("heated_bed_refresh"), c.join(" | "));
  await env.release(page);
}
// 12. cooling status & Auto-off stepper
{
  const page = await open("state=cooling&theme=flat-light");
  const statusText = await page.evaluate(() => window.__card.shadowRoot.querySelector(".status")?.textContent?.trim() ?? "");
  check("cooling shows Cooling status", statusText === "Cooling", statusText);
  await env.release(page);
  const p2 = await open("state=heat");
  const longer = await p2.evaluateHandle(() => window.__card.shadowRoot.querySelector("catmat-lu-button[label='Longer Auto-off']"));
  const b = await longer.boundingBox();
  await p2.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await p2.mouse.down();
  await p2.mouse.up();
  await p2.waitForTimeout(600);
  const c = await calls(p2);
  check("Auto-off stepper sends number.set_value with 9", c.length === 1 && c[0].includes("number.set_value") && c[0].includes('"value":9'), c.join(" | "));
  await env.release(p2);
}
// 13. touch (real touch events through CDP Input.dispatchTouchEvent): drag, pause, lift, cancel, track tap, haptics, no actuation when off/arming
{
  const D = Math.PI / 180;
  const degreeOf = (c) => 159 + (222 * (c - 27)) / 28; // arc angle of a °C value: start 159°, clockwise sweep 222°, 27..55 °C
  const geometry = (page) => page.evaluate(() => {
    const b = window.__card.shadowRoot.querySelector("catmat-dial").shadowRoot.querySelector("svg").getBoundingClientRect();
    const s = Math.min(b.width / 300, b.height / 216);
    return { ox: b.left + (b.width - 300 * s) / 2, oy: b.top + (b.height - 216 * s) / 2, s };
  });
  const onArc = (g, deg, r = 120) => [g.ox + g.s * (150 + r * Math.cos(deg * D)), g.oy + g.s * (148 + r * Math.sin(deg * D))];
  const angleOf = (g, [x, y]) => (Math.atan2((y - g.oy) / g.s - 148, (x - g.ox) / g.s - 150) / D + 360) % 360;
  const gripCenter = async (page) => {
    const b = await (await page.evaluateHandle(() => window.__card.shadowRoot.querySelector("catmat-dial").shadowRoot.querySelector(".grip"))).boundingBox();
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  const touch = (cdp, type, points = []) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points.map(([x, y]) => ({ x, y, id: 0, radiusX: 1, radiusY: 1, force: 1 })) });
  const frame = (page) => page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
  const openTouch = async (query) => {
    const page = await open(query, undefined, { touch: true });
    await page.evaluate(() => {
      window.scrollTo(0, 0);
      window.__haptics = [];
      window.addEventListener("haptic", (e) => window.__haptics.push({ d: e.detail, t: performance.now() }));
    });
    return [page, await env.session(page)];
  };
  const tempOf = (call) => Number(/"temperature":(\d+)/.exec(call ?? "")?.[1]);
  // Drag path from the thumb at 40 °C up over the top (270°) and round to the right (350°), no waiting between moves
  const dragPath = (g, from) => {
    const path = [];
    for (let a = from; a <= 350; a += 2) path.push(onArc(g, a));
    return path;
  };

  {
    const [page, cdp] = await openTouch("state=heat&unit=%C2%B0C");
    try {
      const g = await geometry(page);
      const start = await gripCenter(page);
      const a0 = angleOf(g, start);
      check("thumb sits where 40 °C belongs on the 222° arc", Math.abs(a0 - degreeOf(40)) < 1.5, `${a0.toFixed(2)}° vs ${degreeOf(40).toFixed(2)}°`);
      await touch(cdp, "touchStart", [start]);
      for (const p of dragPath(g, a0)) await touch(cdp, "touchMove", [p]);
      await frame(page);
      let c = await calls(page);
      check("touch drag to top then right sends nothing mid-drag", c.length === 0, c.join(" | "));
      await page.waitForTimeout(600);
      c = await calls(page);
      check("touch drag held still for >450 ms still sends nothing", c.length === 0, c.join(" | "));
      await touch(cdp, "touchEnd");
      await page.waitForTimeout(250);
      c = await calls(page);
      check("touch lift sends exactly one set_temperature near 51 °C", c.length === 1 && c[0].includes("climate.set_temperature") && Math.abs(tempOf(c[0]) - 51) <= 1, c.join(" | "));
      const haptics = await page.evaluate(() => window.__haptics);
      const intervals = haptics.slice(1).map((h, i) => h.t - haptics[i].t);
      check("haptic events are light", haptics.length > 0 && haptics.every((h) => h.d === "light"), JSON.stringify(haptics.map((h) => h.d)));
      check("haptics are spaced out during a sweep", haptics.length > 0 && intervals.every((ms) => ms >= 55), `${haptics.length} ticks`);
    } finally { await env.release(page); }
  }
  {
    const [page, cdp] = await openTouch("state=heat&unit=%C2%B0C");
    try {
      const g = await geometry(page);
      const start = await gripCenter(page);
      const a0 = angleOf(g, start);
      await touch(cdp, "touchStart", [start]);
      for (const p of dragPath(g, a0).slice(0, 20)) await touch(cdp, "touchMove", [p]);
      await page.waitForTimeout(500);
      await touch(cdp, "touchCancel");
      await page.waitForTimeout(700);
      const c = await calls(page);
      check("cancelled touch (pointercancel) sends nothing", c.length === 0, c.join(" | "));
    } finally { await env.release(page); }
  }
  {
    // The thumb follows the finger continuously, not degree by degree: a 0.8° nudge (a tenth of a °C step) moves it ~0.8°.
    const [page, cdp] = await openTouch("state=heat&unit=%C2%B0C");
    try {
      const g = await geometry(page);
      const start = await gripCenter(page);
      const a0 = angleOf(g, start);
      await touch(cdp, "touchStart", [start]);
      await touch(cdp, "touchMove", [onArc(g, a0 + 0.8)]);
      await frame(page);
      const a1 = angleOf(g, await gripCenter(page));
      check("thumb follows a 0.8° drag within 0.4°", Math.abs(a1 - a0 - 0.8) < 0.4, `moved ${(a1 - a0).toFixed(2)}°`);
      await touch(cdp, "touchCancel");
    } finally { await env.release(page); }
  }
  {
    const [page, cdp] = await openTouch("state=heat&unit=%C2%B0C");
    try {
      const g = await geometry(page);
      const p = onArc(g, degreeOf(48));
      await touch(cdp, "touchStart", [p]);
      await touch(cdp, "touchEnd");
      await page.waitForTimeout(700);
      const c = await calls(page);
      check("tap on the track sets that temperature (48 °C) with one call", c.length === 1 && c[0].includes("climate.set_temperature") && Math.abs(tempOf(c[0]) - 48) <= 1, c.join(" | "));
      const haptics = await page.evaluate(() => window.__haptics);
      check("track tap gives a light haptic", haptics.length >= 1 && haptics.every((h) => h.d === "light"), JSON.stringify(haptics.map((h) => h.d)));
    } finally { await env.release(page); }
  }
  {
    const [page, cdp] = await openTouch("state=heat");
    try {
      const g = await geometry(page);
      const x = g.ox + 150 * g.s, y = g.oy + 150 * g.s;
      await page.evaluate(() => { document.getElementById("stage").style.minHeight = "200vh"; });
      await touch(cdp, "touchStart", [[x, y]]);
      for (let i = 1; i <= 6; i++) await touch(cdp, "touchMove", [[x, y - i * 16]]);
      await touch(cdp, "touchEnd");
      await frame(page);
      check("swiping through the mat scrolls without changing temperature", await page.evaluate(() => scrollY > 0) && !(await calls(page)).length);
    } finally { await env.release(page); }
  }
  {
    const [page, cdp] = await openTouch("state=heat&unit=%C2%B0C");
    try {
      const b = await page.locator("catmat-lu-button[label='Raise temperature']").boundingBox();
      const p = [b.x + b.width / 2, b.y + b.height / 2];
      await touch(cdp, "touchStart", [p]);
      await touch(cdp, "touchCancel");
      check("cancelled step leaves target alone", await hero(page) === "40");
      await touch(cdp, "touchStart", [p]);
      await touch(cdp, "touchEnd");
      await page.waitForTimeout(550);
      const c = await calls(page);
      check("one touch on + raises by one step", c.length === 1 && tempOf(c[0]) === 41, c.join(" | "));
    } finally { await env.release(page); }
  }
  for (const state of ["off", "arming"]) {
    const [page, cdp] = await openTouch(`state=${state}&unit=%C2%B0C`);
    try {
      const g = await geometry(page);
      await touch(cdp, "touchStart", [onArc(g, degreeOf(48))]);
      await touch(cdp, "touchEnd");
      await touch(cdp, "touchStart", [onArc(g, degreeOf(40))]);
      for (const p of dragPath(g, degreeOf(40)).slice(0, 25)) await touch(cdp, "touchMove", [p]);
      await touch(cdp, "touchEnd");
      await page.waitForTimeout(700);
      const c = await calls(page);
      check(`${state}: touch tap and drag on the dial actuate nothing`, c.length === 0, c.join(" | "));
    } finally { await env.release(page); }
  }
}
await env.close();
console.log(failed ? `${failed} FAILED` : "all checks passed");
process.exit(failed ? 1 : 0);
