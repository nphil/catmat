/** The bed as a crisp illustration: a DiroPet quilted rectangular plush heating bed (graphite and warm taupe, rounded piping, diamond seams) beside its own
 * black controller on a short cord. Drawn in an oblique projection (the bed's plan is sheared and squashed, its edge given real thickness) so it has a top,
 * a front, a side wall, a grounded shadow and room for heat above it. Live state is carried by classes (`live`, `m-<mode>`) and `--e`; the animation only
 * runs while the card says it is really heating (`.card[data-heating]`). Colours come from `artStyles` below, never from the drawing itself. */
import { css, html, svg, type TemplateResult } from "lit";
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

/** Plan (the bed seen from above, 196 by 150 units) to screen: x runs right, y runs back and to the right (oblique), squashed to .547. */
const ORIGIN_X = 54, ORIGIN_Y = 52, SHEAR = 38 / 150, SQUASH = 82 / 150;
const PLAN_W = 196, PLAN_D = 150;
const MATRIX = `matrix(1 0 ${-SHEAR} ${SQUASH} ${ORIGIN_X} ${ORIGIN_Y})`;
const THICK = 18;
const STEP = 1.5;

type Pt = [number, number];
const screen = (x: number, y: number): Pt => [ORIGIN_X + x - y * SHEAR, ORIGIN_Y + y * SQUASH];
const n = (v: number): string => (Math.round(v * 100) / 100).toString();

/** A closed polygon with rounded corners (quadratic bends of radius `r`). */
function roundPoly(pts: Pt[], r: number, dx = 0, dy = 0): string {
  const out: string[] = [];
  pts.forEach((cur, i) => {
    const prev = pts[(i + pts.length - 1) % pts.length]!;
    const next = pts[(i + 1) % pts.length]!;
    const toward = (a: Pt, b: Pt): Pt => {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const k = Math.min(r, len / 2) / len;
      return [a[0] + (b[0] - a[0]) * k + dx, a[1] + (b[1] - a[1]) * k + dy];
    };
    const p1 = toward(cur, prev), p2 = toward(cur, next);
    out.push(`${i ? "L" : "M"}${n(p1[0])} ${n(p1[1])}Q${n(cur[0] + dx)} ${n(cur[1] + dy)} ${n(p2[0])} ${n(p2[1])}`);
  });
  return `${out.join("")}Z`;
}

const corners = (inset: number): Pt[] => [
  screen(inset, inset), screen(PLAN_W - inset, inset), screen(PLAN_W - inset, PLAN_D - inset), screen(inset, PLAN_D - inset),
];
const TOP = roundPoly(corners(0), 13);
const INSET = roundPoly(corners(8), 8);
const WALL_COPIES = Array.from({ length: Math.round(THICK / STEP) + 1 }, (_, i) => roundPoly(corners(0), 13, 0, i * STEP));
const BOTTOM = roundPoly(corners(0), 13, 0, THICK);

/** Diamond seams: lines X+Y and X-Y at 15 mod 30, with a tuft where they cross. */
const SEAM_A: string[] = [];
const SEAM_B: string[] = [];
for (let c = 15; c < 360; c += 30) {
  const [ax, ay] = screen(c, 0), [bx, by] = screen(c - PLAN_D, PLAN_D);
  SEAM_A.push(`M${n(ax)} ${n(ay)}L${n(bx)} ${n(by)}`);
}
for (let c = -135; c < 200; c += 30) {
  const [ax, ay] = screen(c, 0), [bx, by] = screen(c + PLAN_D, PLAN_D);
  SEAM_B.push(`M${n(ax)} ${n(ay)}L${n(bx)} ${n(by)}`);
}
const SEAMS = [...SEAM_A, ...SEAM_B].join("");
const TUFTS: Pt[] = [];
for (let m = -6; m <= 14; m++) for (let q = -6; q <= 14; q++) {
  const x = 15 + 15 * (m + q), y = 15 * (m - q);
  if (x > 10 && x < PLAN_W - 10 && y > 10 && y < PLAN_D - 10) TUFTS.push(screen(x, y));
}

/** The heating element, seen faintly through the cover. Drawn in plan space. */
const ELEMENT = "M24 30H172A13.5 13.5 0 0 1 172 57H24A13.5 13.5 0 0 0 24 84H172A13.5 13.5 0 0 1 172 111H24";

const WISPS: Array<[number, number]> = [[84, 94], [118, 84], [152, 96], [186, 86], [216, 98]];

export function renderArt(state: ArtState): TemplateResult {
  const { mode, energy, tempText, timeText, uid } = state;
  const id = (name: string) => `cm-${uid}-${name}`;
  const ref = (name: string) => `url(#${id(name)})`;
  const live = mode === "heat" || mode === "fast" || mode === "sleep";
  const off = !live;
  return html`<svg class=${`art-svg m-${mode}${live ? " live" : ""}`} viewBox="0 0 330 200" role="presentation" focusable="false" preserveAspectRatio="xMidYMid meet" style=${`--e:${energy.toFixed(3)}`}>
    <defs>
      <radialGradient id=${id("ground")} cx="50%" cy="50%" r="50%"><stop class="s-shade a" offset="0"></stop><stop class="s-shade b" offset="1"></stop></radialGradient>
      <radialGradient id=${id("warm")} cx="50%" cy="52%" r="62%"><stop class="s-ember" offset="0" stop-opacity=".95"></stop><stop class="s-ember" offset=".6" stop-opacity=".42"></stop><stop class="s-ember" offset="1" stop-opacity=".1"></stop></radialGradient>
      <radialGradient id=${id("halo")} cx="50%" cy="50%" r="50%"><stop class="s-ember" offset="0" stop-opacity=".5"></stop><stop class="s-ember" offset=".55" stop-opacity=".16"></stop><stop class="s-ember" offset="1" stop-opacity="0"></stop></radialGradient>
      <radialGradient id=${id("puff")} cx="50%" cy="50%" r="50%"><stop class="s-puff-hi" offset="0"></stop><stop class="s-puff-hi mid" offset=".62"></stop><stop class="s-puff-lo" offset="1"></stop></radialGradient>
      <linearGradient id=${id("sheen")} x1="0" y1="0" x2="0" y2="1"><stop class="s-sheen-a" offset="0"></stop><stop class="s-sheen-b" offset="1"></stop></linearGradient>
      <linearGradient id=${id("wallshade")} gradientUnits="userSpaceOnUse" x1="0" y1="134" x2="0" y2="154"><stop class="s-wall-a" offset="0"></stop><stop class="s-wall-b" offset="1"></stop></linearGradient>
      <linearGradient id=${id("body")} x1="0" y1="0" x2="1" y2="1"><stop class="s-body-a" offset="0"></stop><stop class="s-body-b" offset="1"></stop></linearGradient>
      <linearGradient id=${id("fade")} gradientUnits="userSpaceOnUse" x1="0" y1="74" x2="0" y2="30"><stop offset="0" stop-color="#fff"></stop><stop offset="1" stop-color="#fff" stop-opacity="0"></stop></linearGradient>
      <mask id=${id("mains")} maskUnits="userSpaceOnUse" x="270" y="20" width="60" height="60"><rect x="270" y="20" width="60" height="60" fill=${ref("fade")}></rect></mask>
      <pattern id=${id("puffs")} width="30" height="30" patternUnits="userSpaceOnUse" patternTransform=${MATRIX}>
        ${[[15, 15], [0, 0], [30, 0], [0, 30], [30, 30]].map(([x, y]) => svg`<circle cx=${x} cy=${y} r="15" fill=${ref("puff")}></circle>`)}
      </pattern>
      <clipPath id=${id("top")}><path d=${TOP}></path></clipPath>
      <clipPath id=${id("inset")}><path d=${INSET}></path></clipPath>
      <clipPath id=${id("wall")}>${WALL_COPIES.map((d) => svg`<path d=${d}></path>`)}</clipPath>
    </defs>

    <ellipse class="ground" cx="148" cy="152" rx="152" ry="17" fill=${ref("ground")}></ellipse>
    <ellipse class="ground" cx="291" cy="168" rx="40" ry="7" fill=${ref("ground")}></ellipse>
    <ellipse class="halo" cx="140" cy="100" rx="170" ry="92" fill=${ref("halo")}></ellipse>

    <g class="pad">
      <path class="pipe-base" d=${BOTTOM}></path>
      <g clip-path=${ref("wall")}>
        <rect class="wall" x="0" y="40" width="270" height="130"></rect>
        <rect x="0" y="40" width="270" height="130" fill=${ref("wallshade")}></rect>
        <path class="wall-seam" d=${roundPoly(corners(0), 13, 0, THICK * .5)}></path>
      </g>
      <path class="contact" d=${BOTTOM}></path>

      <path class="top" d=${TOP}></path>
      <g clip-path=${ref("top")}>
        <path d=${TOP} fill=${ref("puffs")}></path>
        <path d=${TOP} fill=${ref("sheen")}></path>
        <path class="edge-shade" d=${TOP}></path>
        <path class="warm" d=${TOP} fill=${ref("warm")}></path>
        <g class="element" transform=${MATRIX}><path class="wire wide" d=${ELEMENT}></path><path class="wire" d=${ELEMENT}></path></g>
      </g>
      <g clip-path=${ref("inset")}>
        <path class="seam-hi" transform="translate(.5 1.1)" d=${SEAMS}></path>
        <path class="seam" d=${SEAMS}></path>
        ${TUFTS.map(([x, y]) => svg`<circle class="tuft" cx=${n(x)} cy=${n(y)} r="1.5"></circle>`)}
      </g>
      <path class="stitch" d=${INSET}></path>
      <path class="pipe" d=${TOP}></path>
      <path class="pipe-hi" d=${TOP}></path>
      <path class="rim-heat" d=${TOP}></path>
    </g>

    <g class="heat" aria-hidden="true">
      ${WISPS.map(([x, y], i) => svg`<g transform=${`translate(${x} ${y})`}><path class=${`wisp w${i}`} d="M0 0c7-8-7-16 0-24s-7-16 0-24"></path></g>`)}
    </g>

    <g class="cords">
      <g mask=${ref("mains")}>
        <path class="cord" d="M292 78C292 62 304 54 304 30"></path>
        <path class="cord-hi" d="M292 78C292 62 304 54 304 30"></path>
      </g>
      <path class="cord-shadow" d="M224 121C240 123 246 143 244 159S252 181 266 180S278 179 278 173"></path>
      <path class="cord" d="M224 118C240 120 246 140 244 156S252 178 266 177S278 176 278 170"></path>
      <path class="cord-hi" d="M224 118C240 120 246 140 244 156S252 178 266 177S278 176 278 170"></path>
      <rect class="grommet" x="219.5" y="112.5" width="9" height="11" rx="3.5"></rect>
    </g>

    <g class="controller">
      <rect class="strain" x="271" y="158" width="14" height="14" rx="4.5"></rect>
      ${Array.from({ length: 7 }, (_, k) => svg`<rect class="side" x=${262 + (6 - k)} y=${74 - (6 - k) * .8} width="56" height="92" rx="13"></rect>`)}
      <rect class="face" x="262" y="74" width="56" height="92" rx="13" fill=${ref("body")}></rect>
      <path class="face-hi" d="M263 86V88Q263 75 276 75H304Q317 75 317 88"></path>
      <rect class="glass" x="268" y="82" width="44" height="36" rx="6"></rect>
      <path class="glare" d="M269 100L297 82H304L276 118H274Q269 118 269 113Z"></path>
      <g class=${`digits${live ? " on" : ""}`}>
        ${segmentRow(tempText, 3, 275.8, 87, 1.05)}
        ${segmentRow(timeText, 2, 296.8, 106, 0.6)}
        <circle class=${`lamp${live ? " on" : ""}`} cx="274" cy="110" r="2"></circle>
        <g transform="translate(284.5 111.4)">
          <path class=${`wifi${live ? " on" : ""}`} d="M-4.4 -2a6.2 6.2 0 0 1 8.8 0M-2.4 .2a3.4 3.4 0 0 1 4.8 0" fill="none"></path>
          <circle class=${`wifi-dot${live ? " on" : ""}`} cx="0" cy="2.4" r=".9"></circle>
        </g>
      </g>
      <circle class="key" cx="276" cy="134" r="7.5"></circle>
      <circle class="key" cx="304" cy="134" r="7.5"></circle>
      <path class=${`key-glyph${mode === "sleep" ? " on" : ""}`} transform="translate(271 129) scale(.42)" d=${moonPath}></path>
      <path class=${`key-glyph${mode === "fast" ? " on" : ""}`} transform="translate(299 129) scale(.42)" d=${flashPath}></path>
      <rect class="key" x="267" y="148" width="12" height="10" rx="4.5"></rect>
      <rect class="key" x="301" y="148" width="12" height="10" rx="4.5"></rect>
      <path class="key-mark" d="M270.5 153h5M304.5 153h5M307 150.5v5"></path>
      <circle class="key" cx="290" cy="153" r="7.5"></circle>
      <path class=${`key-glyph${off ? "" : " on"}`} transform="translate(284.5 147.5) scale(.46)" d=${powerPath}></path>
    </g>

    ${mode === "offline" ? svg`<g class="offline-badge"><circle cx="134" cy="100" r="30"></circle><path transform="translate(114.8 80.8) scale(1.6)" d=${wifiOffPath}></path></g>` : null}
  </svg>`;
}

/** Everything the drawing needs, scoped to `.art-svg`. Include in the card's styles. Motion only while `.card[data-heating]`. */
export const artStyles = css`
  .art-svg {
    --art-top: #766d65;
    --art-top-hi: #9b9084;
    --art-wall: #4b4540;
    --art-pipe: #3a3532;
    --art-pipe-hi: #b3a79b;
    --art-seam: #2c2724;
    --art-seam-hi: #b2a699;
    --art-body-a: #34363c;
    --art-body-b: #101113;
    --art-side: #0a0b0c;
    --art-glass: #050607;
    --art-key: #2a2c31;
    --art-key-edge: #41444b;
    --art-cord: color-mix(in srgb, #1b1c1f 82%, var(--lu-ink));
    --art-cord-hi: color-mix(in srgb, #5a5e66 65%, var(--lu-ink));
    --art-dim: #8e929a;
    --art-ember: var(--catmat-ember, #ff8100);
    width: 100%;
    height: 100%;
    display: block;
    overflow: visible;
  }
  .art-svg .s-shade { stop-color: var(--lu-shade, #000); }
  .art-svg .s-shade.a { stop-opacity: .5; }
  .art-svg .s-shade.b { stop-opacity: 0; }
  .art-svg .s-ember { stop-color: var(--art-ember); }
  .art-svg .s-puff-hi { stop-color: #fff; stop-opacity: .2; }
  .art-svg .s-puff-hi.mid { stop-opacity: 0; }
  .art-svg .s-puff-lo { stop-color: #000; stop-opacity: .24; }
  .art-svg .s-sheen-a { stop-color: #fff; stop-opacity: .14; }
  .art-svg .s-sheen-b { stop-color: #000; stop-opacity: .14; }
  .art-svg .s-wall-a { stop-color: #000; stop-opacity: 0; }
  .art-svg .s-wall-b { stop-color: #000; stop-opacity: .42; }
  .art-svg .s-body-a { stop-color: var(--art-body-a); }
  .art-svg .s-body-b { stop-color: var(--art-body-b); }

  .art-svg .ground { opacity: .8; }
  .art-svg .halo { opacity: 0; transition: opacity 700ms var(--lu-ease, ease); }
  .art-svg.live .halo { opacity: calc(var(--e, 0) * .6); }

  .art-svg .pipe-base { fill: var(--art-pipe); stroke: var(--art-pipe); stroke-width: 4; stroke-linejoin: round; }
  .art-svg .wall { fill: var(--art-wall); }
  .art-svg .wall-seam { fill: none; stroke: var(--art-seam); stroke-width: 1.1; stroke-dasharray: 2.2 2; opacity: .75; }
  .art-svg .contact { fill: none; stroke: color-mix(in srgb, var(--lu-ink, #fff) 24%, transparent); stroke-width: 1; }
  .art-svg .top { fill: var(--art-top); }
  .art-svg .edge-shade { fill: none; stroke: #000; stroke-width: 16; opacity: .16; stroke-linejoin: round; }
  .art-svg .warm { opacity: 0; transition: opacity 700ms var(--lu-ease, ease); }
  .art-svg.live .warm { opacity: calc(var(--e, 0) * .5); }
  .art-svg.m-sleep.live .warm { opacity: calc(var(--e, 0) * .36); }
  .art-svg .wire { fill: none; stroke: var(--art-ember); stroke-width: 5; stroke-linecap: round; opacity: 0; transition: opacity 700ms var(--lu-ease, ease); }
  .art-svg .wire.wide { stroke-width: 15; }
  .art-svg.live .wire { opacity: calc(var(--e, 0) * .34); }
  .art-svg.live .wire.wide { opacity: calc(var(--e, 0) * .13); }
  .art-svg .seam { fill: none; stroke: var(--art-seam); stroke-width: 1.3; stroke-linecap: round; opacity: .85; }
  .art-svg .seam-hi { fill: none; stroke: var(--art-seam-hi); stroke-width: 1; stroke-linecap: round; opacity: .3; }
  .art-svg .tuft { fill: var(--art-seam); opacity: .9; }
  .art-svg .stitch { fill: none; stroke: var(--art-seam-hi); stroke-width: 1; stroke-dasharray: 2.4 2.2; stroke-linecap: round; opacity: .55; }
  .art-svg .pipe { fill: none; stroke: var(--art-pipe); stroke-width: 4.4; stroke-linejoin: round; }
  .art-svg .pipe-hi { fill: none; stroke: var(--art-pipe-hi); stroke-width: 1.1; stroke-linejoin: round; opacity: .5; transform: translate(0 -1px); }
  .art-svg .rim-heat { fill: none; stroke: var(--art-ember); stroke-width: 1.6; stroke-linejoin: round; opacity: 0; transition: opacity 500ms var(--lu-ease, ease); }
  .art-svg.m-fast.live .rim-heat { opacity: calc(var(--e, 0) * .7); }

  .art-svg .wisp { fill: none; stroke: var(--art-ember); stroke-width: 2.2; stroke-linecap: round; opacity: 0; }
  .art-svg.m-fast .wisp { stroke-width: 2.6; }
  .art-svg.m-sleep .wisp { stroke-width: 1.9; }
  .art-svg:not(.m-fast) .wisp.w3, .art-svg:not(.m-fast) .wisp.w4 { display: none; }
  .art-svg.m-sleep .wisp.w1 { display: none; }

  .art-svg .cord, .art-svg .cord-hi, .art-svg .cord-shadow { fill: none; stroke-linecap: round; }
  .art-svg .cord { stroke: var(--art-cord); stroke-width: 4.6; }
  .art-svg .cord-hi { stroke: var(--art-cord-hi); stroke-width: 1; opacity: .7; transform: translate(-.9px, -1px); }
  .art-svg .cord-shadow { stroke: var(--lu-shade, #000); stroke-width: 4.4; opacity: .22; }
  .art-svg .grommet { fill: var(--art-cord); stroke: var(--art-cord-hi); stroke-width: .7; }

  .art-svg .strain { fill: var(--art-cord); stroke: var(--art-key-edge); stroke-width: .8; }
  .art-svg .side { fill: var(--art-side); stroke: var(--art-side); stroke-width: 1; }
  .art-svg .face { stroke: var(--art-key-edge); stroke-width: .9; }
  .art-svg .face-hi { fill: none; stroke: #fff; stroke-width: 1; stroke-linecap: round; opacity: .22; }
  .art-svg .glass { fill: var(--art-glass); stroke: #000; stroke-width: 1; }
  .art-svg .glare { fill: #fff; opacity: .05; }
  .art-svg .key { fill: var(--art-key); stroke: var(--art-key-edge); stroke-width: .8; }
  .art-svg .key-glyph { fill: var(--art-dim); }
  .art-svg .key-glyph.on { fill: var(--art-ember); }
  .art-svg .key-mark { fill: none; stroke: var(--art-dim); stroke-width: 1.3; stroke-linecap: round; }
  .art-svg .led { fill: var(--art-ember); opacity: .12; }
  .art-svg .led.on { opacity: 1; }
  .art-svg .digits.on { filter: drop-shadow(0 0 1.6px color-mix(in srgb, var(--art-ember) 70%, transparent)); }
  .art-svg .lamp { fill: #3c3f44; }
  .art-svg .lamp.on { fill: var(--art-ember); }
  .art-svg .wifi { stroke: #585c64; stroke-width: 1.1; stroke-linecap: round; }
  .art-svg .wifi.on { stroke: var(--art-ember); }
  .art-svg .wifi-dot { fill: #585c64; }
  .art-svg .wifi-dot.on { fill: var(--art-ember); }

  .art-svg .offline-badge circle { fill: var(--lu-canvas, #fff); stroke: var(--lu-edge-raised, currentColor); stroke-width: 1; }
  .art-svg .offline-badge path { fill: var(--lu-ink-2, currentColor); }
  .art-svg.m-offline .pad, .art-svg.m-offline .cords, .art-svg.m-offline .controller { filter: grayscale(1); opacity: .55; }

  @keyframes catmat-rise {
    0% { opacity: 0; transform: translate(0, 10px); }
    22% { opacity: .86; }
    60% { opacity: .54; transform: translate(3px, -14px); }
    100% { opacity: 0; transform: translate(-2px, -38px); }
  }
  @keyframes catmat-breathe {
    0%, 100% { opacity: calc(var(--e, 0) * .5); }
    50% { opacity: calc(var(--e, 0) * .68); }
  }
  @keyframes catmat-wire {
    0%, 100% { opacity: calc(var(--e, 0) * .26); }
    50% { opacity: calc(var(--e, 0) * .44); }
  }
  @media (prefers-reduced-motion: no-preference) {
  .card[data-heating] .art-svg .wisp { animation: catmat-rise 4.4s var(--lu-ease, ease-out) infinite; }
  .card[data-heating] .art-svg .wisp.w1 { animation-delay: -1.2s; }
  .card[data-heating] .art-svg .wisp.w2 { animation-delay: -2.5s; }
  .card[data-heating] .art-svg .wisp.w3 { animation-delay: -3.3s; }
  .card[data-heating] .art-svg .wisp.w4 { animation-delay: -.5s; }
  .card[data-heating] .art-svg.m-fast .wisp { animation-duration: 2.3s; }
  .card[data-heating] .art-svg.m-sleep .wisp { animation-duration: 9s; }
  .card[data-heating] .art-svg.live .warm { animation: catmat-breathe 5s ease-in-out infinite; }
  .card[data-heating] .art-svg.m-fast.live .warm { animation-duration: 2.6s; }
  .card[data-heating] .art-svg.m-sleep.live .warm { animation-duration: 10s; }
  .card[data-heating] .art-svg.live .wire { animation: catmat-wire 5s ease-in-out infinite; }
  .card[data-heating] .art-svg.m-fast.live .wire { animation-duration: 2.6s; }
  .card[data-heating] .art-svg.m-sleep.live .wire { animation-duration: 10s; }
    .card[data-paused] .art-svg.live :is(.wisp, .warm, .wire) { animation-play-state: paused; }
  }
  @media (prefers-reduced-motion: reduce) {
    .art-svg :is(.halo, .warm, .wire) { transition: none; }
    .card[data-heating] .art-svg .wisp { opacity: .28; }
  }
`;
