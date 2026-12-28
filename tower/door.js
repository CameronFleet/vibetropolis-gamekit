// The way in: steps, threshold, opening and its frame, and everything cut away that stands in it. Gives back whether something blocks the way to the door.
import { PLOT } from './format.js';
import { cut6 } from './base.js';

export function wayIn(all) {
  const { D, wide, spec, box, col, lamp, cyl, THREE, add, q_, P, N, UV, F, C, vert } = all;
  let blocked = false;
  // ---- the way in. Fixed: threshold at z = PLOT.front, opening 3.6 x 5.2, steps up to .54, 8 m wide. Free: what frames it
  if (D) {
    const {
        front: z1,
        door: [dw, dh],
        step: fl,
      } = PLOT,
      z0 = Math.min(wide - 1, z1 - 3),
      dep = z1 - z0,
      e = spec.entrance || {},
      pw = 8,
      ph = dh + 2.4,
      side = (pw - dw) / 2;
    for (let i = 0; i < 3; i++)
      box(0, 0, z1 + 0.2 + (2 - i) * 0.45, pw - 0.2 + (2 - i) * 0.7, (fl * (i + 1)) / 3, 1.2 + 0.45 * 0, {
        m: 'stone',
        c: col[1].map(v => v * 0.8 + 0.02),
      });
    box(0, 0, z0 + dep / 2, dw, fl, dep, { m: 'stone', c: 1 });
    for (const s of [-1, 1]) box(s * (dw / 2 + side / 2), 0, z0 + dep / 2, side, ph, dep, { c: 1 });
    box(0, fl + dh, z0 + dep / 2, dw, ph - dh - fl, dep, { c: 1 });
    for (const s of [-1, 1]) {
      box(s * (dw / 2 + 0.12), fl, z1 + 0.04, 0.16, dh + 0.2, 0.16, { glow: 1.5 });
      lamp(s * 2.6, 3, z1 + 1.6, 0.8);
    }
    box(0, fl + dh + 0.04, z1 + 0.04, dw + 0.4, 0.16, 0.16, { glow: 1.5 });
    lamp(0, 3, z1 + 3, 2.2, [1, 0.66, 0.34]);
    if (e.frame === 'gable') {
      for (const s of [-1, 1]) {
        cyl(s * 3.3, 0, z1 + 0.9, 0.6, 0.5, ph, { base: -1 });
        box(s * 3.3, ph - 0.4, z1 + 0.9, 1.5, 0.6, 1.5);
      }
      box(0, ph, z0 + dep / 2 + 0.7, pw + 1.6, 1.2, dep + 2.2);
      const g = new THREE.Shape();
      g.moveTo(-pw / 2 - 1, 0);
      g.lineTo(pw / 2 + 1, 0);
      g.lineTo(0, 2.6);
      g.closePath();
      add(new THREE.ExtrudeGeometry(g, { depth: dep + 2.2, bevelEnabled: false }), {
        at: [0, ph + 1.2, z0 - 0.3],
        c: 1,
      });
    }
    if (e.frame === 'arch') {
      add(new THREE.TorusGeometry(pw / 2 - 0.3, 0.55, q_(8, 3), q_(22, 9), Math.PI), {
        at: [0, ph - 1.2, z1 + 0.1],
        c: 1,
      });
      add(new THREE.CircleGeometry(pw / 2 - 0.4, q_(22, 9), 0, Math.PI), { at: [0, ph - 1.2, z1 + 0.02], c: 0 });
      add(new THREE.TorusGeometry(pw / 2 - 0.95, 0.1, q_(5, 3), q_(22, 9), Math.PI), {
        at: [0, ph - 1.2, z1 + 0.3],
        glow: 1.6,
      });
    }
    if (e.frame === 'canopy' || !e.frame) {
      box(0, ph, z1 - 0.4, pw + 2, 0.45, 5, { c: e.c ?? 2 });
      box(0, ph + 0.06, z1 + 2.12, pw + 2, 0.16, 0.1, { glow: 1.5 });
      for (const i of [-1, 1]) box(i * 3.1, ph - 0.06, z1 + 0.6, 1.2, 0.06, 1.2, { glow: 1, c: [1, 0.8, 0.55] });
    }
    if (e.frame === 'jaws')
      for (let i = 0; i < 7; i++) {
        const a = (i / 6 - 0.5) * 2.5,
          r = 5.2;
        add(new THREE.ConeGeometry(0.9, 5.5, 5).translate(0, 2.7, 0), {
          at: [Math.sin(a) * r * 0.82, 2.6 + Math.cos(a) * r, z1 - 0.2],
          turn: [0.25, 0, -a],
          c: 1,
        });
      }
    if (e.frame === 'pages')
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++)
          add(new THREE.PlaneGeometry(2.6, ph + 3 - i * 1.6).translate(1.3, (ph + 3 - i * 1.6) / 2, 0), {
            at: [s * (dw / 2 + 0.5 + i * 0.5), 0, z1 + 0.1 + i * 0.3],
            turn: [0, s > 0 ? -0.3 - i * 0.15 : Math.PI + 0.3 + i * 0.15, 0],
            c: i === 1 ? 2 : 0,
            m: 'cloth',
          });
    // whatever stands in the opening is cut away: walls, ornaments, the maker's own pieces. So every tower can be walked into
    const hole = [-dw / 2 + 0.01, dw / 2 - 0.01, fl + 0.01, fl + dh - 0.01, z0 - 0.1, z1 + 2.3],
      n0 = P.length / 3,
      keep = [];
    for (let i = 0; i < n0; i += 3) {
      let lo = [9e9, 9e9, 9e9],
        hi = [-9e9, -9e9, -9e9];
      for (let j = i; j < i + 3; j++)
        for (let a = 0; a < 3; a++) {
          const q = P[j * 3 + a];
          if (q < lo[a]) lo[a] = q;
          if (q > hi[a]) hi[a] = q;
        }
      if (
        lo[0] >= hole[1] ||
        hi[0] <= hole[0] ||
        lo[1] >= hole[3] ||
        hi[1] <= hole[2] ||
        lo[2] >= hole[5] ||
        hi[2] <= hole[4]
      )
        continue;
      const row = j => [
          P[j * 3],
          P[j * 3 + 1],
          P[j * 3 + 2],
          N[j * 3],
          N[j * 3 + 1],
          N[j * 3 + 2],
          UV[j * 2],
          UV[j * 2 + 1],
        ],
        [inside, rest] = cut6([row(i), row(i + 1), row(i + 2)], hole);
      if (!inside.length) continue;
      keep.push([i, rest]);
    }
    for (const [i, rest] of keep) {
      const f = F.slice(i * 4, i * 4 + 4),
        c = C.slice(i * 3, i * 3 + 3);
      for (const q of rest)
        for (let j = 1; j < q.length - 1; j++)
          for (const w of [q[0], q[j], q[j + 1]]) vert(w.slice(0, 3), w.slice(3, 6), w.slice(6, 8), ...f, c);
    }
    const gone = new Set(keep.map(k => k[0]));
    if (gone.size)
      for (const [A, n] of [
        [P, 9],
        [N, 9],
        [UV, 6],
        [F, 12],
        [C, 9],
      ]) {
        let w = 0;
        for (let i = 0; i < A.length / n; i++) {
          if (gone.has(i * 3)) continue;
          for (let j = 0; j < n; j++) A[w++] = A[i * n + j];
        }
        A.length = w;
      }
    // and what stands in the way between the steps and the kerb is a fault: fits() says so
    const way = [-5, 5, 0.2, 6, z1 + 2.3, z1 + 6];
    for (let i = 0; i < P.length / 3; i += 3) {
      if (
        Math.max(P[i * 3 + 2], P[i * 3 + 5], P[i * 3 + 8]) < way[4] ||
        Math.min(P[i * 3 + 1], P[i * 3 + 4], P[i * 3 + 7]) > 6
      )
        continue;
      if (
        cut6(
          [0, 3, 6].map(k => [P[i * 3 + k], P[i * 3 + k + 1], P[i * 3 + k + 2]]),
          way,
        )[0].length
      ) {
        blocked = true;
        break;
      }
    }
    if (!(spec.open && D > 1)) box(0, fl, z1 - 1.0, dw, dh, 0.1, { glow: 1.15, c: [1, 0.66, 0.34] });
  }
  return blocked;
}
