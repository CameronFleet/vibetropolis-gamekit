// Where tower.mjs stands for its pictures, and whether one can see the tower from there or another one is in the way. Counted, without a browser.
//   views(game, list)   [{ what, eye, to, fov, seen, by }]: metres of the world, heights above the pavement. seen: 0 to 1, how much of the front is in sight. by: who covers most of it
import { THREE } from './three.mjs'; import { makeTower } from '../tower/tower.js'; import { towerOf, plainTower } from '../tower/format.js'; import { order, onPlot, doorOf } from '../tower/plots.js';
const DOOR = doorOf({ at: [0, 0], yaw: 0 })[1]; // metres from the middle of the plot to the threshold
function stand(plot, spec, name) { const t = makeTower(THREE, spec, 0, 0); t.g.computeBoundingBox(); const { min, max } = t.g.boundingBox; t.g.dispose(); return { plot, name, lo: [min.x, 0, min.z], hi: [max.x, max.y, max.z] }; }
// from a tower's own metres (x along its front, y up, z out to the avenue) to the world's, and back
export const out = ({ at: [X, Z], yaw }, [x, y, z]) => { const s = Math.sin(yaw), c = Math.cos(yaw); return [X + s * z + c * x, y, Z + c * z - s * x]; };
const into = ({ at: [X, Z], yaw }, [x, y, z]) => { const s = Math.sin(yaw), c = Math.cos(yaw), a = x - X, b = z - Z; return [a * c - b * s, y, a * s + b * c]; };
/** Does the straight line from a to b go through this tower's box? */
export function cuts(t, a, b) { const p = into(t.plot, a), q = into(t.plot, b); let n = 0, f = 1; for (let i = 0; i < 3; i++) { const d = q[i] - p[i]; if (Math.abs(d) < 1e-9) { if (p[i] < t.lo[i] || p[i] > t.hi[i]) return false; continue; } const u = (t.lo[i] - p[i]) / d, v = (t.hi[i] - p[i]) / d; n = Math.max(n, Math.min(u, v)); f = Math.min(f, Math.max(u, v)); } return n < f; }
/** How much of the front of `mine` is in sight from `eye`, and who covers most of the rest. */
export function sight(eye, mine, others) {
  const by = new Map(); let n = 0, seen = 0; for (const x of [-.8, -.4, 0, .4, .8]) for (const y of [.1, .3, .5, .7, .9]) { n++; const p = out(mine.plot, [x * mine.hi[0], y * mine.hi[1], DOOR]), t = others.find(t => cuts(t, eye, p)); if (t) by.set(t, (by.get(t) || 0) + 1); else seen++; }
  return { seen: seen / n, by: [...by].sort((a, b) => b[1] - a[1])[0]?.[0].name };
}
// From farther off: across the avenue if nothing stands there, else from above the avenue itself, where nothing ever stands. The first good one counts, or else the best
const MIDDLE = [[34, 30, 118], [100, 34, 36], [-100, 34, 36]], AFAR = [[-60, 70, 330], [320, 70, 60], [-320, 70, 60], [320, 110, 120], [-320, 110, 120], /* in a dense city from higher up */ [0, 170, 280], [170, 190, 230], [-170, 190, 230], [40, 330, 170]];
export function views(g, list) {
  const games = list.filter(e => e.plot?.at), mine = stand(g.plot, onPlot(towerOf(g), g.plot)), others = [...games.filter(e => e.id !== g.id).map(e => stand(e.plot, onPlot(towerOf(e), e.plot), e.name)), ...order().filter(p => p.key !== g.plot.key && !games.some(e => e.plot.key === p.key)).map((p, i) => stand(p, { ...plainTower('free' + i, '#8a9096'), name: 'Free' }, `the grey tower at ${p.avenue} ${p.no}`))];
  const view = (what, eye, to, fov) => { const e = out(g.plot, eye); return { what, eye: e, to: out(g.plot, to), fov, ...sight(e, mine, others) }; }, best = (L, ...a) => L.map(e => view(a[0], e, ...a.slice(1))).reduce((a, b) => a.seen >= .75 || a.seen >= b.seen ? a : b);
  return [best([[-27, 1.7, 47], [27, 1.7, 47], [-24, 1.7, 36], [24, 1.7, 36], [-14, 1.7, 40], [14, 1.7, 40], [0, 1.7, 38]], 'street', [0, 11, 8]), best([[9, 1.7, 43], [9, 1.7, 36]] /* on a narrow avenue the tower across may reach so far */, 'pavement', [0, 14, DOOR]), view('door', [2.5, 1.9, 27], [0, 4.4, DOOR]), best([[95, 1.7, 31], [-95, 1.7, 31]], 'avenue', [0, 30, 0]), best(MIDDLE, 'middle', [0, 42, 0]), best(AFAR, 'afar', [0, 40, 0], 30)];
}
