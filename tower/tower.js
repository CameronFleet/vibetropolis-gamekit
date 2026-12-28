// A game's tower made from the `tower` part of its game.json, with what stands on its sign as `line` and its look (towerOf() in format.js puts them in). For the street, the practice street and the checks alike.
//   const t = makeTower(THREE, spec, slot, detail)   detail 2 near, 1 middle, 0 far; + z is the front, 0, 0 the middle of the plot, y = 0 the pavement
//   t.g one geometry for material.js · t.high, t.far metres up and out from the middle · t.tris · t.lamps [[x, y, z, strength, [r, g, b]]] · t.air beams of light · t.sign what signAtlas() needs · t.light · t.data its lines for towerData()
// spec.open (never in a game.json): a hall stands behind the door, so the glowing sheet in the opening goes.
// Nothing here is loaded, nothing is random and nothing looks at a clock: the same spec gives the same tower. It runs in Bun as well as in a page.
// Walls stand within x -16..16 and z -18..14, the threshold is at z = 14. Here everything is built round the middle of the walls and moved by `back` at the end.
// Here: the order in which a tower is built. draw.js draws, base.js counts; shafts, walls, ornaments (.built, .set), crowns, own, door, sign and light are its parts.
import { PLOT, HEIGHT, LIMIT, WINDOW, hash, rgb } from './format.js';
import { MATERIAL, FH, rng } from './base.js';
import { drawing } from './draw.js';
import { outlines } from './shafts.js';
import { walls } from './walls.js';
import { ornaments } from './ornaments.js';
import { crowns } from './crowns.js';
import { ownPieces } from './own.js';
import { wayIn } from './door.js';
import { hang } from './sign.js';
import { signOf, signData } from './sign.looks.js';
import { lampLight } from './light.js';

// Too many triangles? The same tower with fewer sides and fewer small things, and at last without its smallest things, until it fits. The maker's own pieces stay as they are in the near version: only they can make a tower too heavy, too wide or too high (weigh, fits).
// Its height is worked out first from the bare outline with crown and own pieces: near, middle and far are equally high
export function makeTower(THREE, spec, slot = 0, detail = 2) {
  if (!spec.line) spec = { ...spec, line: [String(spec.name || 'Game'), ''] };
  const m = build(THREE, spec, slot, 0, 1, 0, 1),
    over = Math.max(0, m.high - HEIGHT[spec.height] + 0.8);
  let t,
    less = 0;
  const L = [
    [0.3, 0],
    [0.5, 0.25, 0.1],
    [1, 0.7, 0.5],
  ][detail];
  for (const K of L) if ((t = build(THREE, spec, slot, detail, K, over, 0, K === L.at(-1), less))) break;
  for (let i = 0; i < 5 && t.tris > LIMIT[detail]; i++) {
    less += t.tris - LIMIT[detail] + 9;
    t.g.dispose();
    t = build(THREE, spec, slot, detail, L.at(-1), over, 0, true, less);
  }
  return t;
}
function build(THREE, spec, slot, detail, K, over, bare, last, less = 0) {
  const D = detail,
    tiny = [3 + (0.3 - K) * 40, 0.35 / Math.sqrt(K), 0][detail],
    q_ = (a, b) => (D ? Math.max(b, Math.round(b + (a - b) * K)) : b),
    some = n => Math.max(3, Math.round(n * Math.min(1, K * 1.25))),
    CROWN_H = { temple: 25, bowl: 17, lantern: 19, fan: 19, dome: 14, ring: 20, clock: 17, spire: 25, none: 3 },
    P = [],
    N = [],
    UV = [],
    F = [],
    C = [],
    lamps = [],
    air = [],
    pieces = [],
    faces = [] /* of the signs: [first corner, last, width, height] */,
    look = spec.look || signOf(spec),
    EDGE = PLOT.size / 2 - 0.05,
    TOP = HEIGHT[spec.height] - 0.1,
    R = rng(hash(String(spec.name || 'Game'))),
    col = [...spec.colours, spec.colours[1]].slice(0, 3).map(rgb),
    light = rgb(spec.light),
    M = m => MATERIAL.indexOf(m),
    wall = M(spec.material),
    trim = M(spec.trim || spec.material);
  const H =
      Math.max(
        8,
        Math.floor((HEIGHT[spec.height] * (0.95 + 0.05 * R()) - CROWN_H[spec.crown || 'none']) / FH) -
          Math.ceil(over / FH),
      ) * FH,
    bay = spec.windows.bay,
    W = spec.size[0],
    Dp = Math.min(spec.size[1], PLOT.build - 1.2) /* the door's frame stands a little before the wall */,
    NAME = [...String(spec.name || 'Game')],
    V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  // what the other files draw with; each adds what it gives
  const all = {
    THREE,
    spec,
    slot,
    bare,
    D,
    K,
    tiny,
    q_,
    some,
    P,
    N,
    UV,
    F,
    C,
    lamps,
    air,
    pieces,
    faces,
    look,
    EDGE,
    TOP,
    R,
    col,
    light,
    M,
    wall,
    trim,
    H,
    bay,
    W,
    Dp,
    NAME,
    V3,
  };
  Object.assign(all, drawing(all));
  Object.assign(all, outlines(all));
  Object.assign(all, walls(all));
  const { shafts, lamp, skin, lid, ledge, neon, walk } = all;
  // ---- body
  for (const s of shafts) {
    const inner = s.inner ? { ...s, plan: (y, o) => s.plan(y, o - (1 - s.inner) * W * 0.22) } : s;
    skin(inner, s.y0, s.y1, 0, 0, wall, col[0]);
    if (s.pipe) {
      skin(s, s.y1, s.y1 + 1.6, 0.35, 1, trim, col[1], 0, s.y1 - 5, 1);
      neon(s, s.y1 + 1.5, 0.42, 0.35);
      lid(
        s,
        s.y1 + 1.1,
        0.3,
        trim,
        col[1].map(v => v * 0.3),
      );
      lamp(s.x, s.y1 + 3, s.z, 1.2);
    } else {
      ledge(s, s.y1 + 0.5, spec.ledge ?? 0.8, 1.1);
      if (D) neon(s, s.y1 + 0.15, (spec.ledge ?? 0.8) + 0.08, 0.26);
    }
    if (D && s.y0 > 1) for (const q of walk(s, s.y0 + 0.6, 1.1, 0, 8)) lamp(q.x, q.y + 0.3, q.z, 0.8);
  }
  const foot = (all.foot = shafts[0]);
  all.wide = Math.max(...foot.plan(2, 0).map(p => p[1])) + foot.z;
  const ORN = ornaments(all),
    { Y, CR } = crowns(all);
  all.Y = Y;
  if (D) for (const o of spec.ornaments || []) ORN[o.kind]?.(o);
  CR[spec.crown || 'none']();
  ownPieces(all);
  if (bare) return { high: P.reduce((a, q, i) => (i % 3 === 1 ? Math.max(a, q) : a), 0) };
  // ---- too heavy? Another try with fewer sides, or at the end without the smallest things
  {
    const most = LIMIT[D] - [10, 420, 1100][D] - less;
    let n = P.length / 9;
    if (n > most && !last) return null;
    if (n > most) {
      const no = new Uint8Array(P.length / 3);
      for (const [i, k, , own] of pieces.sort((a, b) => a[2] - b[2])) {
        if (n <= most) break;
        if (own && D > 1) continue;
        no.fill(1, i, i + k);
        n -= k / 3;
      }
      for (const [A, w] of [
        [P, 3],
        [N, 3],
        [UV, 2],
        [F, 4],
        [C, 3],
      ]) {
        let q = 0;
        for (let i = 0; i < no.length; i++) if (!no[i]) for (let j = 0; j < w; j++) A[q++] = A[i * w + j];
        A.length = q;
      }
    }
  }
  const blocked = wayIn(all);
  hang(all);
  const nv = P.length / 3,
    L = lampLight(all);
  for (let i = 0; i < nv; i++) P[i * 3 + 2] += PLOT.back;
  const far = P.reduce(
      (a, q, i) => (i % 3 === 1 ? a : Math.max(a, Math.abs(q))),
      Math.max(
        0,
        ...air.flatMap(q =>
          [
            [q.a, q.r0],
            [q.b, q.r1],
          ].flatMap(([e, r]) => [Math.abs(e[0]) + r, Math.abs(e[2] + PLOT.back) + r]),
        ),
      ),
    ),
    high = P.reduce((a, q, i) => (i % 3 === 1 ? Math.max(a, q) : a), 0);
  for (const q of air) for (const e of [q.a, q.b]) e[2] += PLOT.back;
  const g = new THREE.BufferGeometry(),
    A = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
  A('position', P, 3);
  A('normal', N, 3);
  A('uv', UV, 2);
  A('f', F, 4);
  A('c', C, 3);
  A('l', L, 3);
  A('slot', new Float32Array(nv).fill(slot), 1);
  return {
    g,
    H,
    far,
    high,
    blocked,
    tris: nv / 3,
    lamps,
    air,
    sign: { line: spec.line, pen: look.letters, rows: look.rows },
    light,
    data: [
      [WINDOW.indexOf(spec.windows.shape), spec.windows.lit ?? 0.55, bay, H],
      [...light, hash(NAME.join('')) % 97],
      [...(spec.windows.colour ? rgb(spec.windows.colour) : [1, 0.74, 0.42]), spec.windows.size ?? 0.62],
      [...col[2], spec.stripes || 0],
      ...signData(look, all.size),
    ],
  };
}
export function weigh(id, tris) {
  return tris.flatMap((n, i) =>
    n > LIMIT[i]
      ? [
          `games/${id}: the tower has ${n} triangles seen from ${['far', 'the middle', 'near'][i]}, ${LIMIT[i]} are allowed. Take away an ornament or lower its count`,
        ]
      : [],
  );
}

// what only shows once it's built: does it stay on its plot and under its height?
export function fits(id, t, limit) {
  const e = [];
  if (t.far > PLOT.size / 2 + 0.01)
    e.push(
      `games/${id}: the tower reaches ${t.far.toFixed(1)} m from the middle of its plot, ${PLOT.size / 2} are allowed. Make "size" smaller, or take the ornament that sticks out closer`,
    );
  if (t.high > limit)
    e.push(
      `games/${id}: the tower is ${t.high.toFixed(0)} m high with its crown, ${limit} are allowed here. Choose a lower "height"`,
    );
  if (t.blocked)
    e.push(
      `games/${id}: something of the tower stands in the way to its door. The 10 m before it stay free to 6 m up, from 2.2 m before the threshold to the kerb. Move or shrink the piece at the front`,
    );
  return e;
}
