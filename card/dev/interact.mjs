/** Behaviour checks in a real browser against the mock mat: node dev/interact.mjs. Prints PASS/FAIL per check, exits 1 on any FAIL. */
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { serve } from "./serve.mjs";

const EXE = process.env.CHROME ?? join(homedir(), ".cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell");
const server = await serve(0);
const base = `http://127.0.0.1:${server.address().port}/harness.html`;
const browser = await chromium.launch({ executablePath: EXE, args: ["--no-sandbox"] });
let failed = 0;
const check = (name, ok, extra = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"} ${name}${extra ? ` (${extra})` : ""}`); };

async function open(query = "", viewport = { width: 430, height: 900 }, options = {}) {
  const page = await browser.newPage({ viewport, ...options });
  await page.goto(`${base}?${query}`);
  await page.waitForFunction("window.__ready === true");
  await page.waitForTimeout(300);
  return page;
}
const hero = (page) => page.evaluate(() => window.__card.shadowRoot.querySelector("catmat-dial").shadowRoot.querySelector(".digits").textContent);
const calls = (page) => page.evaluate(() => window.__mock.calls.map((c) => `${c.domain}.${c.service} ${JSON.stringify(c.data)}`));
const click = (page, sel) => page.evaluate((s) => window.__card.shadowRoot.querySelector(s).click(), sel);

// 1. + step: shown at once, one call after the debounce, state settles after the echo
{
  const page = await open("state=heat&theme=flat-light");
  const t0 = Date.now();
  const plus = await page.evaluateHandle(() => window.__card.shadowRoot.querySelector("catmat-lu-button[label='Raise temperature']"));
  const box = await plus.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForFunction(() => window.__card.shadowRoot.querySelector("catmat-dial").shadowRoot.querySelector(".digits").textContent === "106");
  check("plus shows 106°F at once", Date.now() - t0 < 400, `${Date.now() - t0} ms`);
  await page.waitForTimeout(500);
  check("sending glyph while waiting for the mat", await page.evaluate(() => !!window.__card.shadowRoot.querySelector(".sending")) === true);
  await page.waitForTimeout(100);
  const c = await calls(page);
  check("one set_temperature call with 106 (°F)", c.length === 1 && c[0].includes("climate.set_temperature") && c[0].includes('"temperature":106'), c.join(" | "));
  await page.waitForTimeout(1100);
  check("echo clears sending", await page.evaluate(() => !window.__card.shadowRoot.querySelector(".sending")));
  check("hero still 106 after echo", (await hero(page)) === "106");
  await page.close();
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
  await page.close();
}
// 3. drag the thumb along the arc to the far end
{
  const page = await open("state=heat");
  const grip = await page.evaluateHandle(() => window.__card.shadowRoot.querySelector("catmat-dial").shadowRoot.querySelector(".grip"));
  const g = await grip.boundingBox();
  const svg = await page.evaluateHandle(() => window.__card.shadowRoot.querySelector("catmat-dial").shadowRoot.querySelector("svg"));
  const s = await svg.boundingBox();
  const at = (x, y) => [s.x + (x / 240) * s.width, s.y + (y / 182) * s.height];
  await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2);
  await page.mouse.down();
  for (const [x, y] of [[120, 24], [190, 70], [214, 130], [200, 175], [120, 200], [40, 175]]) { await page.mouse.move(...at(x, y), { steps: 4 }); }
  await page.mouse.up();
  await page.waitForTimeout(150);
  const c = await calls(page);
  check("drag commits immediately on release with one call", c.length === 1, c.join(" | "));
  check("dragging through the gap ends at the nearer end (55 °C = 131 °F)", c[0]?.includes('"temperature":131'), c[0]);
  await page.close();
}
// 4. keyboard on the thumb
{
  const page = await open("state=heat");
  await page.evaluate(() => window.__card.shadowRoot.querySelector("catmat-dial").shadowRoot.querySelector(".grip").focus());
  await page.keyboard.press("PageUp");
  await page.waitForTimeout(600);
  const c = await calls(page);
  check("PageUp raises by 5 °C (45 °C = 113 °F)", c.length === 1 && c[0].includes('"temperature":113'), c.join(" | "));
  await page.close();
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
  await page.close();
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
  await page.close();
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
  await page.close();
}
// 8. offline: no values, controls disabled
{
  const page = await open("state=offline");
  check("offline hero is a dash", (await hero(page)) === "–");
  check("offline controls disabled", await page.evaluate(() => [...window.__card.shadowRoot.querySelectorAll(".tile, .power, .dial-controls catmat-lu-button")].every((e) => e.disabled || e.hasAttribute("disabled"))));
  await page.close();
}
// 9. motion: reduced motion stops the loops; off-screen pauses them
{
  const page = await open("state=fast", { width: 430, height: 900 }, { reducedMotion: "reduce" });
  const running = await page.evaluate(() => window.__card.shadowRoot.getAnimations({ subtree: true }).filter((a) => a.playState === "running" && a.effect?.getTiming().iterations === Infinity).length);
  check("reduced motion: no looping animation", running === 0, `${running} running`);
  await page.close();
  const p2 = await open("state=fast");
  const live = await p2.evaluate(() => window.__card.shadowRoot.getAnimations({ subtree: true }).filter((a) => a.playState === "running" && a.effect?.getTiming().iterations === Infinity).length);
  check("fast heat: loops run", live > 0, `${live}`);
  await p2.evaluate(() => { document.getElementById("stage").style.marginTop = "3000px"; });
  await p2.waitForTimeout(400);
  check("off-screen: data-paused set", await p2.evaluate(() => window.__card.shadowRoot.querySelector(".card").hasAttribute("data-paused")));
  await p2.close();
}
// 10. Celsius home
{
  const page = await open("state=heat&unit=%C2%B0C");
  check("Celsius home shows 40", (await hero(page)) === "40", await hero(page));
  await page.close();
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
  await page.close();
}
// 12. cooling status & Auto-off stepper
{
  const page = await open("state=cooling&theme=flat-light");
  const statusText = await page.evaluate(() => window.__card.shadowRoot.querySelector(".status")?.textContent?.trim() ?? "");
  check("cooling shows Cooling status", statusText === "Cooling", statusText);
  await page.close();
  const p2 = await open("state=heat");
  const longer = await p2.evaluateHandle(() => window.__card.shadowRoot.querySelector("catmat-lu-button[label='Longer Auto-off']"));
  const b = await longer.boundingBox();
  await p2.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await p2.mouse.down();
  await p2.mouse.up();
  await p2.waitForTimeout(600);
  const c = await calls(p2);
  check("Auto-off stepper sends number.set_value with 9", c.length === 1 && c[0].includes("number.set_value") && c[0].includes('"value":9'), c.join(" | "));
  await p2.close();
}
await browser.close();
server.close();
console.log(failed ? `${failed} FAILED` : "all checks passed");
process.exit(failed ? 1 : 0);
