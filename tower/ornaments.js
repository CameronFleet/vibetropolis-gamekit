// The ornaments by kind, and what they share: which storeys, plants, a wall with an arched opening.
import { built } from './ornaments.built.js';
import { set } from './ornaments.set.js';

export function ornaments(all) {
  const { shafts, top, THREE, cyl, add, P, col, q_, quad, Z, trim, pieces } = all;
  // ---- ornaments
  const each = (s, f) =>
    shafts.forEach((q, i) => (s === 'all' || (s === 'foot' && i === 0) || (s === 'top' && q === top)) && f(q, i));
  const ico = (r, k = 0) => new THREE.IcosahedronGeometry(r, k);
  const pine = (x, y, z, h, c = [0.03, 0.075, 0.035]) => {
    cyl(x, y, z, h * 0.035, h * 0.025, h * 0.7, { m: 'timber', c: [0.07, 0.04, 0.025], n: 4, open: 1 });
    for (let k = 0; k < 3; k++) {
      const a = k * 2.1 + x;
      add(ico(h * 0.3), {
        at: [x + Math.cos(a) * h * 0.16, y + h * (0.72 + k * 0.07), z + Math.sin(a) * h * 0.16],
        turn: [0, a, 0],
        size: [1, 0.45, 1],
        m: 'leaf',
        c,
      });
    }
  };
  const bush = (x, y, z, r, c = [0.05, 0.14, 0.05]) =>
    add(ico(r), { at: [x, y, z], turn: [x, z, 0], size: [1, 0.75, 1], m: 'leaf', c });
  const P0 = () => P.length / 3;
  // a wall with an arched opening, w wide, h high; the opening is deep and lit from inside
  const archway = (q, w, h, d, o = {}) => {
    const c = col[o.c ?? 1],
      aw = w * 0.34,
      sp = h * 0.84 - aw,
      n = q_(8, 4),
      Q = Math.cos(q.yaw),
      Z0 = Math.sin(q.yaw),
      at = (u, y, v) => [q.x + Q * u + Z0 * v, q.y + y, q.z - Z0 * u + Q * v],
      nf = [Z0, 0, Q],
      base = q.y - 3,
      f = (a, b, c1, d1, nn) => quad(a, b, c1, d1, nn, Z, 1, trim, base, 0, c),
      P = i => {
        const a = Math.PI * (1 - i / n);
        return [Math.cos(a) * aw, sp + Math.sin(a) * aw];
      },
      i0 = P0();
    for (const e of [-1, 1]) {
      const a = e < 0 ? -w / 2 : aw,
        b = e < 0 ? -aw : w / 2;
      f(at(a, 0, d), at(b, 0, d), at(b, h, d), at(a, h, d), nf);
      const u = e * aw;
      f(at(u, 0, 0), at(u, 0, d), at(u, sp, d), at(u, sp, 0), [-e * Q, 0, e * Z0]);
    }
    for (let i = 0; i < n; i++) {
      const [x0, y0] = P(i),
        [x1, y1] = P(i + 1),
        m = Math.PI * (1 - (i + 0.5) / n),
        nn = [-Math.cos(m) * Q, -Math.sin(m), Math.cos(m) * Z0];
      f(at(x0, y0, d), at(x1, y1, d), at(x1, h, d), at(x0, h, d), nf);
      f(at(x0, y0, 0), at(x1, y1, 0), at(x1, y1, d), at(x0, y0, d), nn);
    }
    pieces.push([i0, P0() - i0, w * h]);
  };
  const more = { ...all, each, ico, pine, bush, P0, archway };
  return { ...built(more), ...set(more) };
}
