// A smooth line through points that never overshoots them (monotone cubic, Fritsch and Butland). No DOM.

export type XY = [number, number];

export interface Spline {
  /** SVG path data. */
  d: string;
  first: number;
  last: number;
  /** The line's height at `x`, between `first` and `last`. */
  at(x: number): number;
}

const n = (value: number): string => (Math.round(value * 100) / 100).toString();

/** `points` left to right; a point that does not move right is left out. */
export function spline(points: readonly XY[]): Spline {
  const p: XY[] = [];
  for (const point of points) if (!p.length || point[0] - p[p.length - 1]![0] > 0.01) p.push(point);
  const h = p.slice(1).map((point, i) => point[0] - p[i]![0]);
  const slope = p.slice(1).map((point, i) => (point[1] - p[i]![1]) / h[i]!);
  const m = p.map((_, i) => {
    const before = slope[i - 1], after = slope[i];
    if (before === undefined) return after ?? 0;
    if (after === undefined) return before;
    if (before * after <= 0) return 0;
    const w1 = 2 * h[i]! + h[i - 1]!, w2 = h[i]! + 2 * h[i - 1]!;
    return (w1 + w2) / (w1 / before + w2 / after);
  });
  let d = p.length ? `M${n(p[0]![0])} ${n(p[0]![1])}` : "";
  for (let i = 0; i + 1 < p.length; i++) {
    const [x0, y0] = p[i]!, [x1, y1] = p[i + 1]!, third = h[i]! / 3;
    d += `C${n(x0 + third)} ${n(y0 + m[i]! * third)} ${n(x1 - third)} ${n(y1 - m[i + 1]! * third)} ${n(x1)} ${n(y1)}`;
  }
  // A lone reading is a dot (the round cap draws it).
  if (p.length === 1) d += "h0.01";
  return {
    d,
    first: p[0]?.[0] ?? 0,
    last: p[p.length - 1]?.[0] ?? 0,
    at(x) {
      let i = 0;
      while (i + 2 < p.length && x > p[i + 1]![0]) i++;
      if (p.length < 2) return p[0]?.[1] ?? 0;
      const width = h[i]!, t = Math.min(1, Math.max(0, (x - p[i]![0]) / width));
      const t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * p[i]![1] + (t3 - 2 * t2 + t) * width * m[i]! + (3 * t2 - 2 * t3) * p[i + 1]![1] + (t3 - t2) * width * m[i + 1]!;
    },
  };
}
