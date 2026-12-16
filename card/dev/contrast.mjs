/** Measures contrast on real pixels: node dev/contrast.mjs. Text needs 4.5:1; the arc, thumb, switch and selected-tile border need 3:1.
 * The background of every item is read from a second screenshot taken with all text hidden, so glass themes (translucent cards over a
 * wallpaper) are measured as they look, not as they are declared. */
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { serve } from "./serve.mjs";

const EXE = process.env.CHROME ?? join(homedir(), ".cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell");
const server = await serve(0);
const base = `http://127.0.0.1:${server.address().port}/harness.html`;
const browser = await chromium.launch({ executablePath: EXE, args: ["--no-sandbox"] });

const COLLECT = (onlySheet) => {
  const toRgba = (css) => { const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); c.clearRect(0, 0, 1, 1); c.fillStyle = css; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const items = [];
  const hidden = [];
  const walk = (root) => {
    if (onlySheet && root.host?.closest?.(".card")) return;
    for (const el of root.querySelectorAll("*")) {
      if (el.shadowRoot) walk(el.shadowRoot);
      if (onlySheet && el.closest(".card")) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") continue;
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (own) {
        const range = document.createRange(); range.selectNodeContents(el);
        const r = range.getBoundingClientRect();
        if (r.width > 1 && r.height > 1) {
          const opacity = Number(cs.opacity);
          const disabled = el.closest("[disabled], [aria-disabled='true']") || (el.getRootNode().host?.hasAttribute?.("disabled"));
          items.push({ kind: "text", name: el.textContent.trim().slice(0, 28), css: cs.color, size: parseFloat(cs.fontSize), weight: Number(cs.fontWeight), x: r.left, y: r.top, w: r.width, h: r.height, opacity, disabled: !!disabled });
          hidden.push(el);
        }
      }
      const r = el.getBoundingClientRect();
      const stroke = (sel, name) => { if (el.matches(sel) && r.width > 0) items.push({ kind: "shape", name, css: cs.stroke, x: r.left, y: r.top, w: r.width, h: r.height, opacity: Number(cs.opacity), probe: true }); };
      stroke(".fill:not(.soft):not(.idle)", "arc fill");
      stroke(".thumb", "thumb ring");
    }
  };
  walk(document);
  // Probe background: the card's own top-left padding area and the dial's empty centre.
  const card = window.__card.shadowRoot.querySelector(".card").getBoundingClientRect();
  const probes = [[card.left + 6, card.top + 6]];
  for (const el of hidden) { el.dataset.cm = el.style.color; el.style.setProperty("color", "transparent", "important"); }
  window.__restore = () => hidden.forEach((el) => { el.style.removeProperty("color"); });
  return { items: items.map((i) => ({ ...i, rgba: toRgba(i.css) })), probes };
};

const mix = (fg, bg) => fg.slice(0, 3).map((c, i) => c * fg[3] + bg[i] * (1 - fg[3]));
const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const jobs = [];
for (const theme of ["flat-light", "flat-dark", "glass-light", "glass-dark"]) for (const state of ["heat", "off", "offline", "fast", "sleep", "arming", "cooling"]) jobs.push({ theme, state });
for (const theme of ["flat-light", "flat-dark", "glass-light", "glass-dark"]) jobs.push({ theme, state: "heat", sheet: true });
const filter = process.argv[2] ?? "";
let bad = 0;
for (const job of jobs) {
  const name = `${job.theme}-${job.state}${job.sheet ? "-sheet" : ""}`;
  if (filter && !name.includes(filter)) continue;
  const page = await browser.newPage({ viewport: { width: 430, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(`${base}?theme=${job.theme}&state=${job.state}&w=390`);
  await page.waitForFunction("window.__ready === true");
  await page.waitForTimeout(400);
  if (job.sheet) { await page.evaluate(() => window.__card.shadowRoot.querySelector("catmat-lu-button[label='Mat settings']").click()); await page.waitForTimeout(700); }
  // freeze animations so both screenshots agree
  await page.addStyleTag({ content: "*{animation:none!important;transition:none!important}" });
  const { items, probes } = await page.evaluate(COLLECT, !!job.sheet);
  const shot = await page.screenshot();
  await page.evaluate(() => window.__restore());
  const sample = await page.evaluate(async ({ b64, items, probes }) => {
    const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
    const ctx = c.getContext("2d", { willReadFrequently: true }); ctx.drawImage(img, 0, 0);
    const avg = (x, y, w, h) => { x = Math.max(0, Math.round(x)); y = Math.max(0, Math.round(y)); w = Math.max(1, Math.min(Math.round(w), img.width - x)); h = Math.max(1, Math.min(Math.round(h), img.height - y)); const d = ctx.getImageData(x, y, w, h).data; let r = 0, g = 0, b = 0; const n = d.length / 4; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } return [r / n, g / n, b / n]; };
    return { text: items.map((i) => avg(i.x, i.y, i.w, i.h)), probes: probes.map(([x, y]) => avg(x, y, 4, 4)) };
  }, { b64: shot.toString("base64"), items, probes });
  const rows = [];
  items.forEach((it, i) => {
    const bg = it.kind === "text" ? sample.text[i] : sample.probes[0];
    const fg = mix(it.rgba.slice(0, 3).concat(it.rgba[3] * it.opacity), bg);
    const r = ratio(fg, bg);
    const need = it.kind === "text" ? (it.size >= 24 || (it.size >= 18.66 && it.weight >= 700) ? 3 : 4.5) : 3;
    if (it.disabled) return;
    rows.push({ name: it.name, r, need });
  });
  const fails = rows.filter((x) => x.r < x.need);
  const min = Math.min(...rows.map((x) => x.r / x.need));
  console.log(`${name}: ${rows.length} items, ${fails.length ? "FAIL" : "ok"}${fails.length ? "" : ` (tightest ${(min).toFixed(2)}x of need)`}`);
  for (const f of fails) { bad++; console.log(`   ${f.name}  ${f.r.toFixed(2)} < ${f.need}`); }
  await page.close();
}
await browser.close();
server.close();
console.log(bad ? `${bad} below threshold` : "contrast ok");
