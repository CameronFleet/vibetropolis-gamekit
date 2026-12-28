// The maker's own pieces, `own` in game.json.
import { PLOT, rgb } from './format.js';
import { RAD } from './base.js';

export function ownPieces(all) {
  const { spec, THREE, V3, top, Y, D, bare, q_, add, lamp } = all;
  // ---- the maker's own pieces: plain shapes, each with its foot at `at`; on the crown from the middle of the roof, at the front from the pavement at the threshold
  for (const o of spec.own || []) {
    const [x, y, z] = o.at || [0, 0, 0],
      k = o.size ?? 1,
      roof = o.on === 'crown',
      M0 = new THREE.Matrix4().compose(
        V3((roof ? top.x : 0) + x, (roof ? Y : 0) + y, (roof ? top.z : PLOT.front) + z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, (o.turn || 0) * RAD, 0)),
        V3(k, k, k),
      );
    const big = p => {
        const q = [...p.size].sort((a, b) => a - b);
        return q[1] * q[2];
      },
      L = D || bare ? o.parts : [...o.parts].sort((a, b) => big(b) - big(a)).slice(0, 8);
    for (const p of L) {
      const n = q_(18, D ? 6 : 5),
        g = {
          box: () => new THREE.BoxGeometry(1, 1, 1),
          cylinder: () => new THREE.CylinderGeometry(0.5 * (p.top ?? 1), 0.5, 1, n),
          cone: () => new THREE.ConeGeometry(0.5, 1, n),
          ball: () => new THREE.IcosahedronGeometry(0.5, D > 1 ? (big(p) * k * k > 9 ? 2 : 1) : 0),
          ring: () => {
            const t = Math.min(0.24, p.size[2] / Math.max(p.size[0], p.size[1]) / 2);
            return new THREE.TorusGeometry(0.5 - t, t, q_(8, 3), q_(28, 8)).scale(1, 1, 0.5 / t);
          },
        }
          [p.shape]()
          .translate(0, 0.5, 0),
        shine = p.colour === 'light';
      const c = typeof p.colour === 'string' && !shine ? rgb(p.colour) : p.colour;
      add(g, {
        at: p.at,
        size: p.size,
        turn: (p.turn || [0, 0, 0]).map(a => a * RAD),
        in: M0,
        own: 1,
        ...(shine ? { glow: 1.7 } : { c: c ?? 1 }),
        m: p.material || spec.trim || spec.material,
      });
      if (shine && D && big(p) * k * k > 0.6) {
        const v = V3(p.at[0], p.at[1] + p.size[1] / 2, p.at[2]).applyMatrix4(M0);
        lamp(v.x, v.y, v.z + 1, Math.min(3, 0.6 + Math.sqrt(big(p)) * k * 0.3));
      }
    }
  }
}
