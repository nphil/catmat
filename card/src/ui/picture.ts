// The DiroPet PL45-45's pad alone: a flat square grey plush cushion with a wavy quilt, seen from above and in front,
// exactly symmetrical about the dial's axis. These are the product's own colours (like a photo), not theme colours;
// only the warmth uses the theme's heat colour. Drawn once; live state is `--warmth` and three ripples of heat.
import { css, html, svg, type TemplateResult } from "lit";

export interface PictureState {
  /** 0 to 1: how warm the pad's measured temperature is. */
  warmth: number;
  /** Heat rises only while the bed is really warming up. */
  warming: boolean;
}

type Point = [number, number];
const n = (value: number): string => (Math.round(value * 10) / 10).toString();

/** Plane (u left to right, v back to front, both 0..1) to the drawing: both sides slope alike. */
function project(u: number, v: number): Point {
  const w = v * (0.86 + 0.14 * v);
  return [100 + (u - 0.5) * 2 * (66 + 34 * w), 64 * w];
}

const path = (points: Point[], close = false): string => `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}${close ? "Z" : ""}`;

/** The pad's outline with rounded corners, `dy` lower for its thickness. */
function outline(dy: number): string {
  const ru = 0.07, rv = 0.11;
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

/** Wavy quilting: neighbouring seams are in opposite phase and touch, which closes the cells between them. An odd number
 *  of columns, so left mirrors right. */
const COLUMNS = 9, WAVES = 3.5;
const seam = (k: number, v: number): number => (k + ((k % 2 ? -1 : 1) * Math.cos(2 * Math.PI * WAVES * v)) / 2) / COLUMNS;

function seams(): string {
  let d = "";
  for (let k = 0; k <= COLUMNS; k++) d += path(Array.from({ length: 43 }, (_, step) => project(seam(k, step / 42), step / 42)));
  return d;
}

/** Every cell of the quilt, shrunk around its middle: drawn lighter, it looks filled. */
function cells(size: number): string {
  let d = "";
  for (let k = 0; k < COLUMNS; k++) {
    for (let top = (k % 2 ? -0.5 : -1) / WAVES; top < 1; top += 1 / WAVES) {
      const middle: Point = [(k + 0.5) / COLUMNS, top + 0.5 / WAVES];
      const side = (line: number): Point[] => Array.from({ length: 7 }, (_, step) => {
        const v = top + step / 6 / WAVES;
        return project(middle[0] + (seam(line, v) - middle[0]) * size, middle[1] + (v - middle[1]) * size);
      });
      d += path([...side(k), ...side(k + 1).reverse()], true);
    }
  }
  return d;
}

const TOP = outline(0);
const UNDER = outline(8);
const SEAMS = seams();
const PUFFS = [cells(0.86), cells(0.6)];
/** One rising curl of heat, and its mirror image for the right side. */
const ripple = (x: number, side: 1 | -1): string => `M${x} 24c${7 * side} -7 ${-7 * side} -14 0 -22s${-7 * side} -14 0 -22`;

export function picture(state: PictureState): TemplateResult {
  return html`<svg class="picture" viewBox="0 0 200 72" aria-hidden="true" focusable="false" style=${`--warmth:${state.warmth.toFixed(3)}`}>
    <defs>
      <radialGradient id="pad-halo"><stop class="heat-stop" offset="0" stop-opacity=".7"></stop><stop class="heat-stop" offset=".55" stop-opacity=".26"></stop><stop class="heat-stop" offset="1" stop-opacity="0"></stop></radialGradient>
      <radialGradient id="pad-shadow"><stop offset=".35" stop-color="#000" stop-opacity=".38"></stop><stop offset="1" stop-color="#000" stop-opacity="0"></stop></radialGradient>
      <radialGradient id="pad-glow" cy=".55" r=".62"><stop class="heat-stop deep" offset="0" stop-opacity=".95"></stop><stop class="heat-stop deep" offset=".6" stop-opacity=".55"></stop><stop class="heat-stop" offset="1" stop-opacity=".12"></stop></radialGradient>
      <linearGradient id="pad-cover" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fa4aa"></stop><stop offset="1" stop-color="#bcc0c5"></stop></linearGradient>
      <clipPath id="pad-top"><path d=${TOP}></path></clipPath>
    </defs>
    <ellipse cx="100" cy="70" rx="116" ry="13" fill="url(#pad-shadow)"></ellipse>
    <ellipse class="aura" cx="100" cy="34" rx="130" ry="54" fill="url(#pad-halo)"></ellipse>
    <path class="under" d=${UNDER}></path>
    <path fill="url(#pad-cover)" d=${TOP}></path>
    <g clip-path="url(#pad-top)">
      ${PUFFS.map((d) => svg`<path class="puff" d=${d}></path>`)}
      <path class="glow" fill="url(#pad-glow)" d=${TOP}></path>
      <path class="seam" d=${SEAMS}></path>
    </g>
    <path class="binding" d=${TOP}></path>
    ${state.warming
      ? svg`<g class="ripples">${[ripple(58, 1), ripple(100, 1), ripple(142, -1)].map((d, i) => svg`<path style=${`animation-delay:${-i * 0.8}s`} d=${d}></path>`)}</g>`
      : null}
  </svg>`;
}

export const pictureStyles = css`
  .picture { display: block; width: 100%; height: auto; overflow: visible; }
  .heat-stop { stop-color: var(--catmat-heat-light); }
  .heat-stop.deep { stop-color: var(--catmat-heat); }
  .aura { opacity: var(--warmth); }
  .under { fill: #65686d; }
  .puff { fill: #fff; opacity: .17; }
  .seam { fill: none; stroke: #4d5157; stroke-width: .9; opacity: .5; }
  .binding { fill: none; stroke: #d5d8dc; stroke-width: 1.6; opacity: .55; }
  .glow { opacity: calc(var(--warmth) * .85); }
  .ripples path { fill: none; stroke: var(--catmat-heat); stroke-width: 2.6; stroke-linecap: round; opacity: .55; }
  @media (prefers-reduced-motion: no-preference) {
    .ripples path { animation: rise 2.4s ease-in-out infinite; }
    .aura, .glow { transition: opacity 600ms var(--lu-ease); }
  }
  @keyframes rise { 0% { transform: translateY(7px); opacity: 0; } 45% { opacity: .65; } 100% { transform: translateY(-7px); opacity: 0; } }
`;
