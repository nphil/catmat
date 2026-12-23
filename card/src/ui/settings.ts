// The settings sheet: Schedule, Too cold (when the card has it), Sleep temperatures and the bed itself. The tabs
// stay under the finger (all panels share one cell, so the sheet keeps its height).
import { css, html, nothing } from "lit";
import { live } from "lit/directives/live.js";
import { COLD_NUMBERS, type Cold, type ColdNumber } from "../core/cold.ts";
import { fromC, tempText } from "../core/hass.ts";
import { HOURS_MAX, HOURS_MIN, MIN_C, STAGE_MAX_C, type Mat } from "../core/mat.ts";
import { coldLine, connectionText, powerCutText, scheduleSentence } from "../core/words.ts";
import type { Controller } from "./controller.ts";

export type Tab = "schedule" | "cold" | "sleep" | "bed";

const TABS = [{ value: "schedule", label: "Schedule" }, { value: "sleep", label: "Sleep" }, { value: "bed", label: "Bed" }];
const COLD_TABS = [TABS[0]!, { value: "cold", label: "Too cold" }, ...TABS.slice(1)];
const COLD_LABELS: Record<ColdNumber, string> = { below: "Too cold is below", temperature: "Warm to", hours: "For" };
const STEPS = ["First hour", "Step 2", "Step 3", "Step 4"];
const MINUS = "M19,13H5V11H19V13Z", PLUS = "M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z";
const LOOKS = [{ value: "never", label: "Never" }, { value: "5_min", label: "5" }, { value: "10_min", label: "10" }, { value: "30_min", label: "30" }, { value: "60_min", label: "60 min" }];
const value = (event: Event): string => (event as CustomEvent<{ value: string }>).detail.value;

function schedulePanel(ctl: Controller, mat: Mat) {
  const { ops, hass } = ctl;
  const schedule = {
    on: ctl.shown("schedule", mat.schedule.on),
    start: ctl.shown("start", mat.schedule.start),
    hours: ctl.shown("duration", mat.schedule.hours),
    repeat: ctl.shown("repeat", mat.schedule.repeat),
  };
  const locked = !mat.usable;
  return html`
    <catmat-lu-setting heading="Use the schedule" ?busy=${ops.pending("schedule")} error=${ops.error("schedule")}>
      <catmat-lu-switch label="Use the schedule" .checked=${live(schedule.on)} ?busy=${ops.pending("schedule")} ?disabled=${locked}
        @lu-change=${(event: CustomEvent<{ value: boolean }>) => ctl.schedule(event.detail.value)}></catmat-lu-switch>
    </catmat-lu-setting>
    <catmat-lu-setting heading="Starts at" ?busy=${ops.pending("start")} error=${ops.error("start")}>
      <input type="time" aria-label="Start time" .value=${live(schedule.start ?? "")} ?disabled=${locked}
        @change=${(event: Event) => { const time = (event.target as HTMLInputElement).value; if (time) ctl.start(time); }} />
    </catmat-lu-setting>
    <catmat-lu-stepper label="Runs for" unit="h" .value=${live(schedule.hours ?? 8)} min=${HOURS_MIN} max=${HOURS_MAX} ?disabled=${locked} error=${ops.error("duration")}
      @lu-change=${(event: CustomEvent<{ value: number }>) => ctl.duration(event.detail.value)}></catmat-lu-stepper>
    <catmat-lu-setting heading="Repeat" ?busy=${ops.pending("repeat")} error=${ops.error("repeat")}>
      <catmat-lu-choice label="Repeat" .options=${[{ value: "daily", label: "Every day" }, { value: "once", label: "Once" }]} .value=${live(schedule.repeat ?? "")}
        ?disabled=${locked} @lu-change=${(event: Event) => ctl.repeat(value(event))}></catmat-lu-choice>
    </catmat-lu-setting>
    <p class="sentence">${mat.reachable ? scheduleSentence(hass, schedule) : "The bed is out of reach, so its schedule cannot be read"}</p>`;
}

function sleepPanel(ctl: Controller, mat: Mat) {
  const stages = mat.stages.map((stage, i) => ctl.shown(`stage${i}`, stage));
  const height = (celsius: number | null): number => (celsius === null ? 40 : 25 + (75 * (celsius - MIN_C)) / (STAGE_MAX_C - MIN_C));
  return html`
    <p class="intro">Sleep starts warm, steps down and turns off after 8 hours.</p>
    <div class="stairs" aria-hidden="true">
      ${stages.map((celsius, i) => html`<div><span>${celsius === null ? "–" : tempText(celsius, mat.unit)}</span><i style=${`height:${height(celsius)}%`}></i><small>${i + 1}</small></div>`)}
    </div>
    ${stages.map((celsius, i) => {
      const step = (by: number) => celsius !== null && ctl.stage(i, celsius + by);
      const locked = !mat.usable || celsius === null;
      return html`<catmat-lu-setting heading=${STEPS[i]!} ?busy=${ctl.ops.pending(`stage${i}`)} error=${ctl.ops.error(`stage${i}`)}>
        <span class="temp-row">
          <catmat-lu-button icon-only icon=${MINUS} label=${`Lower ${STEPS[i]}`} ?disabled=${locked || celsius! <= MIN_C} @click=${() => step(-1)}></catmat-lu-button>
          <output>${celsius === null ? "–" : `${fromC(celsius, mat.unit)}${mat.unit}`}</output>
          <catmat-lu-button icon-only icon=${PLUS} label=${`Raise ${STEPS[i]}`} ?disabled=${locked || celsius! >= STAGE_MAX_C} @click=${() => step(1)}></catmat-lu-button>
        </span>
      </catmat-lu-setting>`;
    })}`;
}

/** How often the bed is read while off; `heading` and `detail` say why it is asked here. */
function lookSetting(ctl: Controller, mat: Mat, heading: string, detail: string) {
  if (!ctl.roles.quickLook) return nothing;
  return html`<catmat-lu-setting stack heading=${heading} detail=${detail}
    ?busy=${ctl.ops.pending("quickLook")} error=${ctl.ops.error("quickLook")}>
    <catmat-lu-choice label="Measure while off, every so many minutes" .options=${LOOKS} .value=${live(ctl.shown("quickLook", mat.quickLook) ?? "")}
      ?disabled=${!mat.usable} @lu-change=${(event: Event) => ctl.quickLook(value(event))}></catmat-lu-choice>
  </catmat-lu-setting>`;
}

/** Moves to another Home Assistant page, the way its own links do. */
function navigate(path: string): void {
  history.pushState(null, "", path);
  window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
}

function coldPanel(ctl: Controller, mat: Mat, cold: Cold, leave: (path: string) => void) {
  const { coldOps, hass } = ctl;
  const on = coldOps.shown("on", cold.on);
  const flow = Boolean(hass.panels?.flow);
  const path = flow ? "/flow" : cold.id === null ? null : `/config/automation/edit/${encodeURIComponent(cold.id)}`;
  return html`
    ${cold.lost.length ? html`<p class="sentence">Missing or unavailable: ${cold.lost.map((lost) => lost.entity).join(", ")}</p>` : nothing}
    ${ctl.shown("quickLook", mat.quickLook) === "never"
      ? lookSetting(ctl, mat, "Turn on “Measure while off”", "The bed is never measured while off, so it cannot tell when it is too cold")
      : nothing}
    ${on === null ? nothing : html`<catmat-lu-setting heading="Warm it up when it gets too cold" ?busy=${coldOps.pending("on")} error=${coldOps.error("on")}>
      <catmat-lu-switch label="Warm it up when it gets too cold" .checked=${live(on)} ?busy=${coldOps.pending("on")}
        @lu-change=${(event: CustomEvent<{ value: boolean }>) => ctl.coldSwitch(event.detail.value)}></catmat-lu-switch>
    </catmat-lu-setting>`}
    ${COLD_NUMBERS.map((part) => {
      const helper = cold[part];
      return helper === null ? nothing : html`<catmat-lu-stepper label=${COLD_LABELS[part]} unit=${helper.unit || (part === "hours" ? "h" : mat.unit)}
        min=${helper.min} max=${helper.max} step=${helper.step} .value=${live(coldOps.shown(part, helper.value))} error=${coldOps.error(part)}
        @lu-change=${(event: CustomEvent<{ value: number }>) => ctl.coldNumber(part, event.detail.value)}></catmat-lu-stepper>`;
    })}
    <p class="intro">${coldLine(hass, mat, cold.lastAt, Date.now())}</p>
    ${hass.user?.is_admin && path !== null
      ? html`<catmat-lu-button class="edit" kind="quiet" icon="mdi:open-in-new" @click=${() => leave(path)}>${flow ? "Open Flow" : "Open the automation"}</catmat-lu-button>`
      : nothing}`;
}

function bedPanel(ctl: Controller, mat: Mat) {
  const unit = ctl.shown("unit", mat.displayUnit);
  return html`
    ${lookSetting(ctl, mat, "Measure while off", "Switches the bed on for two seconds to read it")}
    ${ctl.roles.unit ? html`<catmat-lu-setting heading="Its own display" ?busy=${ctl.ops.pending("unit")} error=${ctl.ops.error("unit")}>
      <catmat-lu-choice class="units" label="Unit on the bed's display" .options=${[{ value: "°F", label: "°F" }, { value: "°C", label: "°C" }]} .value=${live(unit ?? "")}
        ?disabled=${!mat.usable} @lu-change=${(event: Event) => ctl.displayUnit(value(event) as "°C" | "°F")}></catmat-lu-choice>
    </catmat-lu-setting>` : nothing}
    <catmat-lu-setting heading="Connection" detail=${connectionText(mat.link)}></catmat-lu-setting>
    ${ctl.roles.powerCut ? html`<catmat-lu-setting heading="Last power cut" detail=${powerCutText(ctl.hass, mat.powerCut, Date.now())}></catmat-lu-setting>` : nothing}
    ${ctl.roles.refresh ? html`
      <catmat-lu-button class="check" fill icon="mdi:refresh" ?loading=${ctl.ops.pending("refresh")} @click=${() => ctl.refresh()}>Check now</catmat-lu-button>
      ${ctl.ops.error("refresh") ? html`<p class="error" role="alert">${ctl.ops.error("refresh")}</p>` : nothing}` : nothing}`;
}

export function settingsSheet(ctl: Controller, mat: Mat, open: boolean, wanted: Tab, pick: (tab: Tab) => void, close: () => void) {
  const { cold } = ctl;
  const tab = wanted === "cold" && !cold ? "schedule" : wanted;
  const leave = (path: string): void => { close(); navigate(path); };
  const panel = (name: Tab, body: () => unknown) =>
    html`<div class="panel" role="tabpanel" data-tab=${name} ?inert=${tab !== name} ?data-off=${tab !== name}>${open ? body() : nothing}</div>`;
  return html`<catmat-lu-sheet engine="native" .history=${false} .open=${open} heading="Bed settings"
    @lu-close=${(event: Event) => { event.stopPropagation(); close(); }}>
    <div class="settings">
      <catmat-lu-choice as="tab" label="Settings" .options=${cold ? COLD_TABS : TABS} .value=${tab} @lu-change=${(event: Event) => { event.stopPropagation(); pick(value(event) as Tab); }}></catmat-lu-choice>
      <div class="panels">
        ${panel("schedule", () => schedulePanel(ctl, mat))}
        ${cold ? panel("cold", () => coldPanel(ctl, mat, cold, leave)) : nothing}
        ${panel("sleep", () => sleepPanel(ctl, mat))}
        ${panel("bed", () => bedPanel(ctl, mat))}
      </div>
    </div>
  </catmat-lu-sheet>`;
}

export const settingsStyles = css`
  .units { min-width: 112px; }
  .settings { display: grid; gap: var(--lu-space-4); color: var(--lu-ink); font-family: var(--lu-font); }
  .panels { display: grid; }
  .panel { grid-area: 1 / 1; display: flex; flex-direction: column; gap: var(--lu-space-3); min-width: 0; }
  .panel[data-off] { visibility: hidden; }
  input[type="time"] { min-height: var(--lu-target); box-sizing: border-box; padding: 0 var(--lu-space-3); border: 1px solid var(--lu-edge); border-radius: var(--lu-radius-control); background: var(--lu-tile); color: var(--lu-ink); font: inherit; font-size: var(--lu-type-body); }
  .sentence, .intro { margin: 0; font-size: var(--lu-type-label); line-height: 1.45; color: var(--lu-ink-2); }
  .sentence { color: var(--lu-ink); }
  .stairs { display: grid; grid-template-columns: repeat(4, 1fr); align-items: end; gap: var(--lu-space-2); height: 128px; font-variant-numeric: tabular-nums; font-size: var(--lu-type-label); }
  .stairs div { display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 2px; height: 100%; min-width: 0; }
  .stairs i { width: 100%; max-height: calc(100% - 3.2em); border-radius: var(--lu-radius-control) var(--lu-radius-control) 0 0; background: color-mix(in srgb, var(--catmat-heat) 45%, transparent); border-top: 3px solid var(--catmat-heat); box-sizing: border-box; }
  .stairs small { font-size: var(--lu-type-caption); color: var(--lu-ink-2); }
  .temp-row { display: inline-flex; align-items: center; justify-content: flex-end; gap: var(--lu-space-2); }
  output { min-width: 3.6em; text-align: center; font-variant-numeric: tabular-nums; font-weight: 600; }
  .check { align-self: stretch; }
  .edit { align-self: center; }
  .error { margin: 0; font-size: var(--lu-type-label); }
`;
