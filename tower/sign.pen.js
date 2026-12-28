// The pens: how the ways of sign.letters.js become letters with a body. roman a chisel (thick and thin, serifs), round a bent tube, block a broad flat stroke, race the same leaning forward, forged hammered iron with flared ends.
//   shapes('A', 'roman') -> { w, L } w: width of the letter, L: flat pieces with corners [[x, y], ...], each bulging outwards only; together they are the letter
//   wide(text, 'roman'), row(text, 'roman') -> [[letter, x], ...]: how wide a word is and where each letter stands, letters 1 high. No page needed
import { LETTERS, MARKS, SAME, strokes } from './sign.letters.js';
const SQ = .5523, PEN = { // t: thickness; wide: letters so much wider; even: all nearly equally wide; gap, space: between letters and words; k, n: curves (strokes()); round ends
  roman: { t: .165, thin: .07, wide: 1, even: 0, gap: .162, space: .44, k: SQ, n: 12, serif: 1 }, round: { t: .125, wide: .92, even: .15, gap: .165, space: .46, k: SQ, n: 12, round: 1 }, block: { t: .215, wide: .74, even: .5, gap: .125, space: .34, k: .8, n: 10 }, race: { t: .215, wide: .8, even: .5, gap: .125, space: .34, k: .78, n: 10, lean: .2 }, forged: { t: .2, wide: .8, even: .4, gap: .125, space: .36, k: .62, n: 3, flare: .32 } };
export const PENS = Object.keys(PEN);
const rad = Math.PI / 180, cap = c => { const [b, ...m] = [...c.normalize('NFD')], a = SAME[b] || b; return Object.hasOwn(LETTERS, a) && m.every(q => MARKS[q.codePointAt(0)]) ? [a, m.map(q => MARKS[q.codePointAt(0)])] : null; };
/** The signs of a word one by one, in capitals; a letter and its accents are one */
export const signs = text => [...String(text).normalize('NFC').toUpperCase().matchAll(/\P{M}\p{M}*/gu)].map(m => m[0]);
/** Is this one of ours? If not, the device's own letters stand in (sign.field.js) */
export const ours = c => c === ' ' || !!cap(c);
// how much wider than the way the letter is on each side is half a stroke; a letter that isn't ours counts as square (Japanese) or a bit narrower
const body = (c, pen) => { const P = PEN[pen], q = cap(c); if (!q) return /[⺀-鿿가-힯＀-￯]/.test(c) ? 1.05 : .72 * P.wide + .1; const w = LETTERS[q[0]][0]; return (w < .3 ? w : w + (.6 - w) * P.even) * P.wide; };
// Letters stand so that the free space between any two is equally large to the eye: at ten heights it is measured how far apart they are, a deep hollow counts only as far as REACH
const TEN = 10, REACH = .2, sides = new Map(), side = (c, pen) => { const key = pen + c; if (sides.has(key)) return sides.get(key); const s = shapes(c, pen), w = body(c, pen), t = PEN[pen].t / 2, l = Array(TEN).fill(s ? 9 : -t), r = Array(TEN).fill(s ? -9 : w + t); for (const p of s?.L || []) for (let i = 0; i < TEN; i++) { const y = (i + .5) / TEN; for (let j = 0; j < p.length; j++) { const [x0, y0] = p[j], [x1, y1] = p[(j + 1) % p.length]; if (y0 <= y === y1 <= y) continue; const x = x0 + (y - y0) / (y1 - y0) * (x1 - x0); l[i] = Math.min(l[i], x); r[i] = Math.max(r[i], x); } } const X = s ? s.L.flat().map(p => p[0]) : [-t, w + t], lo = Math.min(...X), hi = Math.max(...X), q = { l: l.map(v => v > 8 ? lo + .1 : v), r: r.map(v => v < -8 ? hi - .1 : v), lo, hi }; if (sides.size > 600) sides.clear(); sides.set(key, q); return q; };
export function row(text, pen) {
  const P = PEN[pen], L = []; let x = 0, was = null, end = 0; for (const c of signs(text)) { if (c === ' ') { if (was) { x = end + P.space; was = null; } continue; } const q = side(c, pen); if (!was) x -= q.lo; else { const D = q.l.map((l, i) => l - was.r[i]), near = Math.min(...D), base = -near + P.gap * .45; let k = base; for (let i = 0; i < 40; i++, k += .01) if (D.reduce((s, d) => s + Math.min(REACH, d + k), 0) / TEN >= P.gap) break; x += k; }
    L.push([c, x]); end = x + q.hi; was = q; } return Object.assign(L, { wide: end });
}
export const wide = (text, pen) => row(text, pen).wide;

export function shapes(c, pen) {
  const P = PEN[pen], q = cap(c), out = []; if (!q) return null; const w0 = LETTERS[q[0]][0], w = body(c, pen), sx = w0 ? w / w0 : P.wide, h = P.serif ? P.thin / 2 : P.t / 2, low = P.serif ? 0 : h, X = ([x, y]) => [x * sx, low + y * (1 - 2 * low)];
  // how thick the pen is in this direction: a chisel held at 30 degrees; the others are the same all round
  const t = (dx, dy, thick) => !P.serif ? P.t : thick ? P.t : Math.max(P.thin, P.t * Math.abs(Math.sin(Math.atan2(dy, dx) - 28 * rad)));
  const put = (way, mark) => { for (const s of strokes(way, P.n, P.k)) {
    if (s.not && P.serif) continue; const p = s.p.map(mark ? ([x, y]) => [x + w / 2, y + low * .4] : X), n = p.length, N = s.shut ? n : n - 1; if (N < 1) continue; const seg = []; let all = 0; const len = Array.from({ length: N }, (_, i) => { const a = p[i], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); all += l; return l; }); let run = 0;
    for (let i = 0; i < N; i++) { const a = p[i], b = p[(i + 1) % n], l = len[i] || 1e-6, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], k = (mark ? .8 : 1) * t(d[0], d[1], s.thick) / 2, fl = r => P.flare && !s.shut && !mark ? 1 + P.flare * Math.max(0, 1 - Math.min(s.a ? r : 9, s.b ? all - r : 9) / .3) : 1; seg.push({ a, b, d, ka: k * fl(run), kb: k * fl(run + l) }); run += l; }
    // the ends: flat ones go on until they are cut off level with the other letters
    if (!s.shut && !P.round && !mark) for (const [g, e, o] of [[seg[0], 'a', -1], [seg.at(-1), 'b', 1]]) { const y = p[o < 0 ? 0 : n - 1][1], edge = Math.abs(y - low) < .01 || Math.abs(y - 1 + low) < .01; if (edge && Math.abs(g.d[1]) > .5) g[e] = [g[e][0] + g.d[0] * o * P.t, g[e][1] + g.d[1] * o * P.t]; }
    if (all < .01) { const [x, y] = p[0], r = P.t * (mark ? .5 : .56), y0 = P.round || mark ? y + (mark ? 0 : r - h) : r; out.push(P.round || P.serif ? disc([x, y0], r) : [[x - r, y0 - r], [x + r, y0 - r], [x + r, y0 + r], [x - r, y0 + r]]); continue; }
    for (const { a, b, d, ka, kb } of seg) out.push([[a[0] - d[1] * ka, a[1] + d[0] * ka], [b[0] - d[1] * kb, b[1] + d[0] * kb], [b[0] + d[1] * kb, b[1] - d[0] * kb], [a[0] + d[1] * ka, a[1] - d[0] * ka]]);
    for (let i = 0; i < (s.shut ? n : n - 2); i++) { const g = seg[i], e = seg[(i + 1) % N], c = g.b, k = g.d[0] * e.d[1] - g.d[1] * e.d[0]; if (P.round) { out.push(disc(c, P.t / 2 * (mark ? .8 : 1))); continue; } if (Math.abs(k) < 1e-4) continue; const o = k > 0 ? 1 : -1, u = [c[0] + g.d[1] * g.kb * o, c[1] - g.d[0] * g.kb * o], v = [c[0] + e.d[1] * e.ka * o, c[1] - e.d[0] * e.ka * o], r = ((v[0] - u[0]) * e.d[1] - (v[1] - u[1]) * e.d[0]) / k, m = Math.min(Math.max(r, 0), P.t * 2.6); out.push([c, u, [u[0] + g.d[0] * m, u[1] + g.d[1] * m], v]); }
    if (P.round) for (const e of [p[0], p[n - 1]]) out.push(disc(e, P.t / 2 * (mark ? .8 : 1)));
    if (P.serif && !mark && n < 6) for (const [on, g, e, k, o] of [[s.a, seg[0], p[0], seg[0].ka, -1], [s.b, seg.at(-1), p[n - 1], seg.at(-1).kb, 1]]) if (on) serif(e, [g.d[0] * o, g.d[1] * o], k);
  } };
  // a serif: a thin foot with a hollow on both sides, worked out in slices. d: the way the stroke runs out
  const serif = ([x, y], d, k) => { if (Math.abs(d[1]) > .55) { const o = Math.sign(d[1]), y0 = Math.abs(y) < .02 ? 0 : Math.abs(y - 1) < .02 ? 1 : y, f = .085, hh = .1; for (let i = 0; i < 5; i++) { const a = i / 5, b = (i + 1) / 5, r = u => k / Math.abs(d[1]) + f * (1 - u) ** 2.6, m = u => x - d[0] / d[1] * o * hh * u, ya = y0 - o * hh * a, yb = y0 - o * hh * b; out.push([[m(a) - r(a), ya], [m(a) + r(a), ya], [m(b) + r(b), yb], [m(b) - r(b), yb]]); } out.push([[x - k / Math.abs(d[1]) - f, y0], [x + k / Math.abs(d[1]) + f, y0], [x + k / Math.abs(d[1]) + f, y0 - o * .022], [x - k / Math.abs(d[1]) - f, y0 - o * .022]]); }
    else { const o = Math.sign(d[0]) || 1, up = y > .75 ? -1 : y < .25 ? 1 : 0, s = up ? .16 : .075; for (let i = 0; i < 4; i++) { const a = i / 4, b = (i + 1) / 4, r = u => P.thin * .5 + s * (1 - u) ** 2, e = u => x - o * .1 * u; const lo = u => up > 0 ? y - P.thin / 2 : y - r(u), hi = u => up < 0 ? y + P.thin / 2 : y + r(u); out.push([[e(a), lo(a)], [e(a), hi(a)], [e(b), hi(b)], [e(b), lo(b)]]); } } };
  for (const way of LETTERS[q[0]].slice(1)) put(way); const cutLow = /[,;Q()\/]/.test(q[0]) ? -.3 : 0, cutHigh = /[()\/]/.test(q[0]) ? 1.2 : 1, L = out.map(p => clip(clip(p, cutLow, 1), cutHigh, -1)).filter(p => p.length > 2); out.length = 0; for (const m of q[1]) put(m, true);
  const all = [...L, ...out]; return { w, L: P.lean ? all.map(p => p.map(([x, y]) => [x + (y - .5) * P.lean, y])) : all };
}
const disc = ([x, y], r) => Array.from({ length: 16 }, (_, i) => [x + Math.cos(i / 8 * Math.PI) * r, y + Math.sin(i / 8 * Math.PI) * r]);
// what lies above (s 1) or below (s -1) a height
const clip = (p, y, s) => { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], u = (a[1] - y) * s, v = (b[1] - y) * s; if (u >= 0) o.push(a); if (u >= 0 !== v >= 0) { const t = u / (u - v); o.push([a[0] + (b[0] - a[0]) * t, y]); } } return o; };
