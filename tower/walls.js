// Walls, roofs, ledges and neon round an outline, and the places round a storey where things stand.
import { FH, mix } from './base.js';

export function walls(all) {
  const { rows, top, S, D, bay, quad, vert, trim, col, light } = all;
  let U = 0;
  const edge = (p, i) => {
    const a = p[i],
      b = p[(i + 1) % p.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return { a, b, l, n: [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l] };
  };
  const out = (p, i) => {
    const e = edge(p, i),
      f = edge(p, (i + p.length - 1) % p.length),
      x = e.n[0] + f.n[0],
      z = e.n[2] + f.n[2],
      l = Math.hypot(x, z) || 1;
    return [x / l, 0, z / l];
  };
  // a wall round an outline. k 0: with windows
  const skin = (s, y0, y1, o, k, m, c, g = 0, base = s.y0, r = rows) => {
    const p0 = s.plan(y0, o),
      nf = Math.max(1, Math.round((y1 - y0) / FH / r)),
      curved = (s === top && (S === 'waisted' || S === 'crowned' || S === 'round')) || S === 'round',
      nn = k && !curved ? 1 : curved ? (k ? 1 : D ? Math.max(nf, 6) : S === 'round' ? 1 : 4) : nf,
      u0 = U;
    let u = 0;
    for (let i = 0; i < p0.length; i++) {
      const L = edge(p0, i).l,
        b = k ? 1 : Math.max(1, Math.round(L / bay)),
        cells = k ? 1 : Math.max(1, Math.ceil(b / (D > 1 ? 3 : 100)));
      for (let f = 0; f < nn; f++) {
        const ya = mix(y0, y1, f / nn),
          yb = mix(y0, y1, (f + 1) / nn),
          pa = s.plan(ya, o),
          pb = s.plan(yb, o),
          A = edge(pa, i),
          B = edge(pb, i),
          na = s.smooth ? out(pa, i) : A.n,
          nb = s.smooth ? out(pa, (i + 1) % pa.length) : A.n;
        for (let q = 0; q < cells; q++) {
          const t = q / cells,
            w = (q + 1) / cells,
            X = (e, t, y) => [s.x + mix(e.a[0], e.b[0], t), y, s.z + mix(e.a[1], e.b[1], t)],
            nm = t => {
              const n = na.map((v, j) => mix(v, nb[j], t)),
                l = Math.hypot(...n);
              return n.map(v => v / l);
            };
          quad(
            X(A, t, ya),
            X(A, w, ya),
            X(B, w, yb),
            X(B, t, yb),
            [nm(t), nm(w), nm(w), nm(t)],
            [
              [u0 + u + b * t, ya / FH],
              [u0 + u + b * w, ya / FH],
              [u0 + u + b * w, yb / FH],
              [u0 + u + b * t, yb / FH],
            ],
            k,
            m,
            base,
            g,
            c,
          );
        }
      }
      u += b;
    }
    if (!k) U += u + 3;
  };
  const lid = (s, y, o, m, c, dir = 1) => {
    const p = s.plan(y, o);
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length];
      for (const q of dir > 0 ? [a, b, [0, 0]] : [b, a, [0, 0]])
        vert([s.x + q[0], y, s.z + q[1]], [0, dir, 0], [0, 0], 1, m, y, 0, c);
    }
  };
  const ledge = (s, y, o, h, c = 1, m = trim) => {
    if (!D) return lid(s, y, 0, m, col[c]);
    skin(s, y - h, y, o, 1, m, col[c], 0, y - 8, 1);
    lid(s, y, o, m, col[c]);
    if (D) lid(s, y - h, o, m, col[c], -1);
  };
  const neon = (s, y, o, h = 0.3, g = 1) => skin(s, y - h / 2, y + h / 2, o, 2, trim, light, g, y, 1);
  // places round a storey: every `gap` metres, or n of them
  const walk = (s, y, o, gap, n) => {
    const p = s.plan(y, o),
      L = p.map((_, i) => edge(p, i)),
      all = L.reduce((q, e) => q + e.l, 0),
      k = n || Math.max(3, Math.round(all / gap)),
      res = [];
    let i = 0,
      done = 0;
    for (let j = 0; j < k; j++) {
      const w = ((j + 0.5) / k) * all;
      while (done + L[i].l < w) done += L[i++].l;
      const e = L[i],
        t = (w - done) / e.l;
      res.push({
        x: s.x + mix(e.a[0], e.b[0], t),
        z: s.z + mix(e.a[1], e.b[1], t),
        y,
        n: e.n,
        yaw: Math.atan2(e.n[0], e.n[2]),
        l: all / k,
      });
    }
    return res;
  };
  const sides = (s, y, o, gap) => {
    const p = s.plan(y, o),
      res = [];
    p.forEach((_, i) => {
      const e = edge(p, i),
        k = Math.max(1, Math.round(e.l / gap));
      if (e.l < gap * 0.6 && !s.smooth) return;
      for (let j = 0; j < k; j++) {
        const t = (j + 0.5) / k;
        res.push({
          x: s.x + mix(e.a[0], e.b[0], t),
          z: s.z + mix(e.a[1], e.b[1], t),
          y,
          n: e.n,
          yaw: Math.atan2(e.n[0], e.n[2]),
          l: e.l / k,
        });
      }
    });
    return res;
  };
  return { edge, skin, lid, ledge, neon, walk, sides };
}
