// The picture of a sign for the graphics chip. Not a drawing of the letters but, for every point, how far it is to their edge (red) and how much of it a letter covers (green): out of that the material (sign.shade.js) carves, bends, cuts and lights them, sharp from near.
//   signField(line, pen, { rows, shape, strange }) -> { big: Uint8Array, SIZE.w x SIZE.h, two bytes a point; small: 4 times smaller, one byte: cover only; ratio }     line: ['Coin Field', 'by Example']
//   A sign's own shape fills the picture from its upper left corner as far as it goes. strange(letter): a picture of a letter we haven't drawn (deviceLetter), or nothing. Runs in a worker as well; every letter is worked out once
import { arrange } from './sign.words.js'; import { row, shapes, wide, ours, signs } from './sign.pen.js';
export const SIZE = { w: 960, h: 320, less: 4, reach: 20 }; // points; reach: so far from the edge the distance is known
const CAP = 96, FINE = 2, PAD = 26, UP = Math.round(CAP * .42), made = new Map(); // a letter is worked out CAP high from points FINE times finer
/** The layout of a sign: arrange() with these letters. body(): how large it is */
export const layout = (line, pen, { shape, rows } = {}) => arrange(line, t => wide(t, pen), shape, rows);

// squared distance to the nearest point that is set, row by row and column by column (Felzenszwalb and Huttenlocher's way)
function far(on, w, h) {
  const F = new Float32Array(w * h), n = Math.max(w, h), f = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1); for (let i = 0; i < F.length; i++) F[i] = on[i] ? 0 : 1e6;
  const line = (o, s, m) => { let k = 0; v[0] = 0; z[0] = -1e9; z[1] = 1e9; for (let i = 0; i < m; i++) f[i] = F[o + i * s]; for (let q = 1; q < m; q++) { let a; do { const p = v[k]; a = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p); } while (a <= z[k] && --k > -1); k++; v[k] = q; z[k] = a; z[k + 1] = 1e9; } k = 0; for (let q = 0; q < m; q++) { while (z[k + 1] < q) k++; const d = q - v[k]; F[o + q * s] = d * d + f[v[k]]; } };
  for (let x = 0; x < w; x++) line(x, w, h); for (let y = 0; y < h; y++) line(y * w, 1, w); return F;
}
// flat pieces into points: a point is set when its middle lies in one of them
function fill(on, w, h, L) { for (const p of L) { let a = 1e9, b = -1e9; for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); } for (let y = Math.max(0, Math.ceil(a - .5)); y <= Math.min(h - 1, b - .5); y++) { let l = 1e9, r = -1e9; for (let i = 0; i < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length], m = y + .5; if (y0 <= m === y1 <= m) continue; const x = x0 + (m - y0) / (y1 - y0) * (x1 - x0); l = Math.min(l, x); r = Math.max(r, x); } if (r > l) on.fill(1, y * w + Math.max(0, Math.ceil(l - .5)), y * w + Math.min(w, Math.floor(r - .5) + 1)); } } }
/** One letter: { w, h, d: distance to its edge in points of CAP, inside positive } */
function letter(c, pen, strange) {
  const key = pen + c; if (made.has(key)) return made.get(key); const s = shapes(c, pen), alien = !s && strange?.(c); if (!s && !alien) return null; const K = CAP * FINE, span = s ? s.w : alien.w / alien.cap, w = Math.ceil(span * CAP) + PAD * 2, h = CAP + UP * 2, W = w * FINE, H = h * FINE, on = new Uint8Array(W * H);
  if (s) fill(on, W, H, s.L.map(p => p.map(([x, y]) => [x * K + PAD * FINE, (UP + CAP) * FINE - y * K]))); else for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = Math.round((x - PAD * FINE) / K * alien.cap), v = Math.round((y - UP * FINE) / K * alien.cap) + alien.top; if (u >= 0 && u < alien.w && v >= 0 && v < alien.h && alien.on[v * alien.w + u]) on[y * W + x] = 1; }
  const out = far(on, W, H), off = far(on.map(v => 1 - v), W, H), d = new Float32Array(w * h), e = i => (on[i] ? Math.sqrt(off[i]) - .5 : .5 - Math.sqrt(out[i])) / FINE; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * FINE * W + x * FINE; d[y * w + x] = (e(i) + e(i + 1) + e(i + W) + e(i + W + 1)) / 4; }
  const q = { w, h, d }; if (made.size > 400) made.clear(); made.set(key, q); return q;
}
export function signField(line, pen, o = {}) {
  const { w: W, h: H, less, reach } = SIZE, A = layout(line, pen, o), hi = Math.min(H, W / A.ratio), D = new Float32Array(W * H).fill(-reach);
  for (const { text, x, y, size } of A.rows) { const L = row(text, pen), k = size * hi / CAP, x0 = x * hi - L.wide * CAP * k / 2, y0 = y * hi; for (const [c, at] of L) { const q = letter(c, pen, o.strange); if (!q) continue; const l = x0 + (at * CAP - PAD) * k, t = y0 - (CAP + UP) * k; for (let v = Math.max(0, Math.ceil(t)); v < Math.min(H, t + (q.h - 1) * k); v++) { const b = (v + .5 - t) / k - .5, j = Math.min(q.h - 2, Math.max(0, Math.floor(b))), g = b - j; for (let u = Math.max(0, Math.ceil(l)); u < Math.min(W, l + (q.w - 1) * k); u++) { const a = (u + .5 - l) / k - .5, i = Math.min(q.w - 2, Math.max(0, Math.floor(a))), f = a - i, n = j * q.w + i, e = ((q.d[n] * (1 - f) + q.d[n + 1] * f) * (1 - g) + (q.d[n + q.w] * (1 - f) + q.d[n + q.w + 1] * f) * g) * k; if (e > D[v * W + u]) D[v * W + u] = e; } } } }
  const big = new Uint8Array(W * H * 2), w = W / less, h = H / less, small = new Uint8Array(w * h), cl = v => Math.max(0, Math.min(255, Math.round(v))); for (let i = 0; i < D.length; i++) { big[i * 2] = cl((D[i] / reach * .5 + .5) * 255); big[i * 2 + 1] = cl((D[i] + .5) * 255); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let v = 0; v < less; v++) for (let u = 0; u < less; u++) s += big[((y * less + v) * W + x * less + u) * 2 + 1]; small[y * w + x] = cl(s / less / less); } return { big, small, ratio: A.ratio };
}
/** The letters of a line that we haven't drawn, each once */
export const alien = line => [...new Set(line.flatMap(signs))].filter(c => !ours(c));
/** Such a letter from the device's own ones, as points: { on, w, h, top, cap }. Needs a page or a worker that can draw */
export function deviceLetter(c, make = () => typeof document === 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas')) {
  const cap = 120, k = make(), w = /[⺀-鿿가-힯＀-￯]/.test(c) ? 126 : 100, h = 200; k.width = w; k.height = h; const g = k.getContext('2d', { willReadFrequently: true }); g.font = `700 ${cap / .72}px system-ui, "Hiragino Sans", "Noto Sans", sans-serif`; g.textAlign = 'center'; g.fillText(c, w / 2, 40 + cap, w); const d = g.getImageData(0, 0, w, h).data, on = new Uint8Array(w * h); for (let i = 0; i < on.length; i++) on[i] = d[i * 4 + 3] > 127 ? 1 : 0; k.width = k.height = 0; return { on, w, h, top: 40, cap };
}
