// What several of the tower's files work with: materials by number, a storey's height, chance that is always the same, a flat piece cut by a box.
import { MATERIAL as WALLS } from './format.js';
const MATERIAL = [...WALLS, 'leaf'],
  TAU = Math.PI * 2,
  RAD = Math.PI / 180,
  FH = 3.4;
const rng = s => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, t) => a + (b - a) * t;
// a flat piece (corners as lists of numbers, the first three its place) cut by a box: what is inside, and what is left outside in pieces
const cut6 = (poly, box) => {
  const outside = [];
  let p = poly;
  for (let i = 0; i < 6 && p.length; i++) {
    const a = i >> 1,
      w = box[i],
      s = i & 1 ? -1 : 1,
      d = p.map(v => (v[a] - w) * s),
      A = [],
      B = [];
    for (let j = 0; j < p.length; j++) {
      const k = (j + 1) % p.length;
      (d[j] >= 0 ? A : B).push(p[j]);
      if (d[j] >= 0 !== d[k] >= 0) {
        const t = d[j] / (d[j] - d[k]),
          q = p[j].map((v, n) => v + (p[k][n] - v) * t);
        A.push(q);
        B.push(q);
      }
    }
    if (B.length > 2) outside.push(B);
    p = A.length > 2 ? A : [];
  }
  return [p, outside];
};

export { MATERIAL, TAU, RAD, FH, rng, cl, mix, cut6 };
