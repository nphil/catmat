/** Shared browser access for the dev scripts (interact, shots, contrast).
 * Default: serve dev/ on a free port and launch Playwright's headless Chromium shell, one fresh page per `open`.
 * CATMAT_CDP=<cdp url> (e.g. http://127.0.0.1:9222): attach to that already-running browser and reuse its one preview tab
 * (http://127.0.0.1:4190/harness.html). Nothing is launched, no page or context is created, and `close` only disconnects: the tab,
 * context and browser stay the user's. Each `open` borrows the tab with a lease (viewport/touch/media overrides, error listeners)
 * that `release` undoes completely. One lease at a time. */
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { serve } from "./serve.mjs";

const EXE = process.env.CHROME ?? join(homedir(), ".cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell");
const PREVIEW = "http://127.0.0.1:4190/harness.html";

export async function connect() {
  const cdpUrl = process.env.CATMAT_CDP;
  const leases = new WeakMap();
  let server = null;
  let browser;
  let tab = null;
  let leased = false;
  let base = PREVIEW;

  if (cdpUrl) {
    browser = await chromium.connectOverCDP(cdpUrl);
    tab = browser.contexts().flatMap((c) => c.pages()).find((p) => p.url().startsWith(PREVIEW)) ?? null;
    if (!tab) {
      await browser.close(); // CDP: disconnects only
      throw new Error(`CATMAT_CDP: no open tab at ${PREVIEW}; open it in that browser first (this script never opens one)`);
    }
  } else {
    server = await serve(0);
    base = `http://127.0.0.1:${server.address().port}/harness.html`;
    browser = await chromium.launch({ executablePath: EXE, args: ["--no-sandbox"] });
  }

  /** `viewport` {width,height}; `dsf` device scale factor; `reducedMotion` bool; `touch` enables touch emulation;
   * `onError(text)` receives page errors and console errors/warnings. Resolves once the harness reports `__ready`. */
  async function open(query = "", { viewport = { width: 430, height: 900 }, dsf = 1, reducedMotion = false, touch = false, onError = null } = {}) {
    let page;
    const lease = { session: null, handlers: [], cdp: !!cdpUrl };
    if (cdpUrl) {
      if (leased) throw new Error("the shared preview tab is already in use; release it first");
      leased = true;
      page = tab;
      lease.session = await page.context().newCDPSession(page);
      await lease.session.send("Emulation.setDeviceMetricsOverride", { width: viewport.width, height: viewport.height, deviceScaleFactor: dsf, mobile: false });
      if (touch) await lease.session.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
      if (reducedMotion) await page.emulateMedia({ reducedMotion: "reduce" });
    } else {
      page = await browser.newPage({ viewport, deviceScaleFactor: dsf, hasTouch: touch, ...(reducedMotion ? { reducedMotion: "reduce" } : {}) });
    }
    leases.set(page, lease);
    if (onError) {
      const handlers = [["pageerror", (e) => onError(String(e))], ["console", (m) => { if (m.type() === "error" || m.type() === "warning") onError(m.text()); }]];
      for (const [event, fn] of handlers) page.on(event, fn);
      lease.handlers = handlers;
    }
    await page.goto(`${base}?${query}`);
    await page.waitForFunction("window.__ready === true");
    return page;
  }

  /** A raw CDP session on the page (for Input.dispatchTouchEvent etc.); closed with the lease. */
  async function session(page) {
    const lease = leases.get(page);
    lease.session ??= await page.context().newCDPSession(page);
    return lease.session;
  }

  async function release(page) {
    const lease = leases.get(page);
    if (!lease) return;
    leases.delete(page);
    for (const [event, fn] of lease.handlers) page.off(event, fn);
    if (lease.cdp) {
      await lease.session?.detach().catch(() => {}); // drops its viewport and touch overrides
      await page.emulateMedia({ reducedMotion: null }).catch(() => {});
      leased = false;
    } else {
      await page.close();
    }
  }

  async function close() {
    if (cdpUrl) {
      if (leased) await release(tab);
      await tab.goto(PREVIEW).catch(() => {}); // leave the shared tab on the plain harness
    }
    await browser.close(); // CDP: disconnects only, never closes the user's browser
    server?.close();
  }

  return { base, cdp: !!cdpUrl, open, release, session, close };
}
