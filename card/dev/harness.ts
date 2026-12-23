// The card's test page: the pretend bed of mat.ts in each situation the card has to show.
// Extra URL parameters: refuse=1 (the bed says no), slow=<ms> (the bed answers late), picture=1 (own picture).
import { mountHarness, type FakeHass } from "lucent-ha/harness";
import "../src/main.ts";
import { COLD, ID, apply, bed, coldBed, dayRows, registry, states, type Bed } from "./mat.ts";

const HOUR = 3_600_000;
const clock = (at: number): string => new Date(at).toTimeString().slice(0, 5);

let spec: Bed;
/** Runs once the card has seen the first state, for what it can only learn by watching. */
let then: (() => void) | undefined;
let pretend: FakeHass;

function send(first = false): void {
  for (const row of states(spec)) {
    const old = pretend.states[row.id];
    if (first) pretend.set(row.id, row.state, row.attributes, { changedAgo: row.ago });
    else if (old?.state !== row.state || JSON.stringify(old.attributes) !== JSON.stringify(row.attributes)) pretend.set(row.id, row.state, row.attributes);
  }
}

const scene = (patch: () => Partial<Bed>, after?: () => void) => (hass: FakeHass): void => {
  spec = bed(patch());
  then = after;
  pretend = hass;
  hass.entities = registry(spec);
  // An administrator of a Home Assistant with the flow editor. FakeHass hands the card only the fields it knows.
  const view = hass.view.bind(hass);
  hass.view = () => Object.assign(view(), { user: { is_admin: true }, panels: { flow: {} } });
  send(true);
};

const on = (patch: Partial<Bed>): Partial<Bed> => ({ power: true, target: 38, measured: 38, remaining: 6.6 * 60, ...patch });
/** Changes the pretend bed and tells the card, as a real state change would. */
const change = (patch: Partial<Bed>): void => {
  Object.assign(spec, patch);
  send();
};

const { hass, card } = mountHarness({
  scenarios: {
    off: scene(() => ({})),
    off_old: scene(() => ({ lookAgo: 58 * 60 })),
    off_unmeasured: scene(() => ({ lookAgo: null, quickLook: "never" })),
    off_soon: scene(() => ({ start: clock(Date.now() + HOUR / 2) })),
    no_schedule: scene(() => ({ schedule: false })),
    starting: scene(() => on({ measured: null, heating: true })),
    warming: scene(() => on({ measured: 29, heating: true })),
    warm: scene(() => on({})),
    cooling: scene(() => on({ target: 33, measured: 40 })),
    fast: scene(() => on({ measured: 39 }), () => {
      apply(spec, "switch", "turn_on", { entity_id: ID.fast });
      change({ measured: 45 });
    }),
    fast_unknown: scene(() => on({ fast: true, target: 55, measured: 47, heating: true })),
    sleep: scene(() => on({ sleep: true, target: 40, measured: 40, hours: 8, remaining: 450 })),
    missed: scene(() => ({ start: clock(Date.now() - HOUR), cut: { at: Date.now() - 2 * HOUR, back: Date.now() - HOUR / 2, restored: true } })),
    reconnecting: scene(() => on({ link: "reconnecting" })),
    no_wifi: scene(() => ({ link: "no_wifi" })),
    no_power: scene(() => ({ link: "no_power" })),
    offline: scene(() => ({ link: "offline" })),
    no_controls: scene(() => on({ measured: 36, link: "no_controls", cut: { at: Date.now() - 7 * HOUR, back: Date.now() - 5.5 * HOUR, restored: true } })),
    enabling: scene(() => ({ link: "enabling" })),
    old: scene(() => on({ old: true })),
    cold_on: scene(() => ({ room: 22.8, cold: coldBed({ lastAgo: 12 * 3600 }) })),
    cold_off: scene(() => ({ room: 22.8, cold: coldBed({ on: false, lastAgo: 12 * 3600 }) })),
    cold_running: scene(() => on({ measured: 31, heating: true, hours: 2, remaining: 120, cold: coldBed({ lastAgo: 0 }) })),
    cold_never: scene(() => ({ lookAgo: null, quickLook: "never", cold: coldBed() })),
    cold_missing: scene(() => ({ cold: coldBed({ lost: true }) })),
  },
  create(fake, params) {
    fake.serviceDelay = Number(params.get("slow") ?? 250);
    fake.onService = (call) => {
      if (params.get("refuse")) throw new Error("The bed did not take the command");
      apply(spec, call.domain, call.service, call.data);
      send();
    };
    fake.onWS = (message) => {
      if (message.type !== "history/history_during_period") throw new Error(`no answer for ${message.type}`);
      return dayRows(spec, Date.now());
    };
    const element = document.createElement("catmat-card") as HTMLElement & { setConfig(config: object): void; updateComplete: Promise<unknown> };
    let image: string | undefined;
    if (params.get("picture")) {
      const canvas = document.createElement("canvas");
      canvas.width = 400;
      canvas.height = 260;
      const context = canvas.getContext("2d")!;
      context.fillStyle = "#8d949c";
      context.beginPath();
      context.ellipse(200, 130, 190, 120, 0, 0, 2 * Math.PI);
      context.fill();
      image = canvas.toDataURL("image/webp");
    }
    element.setConfig({ type: "custom:catmat-card", entity: ID.climate, ...(image ? { image } : {}), ...(spec.cold ? { too_cold: COLD } : {}) });
    if (then) setTimeout(then);
    return element;
  },
});

Object.assign(window, { __catmat: { hass, card, change, apply: (domain: string, service: string, data: Record<string, unknown>) => { apply(spec, domain, service, data); send(); }, spec: () => spec } });
