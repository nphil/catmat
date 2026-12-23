// What the card says about the bed: one headline and one line, and the short texts beside its controls. No DOM.
import { clockText, tempText, type Hass } from "./hass.ts";
import { MAX_C, dayWord, minutesToTarget, missedStart, nextStart, warming, type Link, type Mat, type PowerCut, type Schedule } from "./mat.ts";

export interface Said {
  headline: string;
  line: string;
}

/** `backC`: what the bed returns to after Fast heat, or null when the card does not know. */
export function say(hass: Hass, mat: Mat, now: number, backC: number | null): Said {
  if (mat.link === "no_wifi") return { headline: "Off Wi-Fi", line: "The bed has power but lost the Wi-Fi" };
  if (mat.link === "no_power") return { headline: "No power", line: "Check its plug. The schedule comes back by itself" };
  if (mat.link === "offline") return { headline: "Not connected", line: "Check its plug and the Wi-Fi" };
  if (mat.link === "reconnecting") return { headline: "Reconnecting", line: "Back in a moment" };
  return mat.power ? sayOn(mat, backC) : sayOff(hass, mat, now);
}

function sayOn(mat: Mat, backC: number | null): Said {
  const { unit, measuredC, targetC } = mat;
  if (mat.fast) {
    return { headline: "Fast heat", line: backC === null ? `On its way to ${tempText(MAX_C, unit)}` : `Then back to ${tempText(backC, unit)}` };
  }
  if (mat.sleep) return { headline: "Sleep", line: "Cooler in steps" };
  if (warming(mat)) {
    if (measuredC === null || targetC === null) return { headline: "Warming up", line: "Just switched on" };
    const minutes = minutesToTarget(measuredC, targetC);
    return { headline: "Warming up", line: minutes === 0 ? "Almost there" : `Ready in about ${minutes} min` };
  }
  if (measuredC !== null && targetC !== null && measuredC - targetC > 1.5) return { headline: `Cooling to ${tempText(targetC, unit)}`, line: "Slowly cooling down" };
  return { headline: "Warm", line: targetC === null ? "" : `Holding ${tempText(targetC, unit)}` };
}

/** A reading this old no longer counts as now. */
const NOW_FOR_MS = 15 * 60_000;

/** The caption under the dial's temperature. */
export function measuredText(hass: Hass, mat: Mat, now: number): string {
  if (mat.measuredC === null) return "Not measured yet";
  return mat.measuredAt !== null && now - mat.measuredAt > NOW_FOR_MS ? `At ${clockText(hass, mat.measuredAt)}` : "Now";
}

function sayOff(hass: Hass, mat: Mat, now: number): Said {
  const missed = missedStart(mat, now);
  if (missed !== null) return { headline: "Off", line: `Missed the ${clockText(hass, missed)} start, the power was out` };
  const next = nextStart(mat.schedule, now);
  if (next !== null) return { headline: "Off", line: `Warms up ${dayWord(next, now)} at ${clockText(hass, next)}` };
  return { headline: "Off", line: mat.hours === null ? "" : `Runs for ${mat.hours} h when you start it` };
}

const CONNECTION: Record<Link, string> = {
  online: "Connected",
  enabling: "Connected, getting the buttons ready",
  no_controls: "Connected, but it does not take commands",
  reconnecting: "Reconnecting",
  no_wifi: "The bed lost the Wi-Fi",
  no_power: "The bed has no power",
  offline: "Not connected",
};
export const connectionText = (link: Link): string => CONNECTION[link];

/** "Today at 11 AM, schedule put back". */
export function powerCutText(hass: Hass, cut: PowerCut | null, now: number): string {
  if (!cut) return "None seen";
  const date = new Date(cut.at), yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const day = date.toDateString() === new Date(now).toDateString() ? "Today"
    : date.toDateString() === yesterday.toDateString() ? "Yesterday"
      : date.toLocaleDateString(hass.locale?.language ?? "en", { month: "short", day: "numeric" });
  const restored = cut.restored === null ? "" : cut.restored ? ", schedule put back" : ", schedule not put back yet";
  return `${day} at ${clockText(hass, cut.at)}${restored}`;
}

/** True when the schedule starts within the hour, so "Warm the bed" need not shout. */
export function startsSoon(schedule: Schedule, now: number): boolean {
  const next = nextStart(schedule, now);
  return next !== null && next - now <= 3_600_000;
}

function clockOfHhmm(hass: Hass, hhmm: string, plusHours = 0): string {
  const [hour = 0, minute = 0] = hhmm.split(":").map(Number);
  const date = new Date(2000, 0, 1, hour + plusHours, minute);
  return clockText(hass, date.getTime());
}

/** The schedule row: "Every day, 12 AM to 8 AM". */
export function scheduleSummary(hass: Hass, schedule: Schedule): string {
  if (!schedule.on || !schedule.start) return "No schedule";
  const repeat = schedule.repeat === "once" ? "Once" : "Every day";
  const from = clockOfHhmm(hass, schedule.start);
  return schedule.hours === null ? `${repeat} at ${from}` : `${repeat}, ${from} to ${clockOfHhmm(hass, schedule.start, schedule.hours)}`;
}

/** The sentence at the foot of the Schedule tab. */
export function scheduleSentence(hass: Hass, schedule: Schedule): string {
  if (!schedule.on) return "Off. The bed warms only when you start it";
  if (!schedule.start || schedule.hours === null) return "Pick a start time and how long it runs";
  const repeat = schedule.repeat === "once" ? "once" : "every day";
  return `Warms from ${clockOfHhmm(hass, schedule.start)} to ${clockOfHhmm(hass, schedule.start, schedule.hours)}, ${repeat}`;
}
