// What stands in the city for a game, its tower or its small front: built without a page and measured, for the import and the store
import { frontOf, LOT, TRIS } from '../front/format.js';
import { shape } from '../front/shape.js';
import { flat, viewRules } from './view.mjs';
import { tryTower } from './towers.mjs';
/** Builds what stands in the city for a game, its tower or its front, without a page, and measures it: { bad, say } */
export async function tryBuilding(g, limit) {
  if (!flat(g)) return tryTower(g, limit);
  const bad = viewRules(g).map(t => 'game.json: ' + t); if (bad.length) return { bad, say: [] };
  const s = shape(frontOf(g), LOT);
  if (s.tris > TRIS) bad.push(`front: ${s.tris} triangles, ${TRIS} are allowed`);
  if (s.high > LOT.high) bad.push(`front: ${s.high.toFixed(1)} m high, ${LOT.high} are allowed`);
  const advice = [];
  if (s.wide < 1.24 || s.high < 2.22)
    advice.push('front: Check the silhouette in the 1.42 m bay. Use front.art.fins for a connected wider or taller shape (guide/cabinet-prompt.md).');
  if (!g.front?.boot) advice.push('front: Default loading screen. Design front.boot for this game (guide/cabinet-loading.md).');
  return { bad, say: [`front: ${s.tris} triangles, ${s.high.toFixed(1)} m high, ${s.wide} m wide, its screen ${s.screen.w} by ${s.screen.h} m`, ...advice] };
}
