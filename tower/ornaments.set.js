// Ornaments set on or before the walls: plants, fires, lights, sails, coins, gears. One function for each kind; its numbers are in format.js.
import { rgb } from './format.js';
import { TAU, mix } from './base.js';

export function set(all) {
  const {
    D,
    shafts,
    top,
    walk,
    K,
    R,
    pine,
    bush,
    each,
    cyl,
    ball,
    lamp,
    some,
    H,
    foot,
    add,
    THREE,
    light,
    W,
    bar,
    q_,
    V3,
    quad,
    Z,
    M,
    col,
    edge,
    Dp,
  } = all;
  return {
    garden: o => {
      if (D)
        shafts.forEach((s, i) => {
          if (!i && shafts.length > 1 && s.y0 < 1) {
          }
          const y = s.y1 + 0.5,
            nx = shafts[i + 1];
          if (s === top && o.top === false) return;
          for (const q of walk(s, y, -0.7 + (o.out || 0), (o.gap || 3.4) / Math.min(1, K * 1.25))) {
            if (nx && s !== top && Math.abs(q.x - nx.x) < 0.1) continue;
            if (o.tree && R() < 0.6) pine(q.x, y, q.z, (o.size || 5) * (0.8 + 0.5 * R()));
            else bush(q.x, y + 0.3, q.z, 0.7 + R() * 0.8, o.colour && rgb(o.colour));
          }
        });
    },
    braziers: o =>
      each(o.on || 'foot', s => {
        for (const q of walk(s, s.y1 + 0.5, 0.2, 0, o.count || 4)) {
          cyl(q.x, q.y, q.z, 0.3, 0.9, 1.6, { m: 'metal', c: [0.12, 0.07, 0.03], n: 8 });
          ball(q.x, q.y + 2, q.z, 0.8, { size: [1, 1.5, 1], glow: 2.6, c: [1, 0.42, 0.08] });
          lamp(q.x, q.y + 2.6, q.z, 2, [1, 0.45, 0.12]);
        }
      }),
    embers: o => {
      if (!D) return;
      const n = some(o.count || 60);
      for (let i = 0; i < n; i++) {
        const u = i / n,
          y = 8 + u * (H + 14),
          a = u * TAU * 2.6 + R() * 0.5,
          p = foot.plan(Math.min(y, H - 1), 2.6 + R() * 1.6),
          r = Math.hypot(...p[0]);
        add(new THREE.OctahedronGeometry(0.3 + R() * 0.4), {
          at: [Math.sin(a) * r, y, Math.cos(a) * r],
          glow: 3,
          c: R() < 0.3 ? [1, 0.72, 0.2] : light,
        });
      }
    },
    sails: o => {
      if (!D) return;
      const n = o.count || 3,
        s = top;
      for (let i = 0; i < n; i++) {
        const sd = i % 2 ? 1 : -1,
          y = H * (0.16 + (0.62 * i) / n),
          h = H * (o.size || 0.3),
          p = s.plan(y, 0),
          r = Math.hypot(...p[0]);
        const x = sd * (r + 0.4),
          m0 = [x, y, 1],
          m1 = [sd * (Math.hypot(...s.plan(y + h, 0)[0]) + 0.4), y + h, 1],
          bx = [sd * (r + W * 0.3), y + h * 0.08, 5];
        bar(m0, m1, 0.22, { m: 'timber', c: [0.16, 0.08, 0.04] });
        bar(m0, bx, 0.2, { m: 'timber', c: [0.16, 0.08, 0.04] });
        const SK = q_(7, 3),
          pt = (a, b) => {
            const A = m0.map((v, j) => mix(v, m1[j], a)),
              B = bx.map((v, j) => mix(v, m1[j], a));
            const q = A.map((v, j) => mix(v, B[j], b));
            q[2] += Math.sin(Math.PI * Math.min(1, a * 1.1)) * Math.sin(Math.PI * b) * 3;
            return q;
          };
        for (let a = 0; a < SK; a++)
          for (let b = 0; b < SK; b++) {
            const q = [
              pt(a / SK, b / SK),
              pt(a / SK, (b + 1) / SK),
              pt((a + 1) / SK, (b + 1) / SK),
              pt((a + 1) / SK, b / SK),
            ];
            const e1 = q[1].map((v, j) => v - q[0][j]),
              e2 = q[3].map((v, j) => v - q[0][j]),
              nn = V3(...e1)
                .cross(V3(...e2))
                .normalize();
            if (nn.z < 0) nn.negate();
            quad(...q, nn.toArray(), Z, 1, M('cloth'), y, 0, a % 4 === 3 ? col[2] : [0.85, 0.74, 0.56]);
          }
        lamp(x + sd * 3, y - 1, 7, 2.2, [1, 0.8, 0.5]);
      }
    },
    shards: o => {
      if (!D) return;
      const s = top;
      for (let i = 0; i < (o.count || 7); i++) {
        const u = (i + 0.6) / (o.count || 7),
          a = -1.1 + 2.2 * ((i * 0.618) % 1),
          y = 12 + u * (H - 14),
          r = Math.hypot(...s.plan(y, 0)[0]) + 1.6;
        const x = Math.sin(a) * r,
          z = Math.cos(a) * r;
        add(new THREE.OctahedronGeometry(1.15, 0), {
          at: [x, y, z],
          turn: [0, a, 0],
          size: [0.8, 1.7, 0.8],
          glow: 2.0,
          c: o.colour ? rgb(o.colour) : [1, 0.62, 0.12],
        });
        lamp(x + Math.sin(a), y, z + Math.cos(a), 1.4, o.colour ? rgb(o.colour) : [1, 0.62, 0.12]);
      }
    },
    lanterns: o => {
      if (!D) return;
      shafts.forEach(s => {
        for (const q of walk(s, s.y1 - 1.4, o.out ?? 1.5, (o.gap || 5) / Math.min(1, K * 1.25))) {
          bar([q.x, q.y + 1.2, q.z], [q.x, q.y - 0.4, q.z], 0.05, { m: 'metal', c: [0.05, 0.05, 0.05], n: 3 });
          ball(q.x, q.y - 1.1, q.z, 0.8, { size: [1, 1.25, 1], glow: 1.7 });
          lamp(q.x + q.n[0] * 0.6, q.y - 1.2, q.z + q.n[2] * 0.6, 0.8);
        }
      });
    },
    drops: o => {
      if (!D) return;
      const s = top;
      for (let i = 0; i < some(o.count || 26); i++) {
        const a = R() * TAU,
          y = 10 + R() * (H - 12),
          p = s.plan(y, 0.4),
          k = i % p.length,
          e = edge(p, k),
          t = R(),
          x = s.x + mix(e.a[0], e.b[0], t),
          z = s.z + mix(e.a[1], e.b[1], t),
          r = 0.5 + R() * 0.9;
        ball(x, y, z, r, { size: [1, 1.15, 1], glow: 1.25 });
        lamp(x + e.n[0], y, z + e.n[2], r * 0.8);
      }
    },
    vines: o => {
      if (!D) return;
      const s = top;
      for (const q of walk(s, 0, 0.3, 0, some(o.count || 18))) {
        const y1 = H * (0.35 + R() * 0.6),
          n = q_(9, 3);
        for (let i = 0; i < n; i++) {
          const y = (y1 * (i + R())) / n,
            p = s.plan(y, 0.4),
            b = Math.hypot(...s.plan(0, 0.3)[0]),
            k = Math.hypot(...p[0]) / b;
          if (Math.abs(q.x) < 5 && y < 10 && q.z > 0) continue;
          bush(q.x * k, y, q.z * k, 0.7 + R() * 0.9);
        }
      }
    },
    coins: o => {
      if (!D) return;
      const s = top,
        nx = o.wide || 4,
        ny = o.rows || 6,
        r = o.size || 1.7;
      const w = W * 0.92,
        z = s.z + s.plan(H * 0.5, 0)[0][1];
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          if ((i * 7 + j * 5) % 4 === 0) continue;
          const x = ((i + 0.5) / nx) * w - w / 2,
            y = H * 0.2 + ((j + 0.5) / ny) * H * 0.72;
          add(new THREE.CylinderGeometry(r, r, 0.7, q_(22, 6)), {
            at: [x, y, z + 0.5],
            turn: [Math.PI / 2, 0, 0],
            m: 'metal',
            c: col[1],
          });
          add(new THREE.TorusGeometry(r * 0.78, 0.11, q_(5, 3), q_(22, 6)), { at: [x, y, z + 0.9], glow: 1.3 });
          lamp(x, y, z + 2.4, 0.8);
        }
    },
    gears: o => {
      if (!D) return;
      const L = o.list || [
        [0.02, 0.3, 5.2],
        [-0.3, 0.56, 3.6],
        [0.3, 0.5, 4.0],
        [-0.29, 0.8, 4.6],
      ];
      L.forEach(([u, vv, r], i) => {
        const n = Math.round(r * 3),
          sh = new THREE.Shape();
        for (let k = 0; k <= n * 4; k++) {
          const a = (k / (n * 4)) * TAU,
            q = k % 4 < 2 ? r : r * 0.86;
          sh[k ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q);
        }
        const hole = (x, y, q) => {
          const h = new THREE.Path();
          h.absarc(x, y, q, 0, TAU);
          sh.holes.push(h);
        };
        if (K > 0.4)
          for (let k = 0; k < 5; k++)
            hole(Math.cos((k / 5) * TAU) * r * 0.5, Math.sin((k / 5) * TAU) * r * 0.5, r * 0.2);
        const y = H * vv,
          z = i ? Dp * 0.36 + 0.3 : Dp * 0.36 + 0.8;
        add(new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelEnabled: false, curveSegments: q_(5, 2) }), {
          at: [u * W, y, z],
          turn: [0, 0, i * 0.3],
          m: 'metal',
          c: i % 2 ? col[2] : col[1],
        });
        cyl(u * W, y, z + 0.5, r * 0.16, r * 0.16, 1, { turn: [Math.PI / 2, 0, 0], glow: 1.6 });
        add(new THREE.TorusGeometry(r * 0.8, 0.1, 4, 26), { at: [u * W, y, z + 0.98], glow: 1 });
        lamp(u * W, y, z + 3.5, 2.4);
      });
    },
  };
}
