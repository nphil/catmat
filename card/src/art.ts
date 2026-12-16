/** The bed as a crisp geometric drawing: an 18 inch quilted heating pad in a plush cover, with the inline controller on its cord.
 * Drawn in a 2:1 oblique projection (a plan view squeezed to half height) so the pad has a top, a thickness and room for heat above it.
 * The drawing carries the mat's live state (glow, shimmer, the controller's display); colours come from CSS in styles.ts. */
import { html, svg, type TemplateResult } from "lit";
import { moon as moonPath, flash as flashPath, power as powerPath, wifiOff as wifiOffPath } from "./icons.ts";
import { segmentRow } from "./segments.ts";
import type { Mode } from "./model.ts";

export interface ArtState {
  mode: Mode;
  /** 0 to 1: how strongly the pad glows (target temperature and mode). */
  energy: number;
  /** What the controller's display shows; empty when it is dark or the mat is unreachable. */
  tempText: string;
  timeText: string;
  /** Unique per card, so two cards on a page never share gradient ids. */
  uid: string;
}

const PLAN = 140;
const PROJECT = "matrix(1 .5 -1 .5 150 150)";
const WALL_STEPS = [2, 4, 6, 8, 10, 12, 14];

export function renderArt(state: ArtState): TemplateResult {
  const { mode, energy, tempText, timeText, uid } = state;
  const id = (name: string) => `cm-${uid}-${name}`;
  const live = mode === "heat" || mode === "fast" || mode === "sleep";
  return html`<svg class="art-svg" viewBox="2 88 342 220" role="presentation" focusable="false" preserveAspectRatio="xMidYMid meet" style=${`--e:${energy.toFixed(3)}`}>
    <defs>
      <radialGradient id=${id("halo")} cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="var(--catmat-ember)" stop-opacity=".95"></stop>
        <stop offset=".55" stop-color="var(--catmat-ember)" stop-opacity=".32"></stop>
        <stop offset="1" stop-color="var(--catmat-ember)" stop-opacity="0"></stop>
      </radialGradient>
      <radialGradient id=${id("core")} cx="50%" cy="50%" r="62%">
        <stop offset="0" stop-color="var(--catmat-ember)" stop-opacity="1"></stop>
        <stop offset="1" stop-color="var(--catmat-ember)" stop-opacity=".45"></stop>
      </radialGradient>
      <radialGradient id=${id("ground")} cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="var(--catmat-shade)" stop-opacity=".5"></stop>
        <stop offset="1" stop-color="var(--catmat-shade)" stop-opacity="0"></stop>
      </radialGradient>
      <pattern id=${id("quilt")} width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45 70 70)">
        <path class="quilt" d="M0 13Q4.5 4.5 13 0Q21.5 4.5 26 13Q21.5 21.5 13 26Q4.5 21.5 0 13Z"></path>
      </pattern>
      <linearGradient id=${id("fade")} gradientUnits="userSpaceOnUse" x1="0" y1="58" x2="0" y2="98">
        <stop offset="0" stop-color="#fff" stop-opacity="0"></stop><stop offset="1" stop-color="#fff"></stop>
      </linearGradient>
      <mask id=${id("mains")} maskUnits="userSpaceOnUse" x="340" y="58" width="100" height="60"><rect x="340" y="58" width="100" height="60" fill=${`url(#${id("fade")})`}></rect></mask>
      <rect id=${id("plan")} width=${PLAN} height=${PLAN} rx="14"></rect>
    </defs>

    <ellipse class="ground" cx="150" cy="297" rx="148" ry="22" fill=${`url(#${id("ground")})`}></ellipse>
    <ellipse class="halo" cx="150" cy="212" rx="178" ry="106" fill=${`url(#${id("halo")})`}></ellipse>

    <g class="pad">
      ${WALL_STEPS.map((k) => svg`<use class="wall" href=${`#${id("plan")}`} transform=${`translate(0 ${k}) ${PROJECT}`}></use>`)}
      <use class="top" href=${`#${id("plan")}`} transform=${PROJECT}></use>
      <g transform=${PROJECT}>
        <rect width=${PLAN} height=${PLAN} rx="14" fill=${`url(#${id("quilt")})`}></rect>
        <rect class="tint" width=${PLAN} height=${PLAN} rx="14" fill=${`url(#${id("core")})`}></rect>
        <line class="zip" x1="82" y1="5.5" x2="124" y2="5.5"></line>
        <rect class="zip-pull" x="76" y="3" width="6" height="5" rx="1.5"></rect>
        <rect class="rim" x=".5" y=".5" width=${PLAN - 1} height=${PLAN - 1} rx="13.5"></rect>
      </g>
    </g>

    <g class="heat" aria-hidden="true">
      ${[[112, 186, 0], [150, 172, 1], [188, 184, 2]].map(([x, y, n]) =>
        svg`<g transform=${`translate(${x} ${y})`}><path class=${`wisp w${n}`} d="M0 0c7-9-7-18 0-27s-7-18 0-27"></path></g>`)}
    </g>

    <g class="cords">
      <path class="cord outer" d="M274 214C296 214 296 250 304 258S314 250 314 232"></path>
      <path class="rib outer" d="M274 214C296 214 296 250 304 258S314 250 314 232"></path>
    </g>

    <g class="cords" transform="translate(6 36.8) scale(.8)">
      <g mask=${`url(#${id("mains")})`}>
        <path class="cord" d="M385 100C385 84 394 74 394 56"></path>
        <path class="rib" d="M385 100C385 84 394 74 394 56"></path>
      </g>
    </g>

    <g class="controller" transform="translate(6 36.8) scale(.8)">
      <rect class="strain" x="378" y="88" width="14" height="14" rx="4"></rect>
      <rect class="strain" x="378" y="232" width="14" height="12" rx="4"></rect>
      <rect class="body" x="356" y="96" width="58" height="142" rx="18"></rect>
      <rect class="glass" x="364" y="106" width="42" height="50" rx="6"></rect>
      <g class="digits">
        ${segmentRow(tempText, 3, 377, 111, 0.98)}
        ${segmentRow(timeText, 2, 391, 131, 0.98)}
        <circle class=${`lamp${live ? " on" : ""}`} cx="371" cy="150" r="2.2"></circle>
        <path class=${`wifi${live ? " on" : ""}`} d="M366.5 138.2a6.4 6.4 0 0 1 9 0M368.4 140.4a3.7 3.7 0 0 1 5.2 0" fill="none"></path>
        <circle class=${`wifi-dot${live ? " on" : ""}`} cx="371" cy="142.6" r=".95"></circle>
      </g>
      <circle class="key" cx="372" cy="173" r="8"></circle>
      <circle class="key" cx="398" cy="173" r="8"></circle>
      <path class=${`key-glyph${mode === "sleep" ? " on" : ""}`} transform="translate(366.5 167.5) scale(.46)" d=${moonPath}></path>
      <path class=${`key-glyph${mode === "fast" ? " on" : ""}`} transform="translate(392.5 167.5) scale(.46)" d=${flashPath}></path>
      <rect class="key" x="370" y="187" width="30" height="11" rx="4"></rect>
      <rect class="key" x="370" y="202" width="30" height="11" rx="4"></rect>
      <rect class="key" x="370" y="217" width="30" height="13" rx="4.5"></rect>
      <path class=${`key-glyph${mode === "off" || mode === "offline" ? "" : " on"}`} transform="translate(379 218.8) scale(.5)" d=${powerPath}></path>
    </g>

    ${mode === "offline" ? svg`<g class="offline-badge"><circle cx="150" cy="212" r="34"></circle><path transform="translate(126 188) scale(2)" d=${wifiOffPath}></path></g>` : null}
  </svg>`;
}
