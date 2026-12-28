// What stands on the top storey, one function for each word of `crown`.
import { PLOT } from './format.js';
import { TAU } from './base.js';

export function crowns(all) {
  const { H, top, box, D, cyl, q_, THREE, add, bar, lamp, R, light, air, ball, V3, quad, Z, M, col, shafts } = all;
  // ---- crowns, on the top storey
  const Y = H + 0.5,
    tw = Math.max(...top.plan(H, 0).map(p => p[0])),
    td = Math.max(...top.plan(H, 0).map(p => p[1])),
    X = top.x,
    CR = {
      none: () => {},
      temple: () => {
        const a = tw * 0.96,
          b = td * 0.96,
          h = a * 1.05;
        for (let i = 0; i < 3; i++) box(0, Y + i * 0.5, 0, a * 2.1 - i * 0.8, 0.5, b * 2.1 - i * 0.8);
        const y = Y + 1.5,
          n = 6;
        for (let i = 0; i < n; i++)
          for (const s of [-1, 1])
            for (const [x, z] of [
              [((i / (n - 1)) * 2 - 1) * a * 0.9, s * b * 0.9],
              ...(i && i < n - 1 && D ? [[s * a * 0.9, ((i / (n - 1)) * 2 - 1) * b * 0.9]] : []),
            ])
              cyl(x, y, z, 0.62, 0.5, h, { base: y - 2, n: q_(10, 4) });
        box(0, y, 0, a * 1.3, h, b * 1.3, { c: 0 });
        box(0, y + 0.6, b * 0.67, a * 0.5, h * 0.7, 0.1, { glow: 1.6, c: [1, 0.55, 0.2] });
        box(0, y + h, 0, a * 2.04, 1.3, b * 2.04);
        const g = new THREE.Shape();
        g.moveTo(-a * 1.1, 0);
        g.lineTo(a * 1.1, 0);
        g.lineTo(0, a * 0.46);
        g.closePath();
        add(new THREE.ExtrudeGeometry(g, { depth: b * 2.1, bevelEnabled: false }), {
          at: [0, y + h + 1.3, -b * 1.05],
          c: 2,
          m: 'tile',
        });
        for (const s of [-1, 1])
          bar([s * a * 1.06, y + h + 1.45, b * 1.08], [0, y + h + 1.45 + a * 0.45, b * 1.08], 0.16, { glow: 1.3 });
        bar([-a * 1.06, y + h + 1.4, b * 1.08], [a * 1.06, y + h + 1.4, b * 1.08], 0.16, { glow: 1.3 });
        add(new THREE.CylinderGeometry(1.6, 1.6, 0.5, 20), {
          at: [0, y + h + 1.3 + a * 0.17, b * 1.06],
          turn: [Math.PI / 2, 0, 0],
          glow: 1.5,
        });
        for (let i = -2; i <= 2; i++) lamp(i * a * 0.36, y + 0.6, b * 1.15, 1.5);
        for (const s of [-1, 1]) lamp(s * a * 1.15, y + 1, 0, 2);
      },
      bowl: () => {
        const n = q_(14, 6);
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU,
            h = 9 + (5 * (i % 3)) / 2,
            p = u => [
              Math.sin(a) * (tw + 1 + 4.2 * Math.sin(u * 1.5)),
              Y - 1 + u * h,
              Math.cos(a) * (tw + 1 + 4.2 * Math.sin(u * 1.5)),
            ];
          for (let k = 0; k < 4; k++)
            bar(p(k / 4), p((k + 1) / 4), 0.8 * (1 - k * 0.2), { r1: 0.8 * (0.8 - k * 0.2) + 0.02, n: 5, base: Y - 8 });
          lamp(...p(0.35).map((v, j) => (j === 1 ? v : v * 0.8)), 1.6);
        }
        for (let i = 0; i < 22; i += D ? 1 : 5) {
          const a = i * 2.4,
            r = Math.sqrt(i / 22) * tw * 0.95;
          add(new THREE.IcosahedronGeometry(1.5 + R() * 1.3, 0), {
            at: [Math.sin(a) * r, Y + 1.6 * (1 - r / tw), Math.cos(a) * r],
            turn: [i, i * 2, 0],
            glow: 1.7 + R() * 1.6,
            c: i % 3 ? light : [1, 0.5, 0.1],
          });
        }
        lamp(0, Y + 5, 0, 7);
        air.push({ a: [0, Y, 0], b: [0, Y + 26, 0], r0: tw * 0.9, r1: tw * 0.2, k: 0.35, c: light });
      },
      lantern: () => {
        cyl(0, Y, 0, tw + 1.8, tw + 2.2, 1, { n: 28 });
        for (const q of Array.from({ length: q_(24, 8) }, (_, i) => (i / q_(24, 8)) * TAU))
          bar(
            [Math.sin(q) * (tw + 2), Y + 1, Math.cos(q) * (tw + 2)],
            [Math.sin(q) * (tw + 2), Y + 2.4, Math.cos(q) * (tw + 2)],
            0.07,
            { m: 'metal', n: 3 },
          );
        add(new THREE.TorusGeometry(tw + 2, 0.1, 4, 28), { at: [0, Y + 2.4, 0], turn: [Math.PI / 2, 0, 0], glow: 1 });
        const r = tw * 0.66;
        cyl(0, Y + 1, 0, r, r, 1.6, { c: 1, n: 16 });
        cyl(0, Y + 2.6, 0, r * 0.55, r * 0.55, 5, { glow: 3.2, c: [1, 0.72, 0.3], n: 12 });
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * TAU;
          bar([Math.sin(a) * r, Y + 2.6, Math.cos(a) * r], [Math.sin(a) * r, Y + 7.6, Math.cos(a) * r], 0.13, {
            m: 'metal',
            c: [0.1, 0.1, 0.1],
            n: 4,
          });
        }
        cyl(0, Y + 7.6, 0, r * 1.25, r * 1.2, 0.6, { c: 1, n: 20 });
        cyl(0, Y + 8.2, 0, r * 1.15, 0.3, 4, { c: 2, n: 20 });
        ball(0, Y + 12.8, 0, 0.7, { glow: 1.6 });
        bar([0, Y + 12, 0], [0, Y + 18, 0], 0.1, { m: 'metal' });
        lamp(0, Y + 5, 0, 5, [1, 0.75, 0.4]);
        for (const s of [
          [-1, 0.12, 0.55],
          [1, -0.1, -0.5],
        ])
          air.push({
            a: [0, Y + 5, 0],
            b: [s[0] * 13, Y + 34, s[2] * 12],
            r0: 1.2,
            r1: 3.6,
            k: 0.16,
            c: [1, 0.74, 0.36],
          });
      },
      fan: () => {
        const n = 13,
          r = Math.min(tw * 1.9, PLOT.size / 2 - 1.5 - Math.abs(X), 17);
        for (let i = 0; i < n; i++) {
          const a0 = (Math.PI * i) / n,
            a1 = (Math.PI * (i + 1)) / n,
            am = (a0 + a1) / 2,
            p = (a, q, z) => [X + Math.cos(a) * q, Y + 1 + Math.sin(a) * q, z],
            q = r * (i % 2 ? 1 : 0.92);
          for (const [a, b, z0, z1, t] of [
            [a0, am, 0, 1.6, 0],
            [am, a1, 1.6, 0, 1],
          ]) {
            const nn = V3(Math.sin(am) * (t ? 1 : -1) * 0.55, 0, 1)
              .normalize()
              .toArray();
            const A = p(a, 2, z0),
              B = p(b, 2, z1);
            quad(B, A, p(a, q, z0), p(b, q, z1), nn, Z, 1, M('cloth'), Y, 0.55, col[i % 3 === 0 ? 2 : 0]);
          }
          bar(p(am, 2, 1.7), p(am, q + 0.4, 1.7), 0.13, { glow: 1.1 });
        }
        cyl(X, Y, 0.5, 2.6, 2.6, 2.4, { n: 14 });
        for (let i = 0; i < 5; i++) lamp(X + (i - 2) * tw * 0.6, Y + 2, 5, 1.6);
      },
      dome: () => {
        const r = tw * 0.98;
        add(new THREE.SphereGeometry(r, q_(24, 8), q_(10, 3), 0, TAU, 0, Math.PI / 2), {
          at: [0, Y, 0],
          size: [1, 0.82, 1],
          m: 'glass',
          c: [0.25, 0.6, 0.45],
        });
        const n = 12;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU,
            p = u => [
              Math.sin(a) * Math.cos(u) * (r + 0.1),
              Y + Math.sin(u) * r * 0.83,
              Math.cos(a) * Math.cos(u) * (r + 0.1),
            ];
          for (let k = 0; k < 6; k++) bar(p((k / 6) * 1.57), p(((k + 1) / 6) * 1.57), 0.17, { glow: 0.9, n: 4 });
        }
        ball(0, Y + r * 0.83 + 1.2, 0, 1.4, { size: [1, 1.3, 1], glow: 2 });
        lamp(0, Y + 4, r + 2, 3);
      },
      ring: () => {
        const r = tw * 0.6;
        box(0, Y, 0, r * 1.5, 1.6, td * 1.3);
        add(new THREE.TorusGeometry(r, 1.5, q_(10, 3), q_(44, 9)), { at: [0, Y + r + 2.4, 0], m: 'metal', c: 1 });
        add(new THREE.TorusGeometry(r - 1.6, 0.22, q_(5, 3), q_(40, 9)), { at: [0, Y + r + 2.4, 0.4], glow: 1.8 });
        add(new THREE.TorusGeometry(r + 1.2, 0.16, q_(5, 3), q_(44, 9)), { at: [0, Y + r + 2.4, 1.1], glow: 1.2 });
        add(new THREE.CylinderGeometry(r * 0.42, r * 0.42, 1.4, 4), {
          at: [0, Y + r + 2.4, 0],
          turn: [Math.PI / 2, 0, 0],
          m: 'metal',
          c: 1,
        });
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * TAU;
          bar(
            [Math.cos(a) * r * 0.4, Y + r + 2.4 + Math.sin(a) * r * 0.4, 0],
            [Math.cos(a) * r, Y + r + 2.4 + Math.sin(a) * r, 0],
            0.35,
            { m: 'metal', c: 1 },
          );
        }
        for (const s of [-1, 0, 1]) lamp(s * r, Y + 3, 5, 2.4);
        lamp(0, Y + r * 1.8, 5, 2.4);
      },
      clock: () => {
        const w = tw;
        box(X, Y, 0, w * 1.7, 7, td * 1.5, { c: 0 });
        cyl(X, Y + 7, 0, w * 1.15, 0.2, 9, { c: 2, n: 4, turn: [0, Math.PI / 4, 0] });
        add(new THREE.CylinderGeometry(2.9, 2.9, 0.4, 28), {
          at: [X, Y + 3.6, td * 0.76],
          turn: [Math.PI / 2, 0, 0],
          glow: 1.1,
          c: [1, 0.8, 0.5],
        });
        box(X, Y + 3.5, td * 0.79, 0.3, 2.2, 0.3, { m: 'metal', c: [0.02, 0.02, 0.02] });
        box(X + 0.7, Y + 3.45, td * 0.79, 1.6, 0.3, 0.3, { m: 'metal', c: [0.02, 0.02, 0.02] });
        lamp(X, Y + 3.6, td + 3, 2);
        const o = shafts.find(s => s !== top && s.y0 > 1);
        if (o) {
          cyl(o.x, o.y1 + 0.5, 0, w * 0.5, w * 0.42, 6, { m: 'metal', c: 1 });
          cyl(o.x, o.y1 + 6.5, 0, w * 0.62, w * 0.62, 0.7, { m: 'metal', c: 2 });
          lamp(o.x, o.y1 + 3, 5, 1.6);
        }
      },
      spire: () => {
        for (let i = 0; i < 3; i++) cyl(0, Y + i * 3, 0, tw * (0.8 - i * 0.22), tw * (0.7 - i * 0.22), 3);
        bar([0, Y + 9, 0], [0, Y + 24, 0], 0.35, { r1: 0.05, glow: 1.4 });
      },
    };
  return { Y, CR };
}
