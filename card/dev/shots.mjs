/** Screenshots the card across themes, widths and states into card/shots/ (git-ignored): node dev/shots.mjs [filter].
 * Also prints layout checks: horizontal overflow and overlapping text. Uses the headless Chromium shell that Playwright installed. */
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { serve } from "./serve.mjs";

const EXE = process.env.CHROME ?? join(homedir(), ".cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell");
const OUT = new URL("../shots/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const filter = process.argv[2] ?? "";

const themes = ["flat-light", "flat-dark", "glass-light", "glass-dark"];
const jobs = [];
for (const theme of themes) {
  for (const w of [390, 1000]) {
    for (const state of ["heat", "off", "fast", "sleep", "offline", "cold", "arming", "cooling"]) jobs.push({ theme, w, state });
    jobs.push({ theme, w, state: "heat", sheet: true });
  }
}

for (const theme of ["flat-light", "glass-dark"]) {
  for (const w of [360, 520, 768]) {
    for (const state of ["heat", "arming"]) jobs.push({ theme, w, state });
  }
  jobs.push({ theme, w: 390, state: "arming", sheet: true });
  for (const state of ["heat", "arming", "offline"]) jobs.push({ theme, w: 390, state, text: 2 });
  for (const state of ["heat", "offline"]) jobs.push({ theme, w: 390, state, text: 2, sheet: true });
}

const server = await serve(0);
const base = `http://127.0.0.1:${server.address().port}/harness.html`;
const browser = await chromium.launch({ executablePath: EXE, args: ["--no-sandbox"] });

const OVERLAP = (onlySheet) => {
  // Every text run in the card (through shadow roots) against every other: none may overlap.
  const boxes = [];
  const walk = (root) => {
    if (onlySheet && root.host?.closest?.(".card")) return;
    for (const el of root.querySelectorAll("*")) {
      if (el.shadowRoot) walk(el.shadowRoot);
      if (onlySheet && el.closest(".card")) continue;
      for (const node of el.childNodes) {
        if (node.nodeType !== 3 || !node.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) if (r.width > 1 && r.height > 1) boxes.push({ t: node.textContent.trim().slice(0, 24), l: r.left, r: r.right, tp: r.top, b: r.bottom });
      }
    }
  };
  walk(document);
  const bad = [];
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l), oy = Math.min(a.b, b.b) - Math.max(a.tp, b.tp);
    if (ox > 1.5 && oy > 3) bad.push(`${a.t} / ${b.t}`);
  }
  return bad;
};

let failures = 0;
for (const job of jobs) {
  const name = `${job.theme}-${job.w}-${job.state}${job.sheet ? "-sheet" : ""}${job.text ? "-text200" : ""}`;
  if (filter && !name.includes(filter)) continue;
  const page = await browser.newPage({ viewport: { width: Math.max(job.w, 360), height: 900 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errors.push(m.text()); });
  await page.goto(`${base}?theme=${job.theme}&state=${job.state}&w=${job.w}${job.text ? "&text=2" : ""}`);
  await page.waitForFunction("window.__ready === true");
  await page.waitForTimeout(500);
  if (job.sheet) {
    await page.evaluate(() => window.__card.shadowRoot.querySelector("catmat-lu-button[label='Mat settings']").click());
    await page.waitForTimeout(700);
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const overlaps = await page.evaluate(OVERLAP, !!job.sheet);
  if (job.sheet) await page.screenshot({ path: `${OUT}${name}.png` });
  else await (await page.$("#stage")).screenshot({ path: `${OUT}${name}.png` });
  if (overflow > 0 || overlaps.length || errors.length) { failures++; console.log(name, { overflow, overlaps, errors }); }
  await page.close();
}
await browser.close();
server.close();
console.log(failures ? `${failures} job(s) with findings` : "layout checks clean");
