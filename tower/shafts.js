// The tower's outline: the words of `shape` as shafts, one on or beside the other.
import { PLOT } from './format.js';
import { TAU, FH, cl } from './base.js';

export function outlines(all) {
  const { D, q_, spec, H, W, Dp } = all;
  // ---- outlines: points round the middle, first the front, seen from above against the clock
  const rect = (w, d, cut = 0) => {
    const a = w / 2,
      b = d / 2,
      c = cut;
    return c
      ? [
          [-a + c, b],
          [a - c, b],
          [a, b - c],
          [a, -b + c],
          [a - c, -b],
          [-a + c, -b],
          [-a, -b + c],
          [-a, b - c],
        ]
      : [
          [-a, b],
          [a, b],
          [a, -b],
          [-a, -b],
        ];
  };
  const round = (w, d, n) =>
    Array.from({ length: n }, (_, i) => {
      const a = ((i - 0.5) / n) * TAU;
      return [(Math.sin(a) * w) / 2, (Math.cos(a) * d) / 2];
    });
  const RN = D ? q_(28, 12) : 8,
    turn = (p, a) =>
      a ? p.map(([x, z]) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)]) : p;
  // ---- the shafts: { x, z, y0, y1, plan(y, out) }, each with a list of storeys that end in a ledge
  const shafts = [],
    tier = (x, z, y0, y1, plan, o = {}) => shafts.push({ x, z, y0, y1, plan, ...o }),
    S = spec.shape,
    T = spec.tiers || 3,
    cut = spec.corners === 'cut' ? 2.6 : 0,
    snap = y => Math.round(y / FH) * FH,
    at = i => snap(H * Math.pow(i / T, 0.8));
  if (S === 'stepped')
    for (let i = 0; i < T; i++) {
      const k = 1 - ((i * 0.5) / T) * (spec.taper ?? 1);
      tier(0, 0, at(i), at(i + 1), (y, o) => rect(W * k + 2 * o, Dp * k + 2 * o, cut * k));
    }
  if (S === 'slab') {
    tier(0, 0, 0, FH * 3, (y, o) => rect(W + 2 * o, Math.min(Dp + 8, PLOT.build - 1.2) + 2 * o, cut));
    tier(0, 0, FH * 3, H, (y, o) => rect(W * 0.92 + 2 * o, Dp + 2 * o, cut));
  }
  if (S === 'round')
    for (let i = 0; i < T; i++)
      tier(
        0,
        0,
        at(i),
        at(i + 1),
        (y, o) => {
          const k = 1 - ((0.42 * y) / H) * (spec.taper ?? 1) - i * 0.04;
          return round(W * k + 2 * o, Dp * k + 2 * o, RN);
        },
        { smooth: 1 },
      );
  // round drums with upright walls, each set back, and a square block on top that carries the crown
  if (S === 'rotunda')
    for (let i = 0; i < T; i++) {
      const k = 1 - i * 0.22 * (spec.taper ?? 1),
        b = (1 - (T - 2) * 0.22 * (spec.taper ?? 1)) * 0.62;
      if (i < T - 1) tier(0, 0, at(i), at(i + 1), (y, o) => round(W * k + 2 * o, Dp * k + 2 * o, RN), { smooth: 1 });
      else tier(0, 0, at(i), at(i + 1), (y, o) => rect(W * b + 2 * o, Dp * b + 2 * o));
    }
  if (S === 'waisted')
    tier(
      0,
      0,
      0,
      H,
      (y, o) => {
        const u = Math.min(1, y / H),
          k = 0.42 + 0.58 * Math.pow(1 - u, 2.2) + 0.34 * u * u * u;
        return round(W * k + 2 * o, Dp * k + 2 * o, RN);
      },
      { smooth: 1, inner: 0.66 },
    );
  if (S === 'crowned')
    tier(0, 0, 0, H, (y, o) => {
      const u = y / H,
        k = 0.74 - 0.16 * Math.sin(u * 2.6) + 0.42 * Math.pow(cl((u - 0.55) / 0.45), 1.8);
      return turn(rect(W * k + 2 * o, Dp * k + 2 * o, W * k * 0.29), 0);
    });
  if (S === 'stacked')
    for (let i = 0; i < T; i++) {
      const k = 1 - (i * 0.3) / T,
        a = (i % 2 ? 1 : -1) * (i ? 0.16 : 0),
        sx = (i % 2 ? 1 : -1) * (i ? 1.4 : 0);
      tier(sx, 0, snap((H * i) / T), snap((H * (i + 1)) / T), (y, o) =>
        turn(rect(W * k + 2 * o, Dp * k + 2 * o, cut), a),
      );
    }
  if (S === 'twin') {
    tier(0, 0, 0, FH * 4, (y, o) => rect(W + 2 * o, Dp + 2 * o, cut));
    for (const s of [-1, 1])
      tier(s * W * 0.29, 0, FH * 4, snap(H * (s < 0 ? 1 : 0.8)), (y, o) =>
        rect(W * 0.36 + 2 * o, Dp * 0.72 + 2 * o, cut * 0.5),
      );
  }
  if (S === 'bundle') {
    const L = [
      [0, -2, 0.5, 1],
      [-0.31, 0, 0.36, 0.82],
      [0.31, 0, 0.36, 0.9],
      [-0.19, 0.24, 0.32, 0.62],
      [0.19, 0.24, 0.32, 0.7],
      [0, 0.33, 0.3, 0.5],
    ];
    for (const [x, z, r, h] of L)
      tier(
        x * W,
        (z < -1 ? -0.1 : z) * Dp,
        0,
        snap(H * h),
        (y, o) => round(W * r + 2 * o, W * r + 2 * o, D ? q_(20, 10) : 6),
        { smooth: 1, pipe: 1 },
      );
  }
  const top = shafts.reduce((a, b) => (b.y1 > a.y1 ? b : a)),
    rows = D > 1 ? 3 : 100,
    sm = S === 'round' || S === 'waisted';
  return { shafts, top, S, snap, rows };
}
