// Drawing: every shape of a tower goes through here into its lists of corners.
import { PLOT } from './format.js';
import { cl } from './base.js';

export function drawing(all) {
  const { P, EDGE, TOP, N, UV, F, C, THREE, V3, tiny, light, col, pieces, trim, M, q_, K, lamps } = all;
  let free = false; // own pieces aren't held back at the plot's edge: fits() reports them
  // ---- drawing: kind 0 wall with windows, 1 solid, 2 light, 3 name; f = kind, material, height of the ledge below, own light
  const vert = (p, n, uv, k, m, base, g, c) => {
    if (free) P.push(...p);
    else P.push(cl(p[0], -EDGE, EDGE), Math.min(p[1], TOP), cl(p[2], -EDGE - PLOT.back, EDGE - PLOT.back));
    N.push(...n);
    UV.push(...uv);
    F.push(k, m, base, g);
    C.push(...c);
  };
  const quad = (a, b, c, d, n, uv, k, m, base, g, co) => {
    const q = [a, b, c, d];
    for (const i of [0, 1, 2, 0, 2, 3]) vert(q[i], Array.isArray(n[0]) ? n[i] : n, uv[i], k, m, base, g, co);
  };
  const Z = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    m4 = new THREE.Matrix4(),
    m3 = new THREE.Matrix3(),
    v = V3(),
    qt = new THREE.Quaternion(),
    E = new THREE.Euler();
  // any three.js shape, brought to its place. o: at, turn [x, y, z], size, c colour 0..2 or a list, m material, glow
  const add = (g, o = {}) => {
    if (tiny) {
      g.computeBoundingBox();
      const q = g.boundingBox
        .getSize(v)
        .toArray()
        .map((e, i) => e * (o.size?.[i] ?? 1))
        .sort((a, b) => a - b);
      if (Math.sqrt(q[1] * q[2]) < tiny) return g.dispose();
    }
    g = g.index ? g.toNonIndexed() : g;
    const s = o.size || [1, 1, 1];
    m4.compose(V3(...(o.at || [0, 0, 0])), qt.setFromEuler(E.set(...(o.turn || [0, 0, 0]), 'YXZ')), V3(...s));
    if (o.in) m4.premultiply(o.in);
    m3.getNormalMatrix(m4);
    const p = g.attributes.position,
      n = g.attributes.normal,
      c = Array.isArray(o.c) ? o.c : o.glow && o.c === undefined ? light : col[o.c ?? 1];
    free = !!o.own;
    const i0 = P.length / 3,
      mv = [0, 0, 0];
    if (!o.own) {
      const lo = V3(9e9, 9e9, 9e9),
        hi = V3(-9e9, -9e9, -9e9);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m4);
        lo.min(v);
        hi.max(v);
      }
      const f = (a, b, l, h) => (a < l ? l - a : b > h ? h - b : 0);
      mv[0] = f(lo.x, hi.x, -EDGE, EDGE);
      mv[2] = f(lo.z, hi.z, -EDGE - PLOT.back, EDGE - PLOT.back);
      if (hi.y > TOP) mv[1] = TOP - hi.y;
      if (lo.x < 5 && hi.x > -5 && lo.y < 6 && hi.z > PLOT.front + 2.3)
        return g.dispose(); /* never in the way to the door */
    }
    {
      g.computeBoundingBox();
      const e = m4.elements,
        b = g.boundingBox
          .getSize(v)
          .toArray()
          .map((q, i) => q * Math.hypot(e[i * 4], e[i * 4 + 1], e[i * 4 + 2]))
          .sort((a, b) => a - b);
      pieces.push([i0, p.count, b[1] * b[2], o.own]);
    }
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m4);
      const a = [v.x + mv[0], v.y + mv[1], v.z + mv[2]];
      v.fromBufferAttribute(n, i).applyMatrix3(m3).normalize();
      vert(a, v.toArray(), [0, 0], o.fire ? 2.2 : o.glow ? 2 : 1, o.m === undefined ? trim : M(o.m), o.base ?? a[1], o.glow || 0, c);
    }
    free = false;
    g.dispose();
  };
  const box = (x, y, z, w, h, d, o = {}) =>
    add(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), { at: [x, y, z], ...o });
  const cyl = (x, y, z, r0, r1, h, o = {}) =>
    add(new THREE.CylinderGeometry(r1, r0, h, q_(o.n || 14, 5), 1, !!o.open).translate(0, h / 2, 0), {
      at: [x, y, z],
      ...o,
    });
  const ball = (x, y, z, r, o = {}) =>
    add(r < 1 ? new THREE.IcosahedronGeometry(r, 0) : new THREE.IcosahedronGeometry(r, K > 0.6 ? 1 : 0), {
      at: [x, y, z],
      ...o,
    });
  const bar = (a, b, r, o = {}) => {
    const A = V3(...a),
      B = V3(...b),
      L = A.distanceTo(B);
    if (L < 0.01) return;
    const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), B.clone().sub(A).divideScalar(L));
    add(new THREE.CylinderGeometry(o.r1 ?? r, r, L, o.n || 5, 1, true), {
      ...o,
      in: new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), q, V3(1, 1, 1)),
    });
  };
  const lamp = (x, y, z, k = 1, c = light) => lamps.push([x, y, z, k, c]);
  return { vert, quad, Z, add, box, cyl, ball, bar, lamp };
}
