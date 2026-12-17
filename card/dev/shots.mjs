/** Screenshots the card across themes, widths and states into card/shots/ (git-ignored): node dev/shots.mjs [filter].
 * Also prints layout checks: horizontal overflow and overlapping text. Uses the headless Chromium shell that Playwright installed,
 * or the shared preview tab of the browser at CATMAT_CDP (see browser.mjs). */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { connect } from "./browser.mjs";

const OUT = process.env.CATMAT_SHOTS ?? new URL("../shots/", import.meta.url).pathname;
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
  // Narrowest supported width: normal and 200 % text.
  for (const state of ["heat", "arming", "offline"]) jobs.push({ theme, w: 320, state });
  for (const state of ["heat", "arming", "offline"]) jobs.push({ theme, w: 320, state, text: 2 });
}

const env = await connect();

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
  const errors = [];
  const page = await env.open(`theme=${job.theme}&state=${job.state}&w=${job.w}${job.text ? "&text=2" : ""}`, { viewport: { width: job.w, height: 900 }, dsf: 2, onError: (t) => errors.push(t) });
  await page.waitForTimeout(500);
  if (job.sheet) {
    await page.evaluate(() => window.__card.shadowRoot.querySelector("catmat-lu-button[label='Mat settings']").click());
    await page.waitForTimeout(700);
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const overlaps = await page.evaluate(OVERLAP, !!job.sheet);
  const path = join(OUT, `${name}.png`);
  if (job.sheet) await page.screenshot({ path });
  else await page.locator("#stage").screenshot({ path });
  if (overflow > 0 || overlaps.length || errors.length) { failures++; console.log(name, { overflow, overlaps, errors }); }
  await env.release(page);
}
await env.close();
console.log(failures ? `${failures} job(s) with findings` : "layout checks clean");
if (failures) process.exitCode = 1;
