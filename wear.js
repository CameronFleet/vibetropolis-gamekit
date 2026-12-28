// Your game's own clothes and weapons on whoever walks in. The guide is WEAR.md, the types are wear.d.ts.
// You modelled them round one hero. fitter(hero) takes that hero's measurements and gives back functions that move each corner from the hero's surface to
// the same spot on the surface of the player's character. No item is named here and no character either.
// W is what parent.verseBody() returns. p and c: triangles as plain lists of positions and colours, nine numbers each, as W's own pieces. They are changed in place.
// big: by how much you make the figure smaller in your game, 1.33 where one unit is a metre (WEAR.md, "Which size"). Your measurements and items stay as they are.
// Needs nothing else, so a game can carry a copy of this one file.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const at = (L, y) => { let i = 0; const up = L[1][0] > L[0][0]; while (i < L.length - 2 && (up ? L[i + 1][0] < y : L[i + 1][0] > y)) i++; const t = clamp((y - L[i][0]) / (L[i + 1][0] - L[i][0] || 1), 0, 1); return L[i].map((v, k) => mix(v, L[i + 1][k], t)); };
// a direction pushed out from a circle to a rounded square
const square = (u, v, e) => { const d = Math.hypot(u, v); return e <= 2 || d < 1e-6 ? 1 : (Math.abs(u / d) ** e + Math.abs(v / d) ** e) ** (-1 / e); };
const each = (p, from, to, f) => { for (let i = from; i < to; i += 3) { const q = f(p[i], p[i + 1], p[i + 2]); p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; } };
// big flat faces are divided first, or they would cut through a rounder body
const fine = (p, c, from, to, most) => {
  // A null colour list denotes an already tessellated indexed mesh. Keep its vertex order.
  if (c === null) return to;
  const P = [], C = [], todo = []; for (let i = to - 9; i >= from; i -= 9) todo.push([p.slice(i, i + 9), c.slice(i, i + 9)]);
  while (todo.length) { const [q, k] = todo.pop(), l = [0, 3, 6].map(i => Math.hypot(...[0, 1, 2].map(e => q[(i + 3) % 9 + e] - q[i + e]))), m = Math.max(...l); if (!(m > most)) { for (const v of q) P.push(v); for (const v of k) C.push(v); continue; } const a = l.indexOf(m) * 3, b = (a + 3) % 9, o = (a + 6) % 9, cut = L => { const A = L.slice(a, a + 3), B = L.slice(b, b + 3), O = L.slice(o, o + 3), M = A.map((v, i) => (v + B[i]) / 2); return [[...A, ...M, ...O], [...M, ...B, ...O]]; }, x = cut(q), y = cut(k); todo.push([x[1], y[1]], [x[0], y[0]]); }
  const tail = p.slice(to), ends = c.slice(to); p.length = c.length = from; for (const L of [P, tail]) for (const v of L) p.push(v); for (const L of [C, ends]) for (const v of L) c.push(v); return from + P.length; };
const times = (o, k) => typeof o === 'number' ? o * k : Array.isArray(o) ? o.map(v => times(v, k)) : Object.fromEntries(Object.entries(o).map(([n, v]) => [n, times(v, k)]));
const NEEDS = { spot: ['trunk', 'hip', 'shoulder', 'collar'], trunk: ['trunk', 'hip', 'shoulder', 'collar'], head: ['head'], hand: ['arm'], leg: ['leg'], limb: ['upper'], cloak: ['cloak', 'hip', 'shoulder', 'collar'], size: [] };
export function fitter(mine, big = 1) {
  const hero = times(mine, big), { hip, shoulder, collar, head: H0, arm: A, leg: F } = hero, high = H0 ? H0.top - H0.brow : 1;
  const height = (S, y) => { const T = S.trunk; return y < hip ? T.ride ? T.waist - (hip - y) * S.scale * 0.5 : T.waist * y / hip : y < shoulder ? mix(T.waist, T.top, (y - hip) / (shoulder - hip)) : y < collar ? mix(T.top, Math.max(T.collar, T.top + 0.01), (y - shoulder) / (collar - shoulder)) : Math.max(T.collar, T.top + 0.01) + (y - collar) * S.scale; };
  function spot(W, x, y, z) {
    const S = W.sizes, h = at(hero.trunk, y)[1], Y = height(S, y), [, a, b, dx, dz, e] = Y >= S.trunk.waist || S.trunk.ride ? at(S.trunk.rings, Y) : at(S.low, Y); let u = x / h, v = z / h; const d = Math.hypot(u, v), grow = (d < 0.8 ? 1.3 : d < 1.2 ? (1.04 + (d - 0.8) * 0.4) / d : 1) * square(u, v, e);
    return [dx + u * grow * a, Y, dz + v * grow * b];
  }
  const trunk = (W, p, c, from, to) => each(p, from, fine(p, c, from, to, 0.2), (x, y, z) => spot(W, x, y, z));
  // hats, helmets, hoods
  function head(W, p, c, from) {
    fine(p, c, from, p.length, 0.3);
    const H = W.sizes.head, B = at(H.rings, H.brow), k = (B[1] + B[2])  / (2 * H0.half), tall = Math.max(H.top - H.brow, 0.25 * k);
    each(p, from, p.length, (x, y, z) => { let u = x / H0.half, v = z / H0.half, w = (y - H0.brow) / high, r = B; const near = w > 0 ? Math.hypot(u, v, w) : Math.hypot(u, v); if (near > 0.5 && near < 1.09) { const f = 1.09 / near; u *= f; v *= f; if (w > 0) w *= f; } // never under the skull
      if (w > 0) { const n = Math.hypot(u, v), f = H.round > 2 && n + w > 0.01 ? Math.hypot(n, w) / (n ** H.round + w ** H.round) ** (1 / H.round) : 1, g = square(u, v, B[5]); u *= f * g; v *= f * g; w *= f; return [r[3] + u * r[1], H.brow + (w < 1 ? w * tall : tall + (w - 1) * high * k), r[4] + v * r[2]]; }
      const Y = y > H0.chin ? mix(H.lid ? H.brow - 0.4 * k : H.chin, H.brow, (y - H0.chin) / (H0.brow - H0.chin)) : (H.lid ? H.brow - 0.4 * k : H.chin) - (H0.chin - y) * k, q = at(H.rings, Y), a = Math.max(q[1], B[1] * 0.9), b = Math.max(q[2], B[2] * 0.9), g = square(u, v, B[5]); return [B[3] + u * g * a, Y, B[4] + v * g * b]; });
  }
  // gloves, bracers, rings: counted from the elbow
  function hand(W, side, p, colours, from) {
    const h = W.sizes.sides[side].hand; if (!h) { p.length = from; if (colours) colours.length = from; return; } fine(p, colours, from, p.length, 0.16); const [hx, hy, hz] = h.at, [a, b, c] = h.size;
    each(p, from, p.length, (x, y, z) => { const t = clamp(-y / A.fist, 0, 1.6), f = clamp((-y - A.wrist) / 0.05, 0, 1), s = Math.min(t, 1); return [hx * s + x * mix(h.arm[0] / A.arm, a * 1.12 / A.half, f), y > -A.fist ? hy * t : hy + (y + A.fist) * b * 1.12 / A.tall, hz * s + z * mix(h.arm[1] / A.arm, c * 1.12 / A.half, f)]; });
  }
  // greaves and boots: counted from the knee
  function leg(W, side, p, colours, from) {
    const L = W.sizes.sides[side].leg; if (!L) { p.length = from; if (colours) colours.length = from; return; } fine(p, colours, from, p.length, 0.16); const [lo, hi] = L.foot, ankle = L.shin[0][0], in_ = 1.06;
    each(p, from, p.length, (x, y, z) => { if (y < -F.boot) { const mx = (lo[0] + hi[0]) / 2, mz = (lo[2] + hi[2]) / 2; return [mx + x / F.half[0] * (hi[0] - lo[0]) / 2 * in_, mix(lo[1], Math.min(hi[1], ankle + 0.02), (y + F.sole) / (F.sole - F.boot)), mz + (z - F.forward) / F.half[1] * (hi[2] - lo[2]) / 2 * in_]; } const Y = y > 0 ? y * L.shin[24][0] : y * ankle / -F.ankle, r = at(L.shin, Math.min(Y, L.shin[24][0])); return [r[3] + x / F.shin * r[1], y > 0 ? y * W.sizes.scale : Y, r[4] + z / F.shin * r[2]]; });
  }
  // padded sleeves and thigh guards: counted from the shoulder down to the elbow, or from the hip down to the knee. kind: 'arm' or 'leg'
  const upper = new WeakMap();
  function measure(l, end) {
    if (upper.has(l)) return upper.get(l); const len = Math.hypot(...end) || 0.01, d = end.map(v => v / len), g = 1 / (1 - Math.min(0.999, d[1])), q = l.up.p;
    // the shortest turn that takes straight down to where this elbow or knee is, and back
    const turn = (x, y, z) => { const s = (x * d[0] + z * d[2]) * g; return [x - d[0] * (y + s), x * d[0] - y * d[1] + z * d[2], z - d[2] * (y + s)]; }, back = (x, y, z) => { const s = x * d[0] + z * d[2]; return [x - d[0] * (s * g - y), y * -d[1] - s, z - d[2] * (s * g - y)]; };
    const rows = [0.15, 0.35, 0.55, 0.75, 0.92].map(t => { const b = [9, -9, 9, -9], y = -t * len; for (let i = 0; i < q.length; i += 9) { const P = [0, 3, 6].map(e => back(q[i + e], q[i + e + 1], q[i + e + 2])); for (let e = 0; e < 3; e++) { const A = P[e], B = P[(e + 1) % 3]; if ((A[1] - y) * (B[1] - y) > 0 || A[1] === B[1]) continue; const k = (y - A[1]) / (B[1] - A[1]), x = mix(A[0], B[0], k), z = mix(A[2], B[2], k); b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], z); } } return b[1] < b[0] ? null : [t, (b[1] - b[0]) / 2, (b[3] - b[2]) / 2, (b[0] + b[1]) / 2, (b[2] + b[3]) / 2]; }).filter(Boolean);
    const m = { len, turn, rows }; upper.set(l, m); return m;
  }
  function limb(W, kind, side, p, colours, from) {
    const l = (kind === 'arm' ? W.arms : W.legs)[side], M = measure(l, l.elbow || l.knee), [long, half] = hero.upper[kind]; if (!M.rows.length) { p.length = from; if (colours) colours.length = from; return; } fine(p, colours, from, p.length, 0.16); if (M.rows.length < 2) M.rows.push([M.rows[0][0] + 1, ...M.rows[0].slice(1)]);
    each(p, from, p.length, (x, y, z) => { const t = -y / long, r = at(M.rows, clamp(t, 0, 1)); return M.turn(r[3] + x / half * r[1], -t * M.len, r[4] + z / half * r[2]); });
  }
  // a cloak is a sheet behind him: as wide as the shoulders or what is carried, in one straight fall past whatever sticks out. Gives the place it hangs from
  function cloak(W, p) {
    const S = W.sizes, k = S.scale, top = height(S, hero.cloak.top), wide = Math.max(S.shoulder[0], S.pack, at(S.trunk.rings, S.trunk.top)[1]) / hero.cloak.half, out = 0.055 * k; let z0 = 0, fall = 0.03;
    for (const [y, z] of S.back) if (y > top - (top - 0.1) * 0.12) z0 = Math.min(z0, z); for (const [y, z] of S.back) if (top - y > 0.12 * k) fall = Math.max(fall, (z0 - z) / (top - y));
    // never a slide: what is left of a steep one is hung further out instead
    if (fall > 0.22) { fall = 0.22; const from = z0; for (const [y, z] of S.back) if (y < top) z0 = Math.min(z0, z + fall * (top - y)); z0 = Math.max(z0, from - 0.5 * k); }
    each(p, 0, p.length, (x, y, z) => { const Y = height(S, hero.cloak.top + y); return [x * wide, Y - top, z * k - fall * (top - Y)]; }); return [0, top, z0 - out];
  }
  // weapons: small for somebody small, only a little bigger for somebody tall
  const size = W => { const s = W.sizes.scale; return s > 1 ? Math.min(1.3, 1 + (s - 1) * 0.35) : Math.max(0.3, s); };
  const grow = (p, from = 0, to = p.length) => { if (big !== 1) for (let i = from; i < to; i++) p[i] *= big; }, F0 = {
    spot: (W, x, y, z) => spot(W, x * big, y * big, z * big), trunk(W, p, c, from, to) { grow(p, from, to); trunk(W, p, c, from, to); }, head(W, p, c, from) { grow(p, from); head(W, p, c, from); }, hand(W, side, p, c, from) { grow(p, from); hand(W, side, p, c, from); },
    leg(W, side, p, c, from) { grow(p, from); leg(W, side, p, c, from); }, limb(W, kind, side, p, c, from) { grow(p, from); limb(W, kind, side, p, c, from); }, cloak(W, p) { grow(p); return cloak(W, p); }, size: W => size(W) * big };
  for (const k in F0) { const gone = NEEDS[k].filter(n => mine[n] === undefined), f = F0[k]; if (gone.length) F0[k] = () => { throw Error(`wear.js: ${k}() needs ${gone.join(', ')} of your hero`); }; else F0[k] = f; }
  return F0;
}
