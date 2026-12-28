// "view" in game.json: which way a game is entered. "3d": the player walks into its space with the street's camera (camera 'lens'), through a tower and its hall. "2d": it is a flat picture the camera stands square to (camera 'plane'), in a small front.
// One rule for the import, build.sh, the review and the store (through fields.mjs, rules.mjs), and what else differs between the two: tower or front, and which answers the street asks for.
import { frontRules } from '../front/format.js';
const CAMERA = { '3d': 'lens', '2d': 'plane' },
  SAYS = 'write "view": "3d" if the player walks into your game\'s space with the street\'s camera, "view": "2d" if your game is a flat picture the camera stands square to',
  WALKED = ['tower', 'hall', 'way', 'style', 'mouths', 'air', 'size', 'hud']; // belong to a game one walks into
export const flat = g => g?.view === '2d';
/** What is wrong with it, as sentences; an empty list means it is fine. */
export function viewRules(g) {
  if (g.view === undefined) return [`"view" is missing: ${SAYS}`];
  if (!Object.hasOwn(CAMERA, g.view)) return [`"view" is ${JSON.stringify(g.view)?.slice(0, 40)}: ${SAYS}`];
  const bad = [], right = CAMERA[g.view], other = flat(g) ? '3d' : '2d';
  if (g.camera !== undefined && g.camera !== right) bad.push(`"view" is "${g.view}", but "camera" is ${JSON.stringify(g.camera)?.slice(0, 40)}: ${g.camera === CAMERA[other] ? `write "view": "${other}", or take "camera" out` : `take "camera" out, it follows from "view"`}`);
  const no = flat(g) ? WALKED.filter(k => g[k] !== undefined) : [];
  if (no.length) bad.push(`"view" is "2d", but ${no.map(k => `"${k}"`).join(', ')} ${no.length > 1 ? 'belong' : 'belongs'} to a game one walks into: take ${no.length > 1 ? 'them' : 'it'} out, a 2D game has a "front" (guide/flat-game.md)`);
  if (!flat(g) && g.front !== undefined) bad.push('"view" is "3d", but "front" belongs to a 2D game: take it out, a 3D game has a "tower" (TOWER.md)');
  return [...bad, ...frontRules(g.front)];
}
