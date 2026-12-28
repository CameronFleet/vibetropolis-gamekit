// Ornaments that belong to the walls: arcades, columns, bands, pipes, bridges. One function for each kind; its numbers are in format.js.
import { rgb } from './format.js';
import { TAU, FH, mix } from './base.js';

export function built(all) {
  const {
    each,
    D,
    sides,
    K,
    foot,
    archway,
    lamp,
    skin,
    trim,
    col,
    lid,
    cyl,
    q_,
    box,
    bar,
    snap,
    walk,
    some,
    shafts,
    edge,
    P0,
    V3,
    quad,
    Z,
    M,
    pieces,
    H,
    W,
    Dp,
    R,
    ball,
  } = all;
  return {
    arcade: o =>
      each(o.on || 'all', s => {
        if (!D) return;
        const h = o.high || FH * 2,
          n = o.rows || 1;
        for (let r = 0; r < n; r++)
          for (const q of sides(s, s.y0 + r * h, 0.05, (o.gap || 4) / Math.min(1, K * 2))) {
            if (s === foot && !r && Math.abs(q.x) < 5 && q.n[2] > 0.7) continue;
            archway(q, q.l, h, 1);
            if (D > 1) lamp(q.x + q.n[0] * 0.7, q.y + h * 0.55, q.z + q.n[2] * 0.7, 0.22);
          }
        for (let r = 1; r <= n; r++)
          skin(s, s.y0 + r * h - 0.35, s.y0 + r * h + 0.15, 1.35, 1, trim, col[1], 0, s.y0, 1);
        lid({ ...s }, s.y0 + n * h + 0.15, 1.35, trim, col[1]);
      }),
    columns: o =>
      each(o.on || 'foot', s => {
        const h = o.high || FH * 4;
        for (const q of sides(s, s.y0, 1.1, o.gap || 4)) {
          if (s === foot && Math.abs(q.x) < 4.5 && q.n[2] > 0.7) continue;
          const r = o.r || 0.55;
          cyl(q.x, q.y + 0.5, q.z, r, r * 0.86, h - 1.2, { c: 1, base: q.y, n: q_(10, 4) });
          box(q.x, q.y, q.z, r * 2.7, 0.5, r * 2.7, { turn: [0, q.yaw, 0] });
          box(q.x, q.y + h - 0.8, q.z, r * 2.7, 0.8, r * 2.7, { turn: [0, q.yaw, 0] });
          lamp(q.x + q.n[0], q.y + 0.5, q.z + q.n[2], 0.3);
        }
        skin(s, s.y0 + h, s.y0 + h + 1.2, 2, 1, trim, col[1], 0, s.y0 + h - 5, 1);
        lid(s, s.y0 + h + 1.2, 2, trim, col[1]);
        lid(s, s.y0 + h, 2, trim, col[1], -1);
      }),
    lattice: o =>
      each('all', s => {
        const n = q_(o.count || 16, 8),
          L = q_(12, 4);
        for (let l = 0; l < L; l++)
          for (let i = 0; i < n; i++)
            for (const d of [1, -1]) {
              const pt = (l, a) => {
                const y = mix(s.y0, s.y1, l / L),
                  p = s.plan(y, 0.3),
                  r = Math.hypot(...p[0]);
                return [s.x + Math.sin(a) * r, y, s.z + Math.cos(a) * r];
              };
              const a = ((i + 0.5 + d * l * 0.5) / n) * TAU,
                a1 = a + ((d * 0.5) / n) * TAU,
                A = pt(l, a);
              if (l < 2 && Math.abs(A[0]) < 4.6 && A[2] > 0) continue;
              bar(A, pt(l + 1, a1), 0.42 - (0.16 * l) / L, { c: 1, n: 4, base: 0 });
            }
      }),
    vents: o =>
      each(o.on || 'all', s => {
        for (const u of o.at || [0.2, 0.4, 0.6, 0.8]) {
          const y = snap(mix(s.y0, s.y1, u));
          skin(s, y - 0.7, y + 0.5, 0.9, 1, trim, col[1], 0, y - 4, 1);
          lid(s, y + 0.5, 0.9, trim, col[1]);
          lid(s, y - 0.7, 0.9, trim, col[1], -1);
          if (D)
            for (const q of walk(s, y + 0.55, 0.35, 0, some(o.count || 14))) {
              box(q.x, q.y, q.z, 1, 0.5, 0.6, { turn: [0, q.yaw, 0], glow: 2.4 });
              lamp(q.x, q.y + 0.8, q.z, 0.75);
            }
        }
      }),
    pleats: o => {
      if (!D) return;
      shafts.forEach(s => {
        const p = s.plan(s.y0, 0);
        p.forEach((_, i) => {
          const e = edge(p, i),
            n = Math.max(2, Math.round(e.l / 2.4));
          for (let j = 0; j < n; j++) {
            const x = t => [s.x + mix(e.a[0], e.b[0], t), s.z + mix(e.a[1], e.b[1], t)],
              A = x(j / n),
              B = x((j + 1) / n),
              Mx = x((j + 0.5) / n),
              y0 = s.y0 + (s.y0 < 1 ? 9 : 1.4),
              y1 = s.y1 - 0.7,
              hh = y0 + (y1 - y0) * (0.32 + 0.68 * Math.abs(Math.sin(j * 1.7 + i + s.y0))),
              k = 1.25,
              T = [Mx[0] + e.n[0] * k, y0, Mx[1] + e.n[2] * k],
              i0 = P0();
            for (const [a, b, sg] of [
              [[A[0], y0, A[1]], T, 1],
              [T, [B[0], y0, B[1]], 1],
            ]) {
              const d = V3(b[0] - a[0], 0, b[2] - a[2]).normalize();
              const nn = [-d.z, 0, d.x];
              const ta = a === T ? hh : hh - 1,
                tb = b === T ? hh : hh - 1;
              quad(
                a,
                b,
                [b[0], tb, b[2]],
                [a[0], ta, a[2]],
                nn,
                Z,
                1,
                M('cloth'),
                y0,
                0.35,
                col[(j + i) % 4 === 0 ? 2 : 0],
              );
            }
            pieces.push([i0, P0() - i0, (hh * e.l) / n]);
          }
        });
      });
    },
    bridges: o => {
      for (const u of o.at || [0.34, 0.52, 0.7]) {
        const y = snap(H * u);
        box(0, y, 0, W * 0.3, 3, Dp * 0.3, { c: 2 });
        if (D) {
          for (const z of [-1, 1]) box(0, y + 0.9, z * Dp * 0.152, W * 0.28, 1.3, 0.1, { glow: 0.8 });
          lamp(0, y - 1, 5, 1.2);
        }
      }
    },
    pipes: o => {
      if (!D) return;
      for (const s of shafts.slice(o.from || 0, 3))
        for (const sd of [-1, 1]) {
          const w = W * 0.18 + 0.7,
            x = s.x + sd * w,
            y1 = s.y1 * (0.7 + 0.2 * R());
          bar([x, 0, Dp * 0.2], [x, y1, Dp * 0.2], 0.5, { m: 'metal', c: 1, n: 7 });
          ball(x, y1, Dp * 0.2, 0.8, { m: 'metal', c: 1 });
          for (let y = 6; y < y1; y += 9) cyl(x, y, Dp * 0.2, 0.75, 0.75, 0.5, { m: 'metal', c: 2, n: 8 });
        }
    },
    waves: o => {
      const n = o.count || 5;
      shafts.forEach((s, i) => {
        for (let j = 1; j <= n; j++) {
          const y = (s.y1 * j) / (n + 1),
            p = s.plan(y, 0.15),
            q = p.map(([x, z], k) => [s.x + x, y + Math.sin((k / p.length) * TAU * 3 + j) * 1.1, s.z + z]);
          if (D) q.forEach((a, k) => bar(a, q[(k + 1) % q.length], 0.16, { glow: 1.1 * (1 - j / (n + 3)), n: 4 }));
          lamp(s.x, y, s.z + W * 0.3, 0.6);
        }
      });
    },
    // a ledge at every so many storeys, all the way round; at the height of a sign over the street and before the door it stays away
    cornice: o =>
      each(o.on || 'all', s => {
        if (!D) return;
        const n = Math.round((s.y1 - s.y0) / FH),
          e = o.every || 1,
          k = o.out || 0.4;
        for (let i = e; i < n; i += e) {
          const y = s.y0 + i * FH;
          if (s === foot && y > 11 && y < 19.5) continue;
          s.plan(y, k).forEach((_, j) => {
            const A = edge(s.plan(y, 0), j),
              B = edge(s.plan(y, k), j),
              P = ([x, z], h) => [s.x + x, y + h, s.z + z];
            if (s === foot && y < 11 && A.n[2] > 0.7 && Math.min(Math.abs(A.a[0]), Math.abs(A.b[0])) < 4.5) return;
            quad(P(B.a, -0.16), P(B.b, -0.16), P(B.b, 0.16), P(B.a, 0.16), B.n, Z, 1, trim, y - 6, 0, col[1]);
            quad(P(A.b, -0.16), P(A.a, -0.16), P(B.a, -0.16), P(B.b, -0.16), [0, -1, 0], Z, 1, trim, y, 0, col[1]);
            quad(P(B.a, 0.16), P(B.b, 0.16), P(A.b, 0.16), P(A.a, 0.16), [0, 1, 0], Z, 1, trim, y, 0, col[1]);
          });
        }
      }),
    fins: o =>
      each(o.on || 'all', s => {
        if (!D) return;
        for (const q of sides(s, s.y0, 0.25, o.gap || 3))
          if (!(s === foot && Math.abs(q.x) < 4.5 && q.n[2] > 0.7))
            box(q.x, s.y0, q.z, 0.4, s.y1 - s.y0, 0.9, {
              turn: [0, q.yaw, 0],
              c: o.colour ? rgb(o.colour) : 1,
              base: s.y0,
            });
      }),
  };
}
