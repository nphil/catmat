// The DiroPet PL45-45 as it looks: a flat square grey plush pad with a wavy quilt, its armoured cord and the black
// inline controller with a green display. These are the product's own colours (like a photo), not theme colours;
// only the warmth uses the theme's heat colour. Drawn once; live state is a few classes and `--warmth`.
import { css, html, svg, type TemplateResult } from "lit";

export interface PictureState {
  /** 0 to 1: how warm the pad's measured temperature is. */
  warmth: number;
  /** Heat rises only while the bed is really warming up. */
  warming: boolean;
  /** The controller's display; null when it is dark. */
  display: { temp: string; hours: string } | null;
}

type Point = [number, number];
const n = (value: number): string => (Math.round(value * 10) / 10).toString();

/** Plane (u left to right, v back to front, both 0..1) to the drawing: a square seen from above and in front. */
function project(u: number, v: number): Point {
  const w = v * (0.86 + 0.14 * v);
  const left = 30 - 22 * w, right = 162 + 20 * w;
  return [left + (right - left) * u, 40 + 70 * w];
}

const path = (points: Point[], close = false): string => `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}${close ? "Z" : ""}`;

/** The pad's outline with rounded corners, `dy` lower for its thickness. */
function outline(dy: number): string {
  const ru = 0.07, rv = 0.09;
  const points: Point[] = [];
  const corners: [number, number, number][] = [[ru, rv, 180], [1 - ru, rv, 270], [1 - ru, 1 - rv, 0], [ru, 1 - rv, 90]];
  for (const [u, v, from] of corners) {
    for (let step = 0; step <= 6; step++) {
      const angle = ((from + step * 15) * Math.PI) / 180;
      const [x, y] = project(u + ru * Math.cos(angle), v + rv * Math.sin(angle));
      points.push([x, y + dy]);
    }
  }
  return path(points, true);
}

/** Wavy seams, neighbours in opposite phase, so they meet in a lattice of pointed ovals. */
function quilt(): string {
  const columns = 9, waves = 3.5, amplitude = 0.5 / columns;
  let d = "";
  for (let k = 0; k <= columns; k++) {
    const points: Point[] = [];
    for (let step = 0; step <= 42; step++) {
      const v = step / 42;
      points.push(project(k / columns + (k % 2 ? -1 : 1) * amplitude * Math.cos(2 * Math.PI * waves * v), v));
    }
    d += path(points);
  }
  return d;
}

/** The heating wire under the cover, as the maker's pictures show it glowing. */
function element(): string {
  const points: Point[] = [];
  const rows = [0.18, 0.39, 0.61, 0.82];
  rows.forEach((v, row) => {
    const leftward = row % 2 === 1;
    for (let step = 0; step <= 12; step++) points.push(project(leftward ? 0.86 - (step / 12) * 0.72 : 0.14 + (step / 12) * 0.72, v));
    if (row === rows.length - 1) return;
    const next = rows[row + 1]!, edge = leftward ? 0.14 : 0.86;
    for (let step = 1; step < 8; step++) {
      const t = (step / 8) * Math.PI;
      points.push(project(edge + (leftward ? -1 : 1) * 0.055 * Math.sin(t), v + ((next - v) * (1 - Math.cos(t))) / 2));
    }
  });
  return path(points);
}

const TOP = outline(0);
const UNDER = outline(7);
const QUILT = quilt();
const ELEMENT = element();
const [GROMMET_X, GROMMET_Y] = project(1, 0.2);
const CORD_IN = `M${n(GROMMET_X)} ${n(GROMMET_Y + 2)}C${n(GROMMET_X + 16)} ${n(GROMMET_Y + 4)} 184 8 204 26`;
const CORD_OUT = "M205 130C205 146 222 150 238 141";

/** One seven-segment digit on a 7 by 13 grid: which segments are lit. */
const LIT: Record<string, string> = {
  "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg",
};
const SEGMENTS: [string, number, number, number, number][] = [
  ["a", 1.3, 0, 4.4, 1.5], ["g", 1.3, 5.75, 4.4, 1.5], ["d", 1.3, 11.5, 4.4, 1.5],
  ["f", 0, 1.1, 1.5, 5], ["b", 5.5, 1.1, 1.5, 5], ["e", 0, 6.9, 1.5, 5], ["c", 5.5, 6.9, 1.5, 5],
];

function digits(text: string, cells: number, x: number, y: number, scale: number) {
  return svg`<g transform=${`translate(${x} ${y}) scale(${scale})`}>${text.padStart(cells, " ").slice(-cells).split("").map((char, i) => {
    const lit = LIT[char] ?? "";
    return svg`<g transform=${`translate(${i * 10} 0)`}>${SEGMENTS.map(([name, sx, sy, w, h]) =>
      svg`<rect class=${lit.includes(name) ? "seg on" : "seg"} x=${sx} y=${sy} width=${w} height=${h} rx=".7"></rect>`)}</g>`;
  })}</g>`;
}

function cord(d: string) {
  return svg`<path class="cord" d=${d}></path><path class="ribs" d=${d}></path>`;
}

export function picture(state: PictureState): TemplateResult {
  const { display } = state;
  return html`<svg class="picture" viewBox="0 0 244 156" aria-hidden="true" focusable="false" style=${`--warmth:${state.warmth.toFixed(3)}`}>
    <defs>
      <radialGradient id="pad-halo"><stop class="heat-stop" offset="0" stop-opacity=".75"></stop><stop class="heat-stop" offset=".55" stop-opacity=".3"></stop><stop class="heat-stop" offset="1" stop-opacity="0"></stop></radialGradient>
      <linearGradient id="pad-cover" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a7acb1"></stop><stop offset="1" stop-color="#c6c9cd"></stop></linearGradient>
      <clipPath id="pad-top"><path d=${TOP}></path></clipPath>
    </defs>
    <ellipse class="shadow" cx="96" cy="121" rx="96" ry="10"></ellipse>
    <ellipse class="shadow" cx="207" cy="133" rx="24" ry="5"></ellipse>
    <ellipse class="halo" cx="96" cy="84" rx="124" ry="66" fill="url(#pad-halo)"></ellipse>
    <g class="pad">
      <path class="under" d=${UNDER}></path>
      <path fill="url(#pad-cover)" d=${TOP}></path>
      <g clip-path="url(#pad-top)">
        <path class="seam-light" transform="translate(.9 .5)" d=${QUILT}></path>
        <path class="seam" d=${QUILT}></path>
        <path class="wash" d=${TOP}></path>
        <path class="wire-glow" d=${ELEMENT}></path>
        <path class="wire" d=${ELEMENT}></path>
      </g>
      <path class="binding" d=${TOP}></path>
    </g>
    <g>${cord(CORD_IN)}${cord(CORD_OUT)}<circle class="grommet" cx=${n(GROMMET_X)} cy=${n(GROMMET_Y + 2)} r="3.6"></circle></g>
    <g class="controller">
      <path class="relief" d="M199 24h11l2 12h-15ZM197 122h15l-2 12h-11Z"></path>
      <rect class="case" x="184" y="32" width="42" height="94" rx="15"></rect>
      <path class="case-light" d="M186 49V47Q186 34 199 34H211Q224 34 224 47"></path>
      <rect class="screen" x="189" y="39" width="32" height="42" rx="5"></rect>
      <g class=${display ? "lit" : ""}>
        ${digits(display?.temp ?? "", 3, 191.5, 43, 1)}
        ${digits(display?.hours ?? "", 2, 196.5, 61, 1)}
        <circle class="seg-lamp" cx="194" cy="76" r="1.3"></circle>
        <path class="wifi" d="M202 76.5q3-3 6 0M203.7 78q1.3-1.3 2.6 0"></path>
      </g>
      <circle class="key" cx="194.5" cy="90" r="5"></circle>
      <circle class="key" cx="215.5" cy="90" r="5"></circle>
      <rect class="key" x="198" y="95" width="14" height="8" rx="2.5"></rect>
      <rect class="key" x="198" y="106" width="14" height="8" rx="2.5"></rect>
      <rect class="key" x="199.5" y="116.5" width="11" height="7.5" rx="3"></rect>
      <path class="key-mark" d="M205 118v2.4M203.2 119a2.4 2.4 0 1 0 3.6 0"></path>
    </g>
    ${state.warming
      ? svg`<g class="ripples">${[54, 96, 138].map((x, i) => svg`<path style=${`animation-delay:${-i * 0.8}s`} d=${`M${x} 66c7-7-7-14 0-22s-7-14 0-22`}></path>`)}</g>`
      : null}
  </svg>`;
}

export const pictureStyles = css`
  .picture { display: block; width: 100%; height: 100%; overflow: visible; }
  .shadow { fill: #000; opacity: .2; }
  .heat-stop { stop-color: var(--catmat-heat-light); }
  .halo { opacity: var(--warmth); }
  .under { fill: #55504e; }
  .seam { fill: none; stroke: #71767c; stroke-width: 1; opacity: .75; }
  .seam-light { fill: none; stroke: #eef0f2; stroke-width: .9; opacity: .65; }
  .binding { fill: none; stroke: #7d8288; stroke-width: 2; }
  .wash { fill: var(--catmat-heat-light); opacity: calc(var(--warmth) * .3); }
  .wire, .wire-glow { fill: none; stroke: var(--catmat-heat-light); stroke-linecap: round; stroke-linejoin: round; }
  .wire { stroke-width: 1.8; opacity: calc(var(--warmth) * .95); }
  .wire-glow { stroke-width: 7; opacity: calc(var(--warmth) * .3); }
  .cord { fill: none; stroke: #2c2e33; stroke-width: 5; stroke-linecap: round; }
  .ribs { fill: none; stroke: #80848c; stroke-width: 5; stroke-dasharray: .8 2.3; opacity: .85; }
  .grommet, .relief { fill: #1b1c1f; }
  .case { fill: #1a1b1e; stroke: #5a5d63; stroke-width: 1; }
  .case-light { fill: none; stroke: #7a7e85; stroke-width: 1; opacity: .7; }
  .screen { fill: #050806; }
  .seg { fill: #35e07a; opacity: .045; }
  .lit .seg.on { opacity: 1; }
  .seg-lamp { fill: #ff4438; opacity: .1; }
  .wifi { fill: none; stroke: #35e07a; stroke-width: 1.2; stroke-linecap: round; opacity: .1; }
  .lit .seg-lamp, .lit .wifi { opacity: 1; }
  .key { fill: #2b2d31; stroke: #54575e; stroke-width: .8; }
  .key-mark { fill: none; stroke: #c9ccd1; stroke-width: .9; stroke-linecap: round; }
  .ripples path { fill: none; stroke: var(--catmat-heat); stroke-width: 2.6; stroke-linecap: round; opacity: .55; }
  @media (prefers-reduced-motion: no-preference) {
    .ripples path { animation: rise 2.4s ease-in-out infinite; }
    .halo, .wash, .wire, .wire-glow { transition: opacity 600ms var(--lu-ease); }
  }
  @keyframes rise { 0% { transform: translateY(8px); opacity: 0; } 45% { opacity: .65; } 100% { transform: translateY(-10px); opacity: 0; } }
`;
