// Builds a tower without a page, in all three versions, and measures it. For the import, the review and the store.
//   const { bad, say, tris, high } = await tryTower(game, limit)   game: what game.json says; limit: metres its plot allows, without it the class it chose
import { THREE } from './three.mjs'; import { makeTower, weigh, fits } from '../tower/tower.js'; import { HEIGHT, LIMIT, towerRules, towerMissing, towerOf } from '../tower/format.js';
export async function tryTower(g, limit) {
  const bad = towerRules(g.tower, g.name).map(t => 'game.json: ' + t); if (bad.length) return { bad, say: [] }; const spec = towerOf(g);
  const L = [0, 1, 2].map(d => { const t = makeTower(THREE, spec, 0, d); t.g.dispose(); return t; }), near = L[2], tris = L.map(t => t.tris), most = limit ?? HEIGHT[spec.height], cut = t => t.replace(/^games\/[^:]*: /, '');
  bad.push(...weigh(g.id, tris).map(cut), ...fits(g.id, near, most).map(cut));
  return { bad, tris, high: near.high, far: near.far, say: [...towerMissing(g.tower), `tower: ${tris[2]} triangles near, ${tris[1]} from the middle, ${tris[0]} far (${[...LIMIT].reverse().join(', ')} are allowed), ${near.high.toFixed(0)} m high of ${most}, ${near.far.toFixed(1)} m from the middle of its plot of 20`] };
}
