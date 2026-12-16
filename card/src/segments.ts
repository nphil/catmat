import { svg, type SVGTemplateResult } from "lit";

/** One seven-segment digit on a 7 by 13 grid: which segments are lit for 0-9 and a dash. */
const LIT: Record<string, string> = {
  "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg", "-": "g", " ": "",
};
const SEGMENT: Record<string, [number, number, number, number]> = {
  a: [1.3, 0, 4.4, 1.5], g: [1.3, 5.75, 4.4, 1.5], d: [1.3, 11.5, 4.4, 1.5],
  f: [0, 1.1, 1.5, 5], b: [5.5, 1.1, 1.5, 5], e: [0, 6.9, 1.5, 5], c: [5.5, 6.9, 1.5, 5],
};

/** A row of digit cells, right-aligned in `cells` cells. Unlit segments stay faintly visible, as on the real display. */
export function segmentRow(text: string, cells: number, x: number, y: number, scale: number, gap = 3): SVGTemplateResult {
  const chars = text.padStart(cells, " ").slice(-cells).split("");
  return svg`<g transform="translate(${x} ${y}) scale(${scale})">${chars.map((ch, i) => {
    const lit = LIT[ch] ?? "";
    return svg`<g transform="translate(${i * (7 + gap)} 0)">${Object.entries(SEGMENT).map(([name, [sx, sy, w, h]]) =>
      svg`<rect class=${lit.includes(name) ? "led on" : "led"} x=${sx} y=${sy} width=${w} height=${h} rx=".75"></rect>`)}</g>`;
  })}</g>`;
}
