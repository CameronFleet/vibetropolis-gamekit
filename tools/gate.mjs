// The way home as the player sees it from inside the game: a gate the game already has, or one that fits its style. game.json names its opening:
//   "mouths": [{ "id": "street", "x": 0, "z": 0, "yaw": 0, "width": 14, "gate": { "width": 13.8, "spring": 2.9, "height": 7.9, "depth": 4.2 } }]
// width: clear width. spring: the sides are straight up to here. height: top of the opening; between the two an arc of a circle, spring = height is a flat lintel. depth: how thick the game's gate is. All in the game's own metres.
// The street shows exactly in this shape and nowhere else (host.js). The middle of the gate is the mouth's x, z.
import { meant } from './fields.mjs';
const num = v => typeof v === 'number' && Number.isFinite(v), m = v => +v.toFixed(2) + ' m';
export const GATE = { wide: [10, 16], high: 4, deep: 1 }; // wide: one walks 2 m inside each edge, and the camera needs its lane. A good height is 6 to 10 m
/** The arc above the straight sides: half the width, its radius, and the height of its middle. r is Infinity for a flat lintel. */
export const arc = ({ width, spring, height }) => { const a = width / 2, h = height - spring, r = h > 0 ? (a * a + h * h) / (2 * h) : Infinity; return { a, h, r, y: height - r }; };
/** Half the opening's width at height y: what is farther out is the game's wall. 0 above the top. */
export const half = (g, y) => { if (y > g.height || y < 0) return 0; const { a, r, y: c } = arc(g); return y <= g.spring || r === Infinity ? a : Math.sqrt(Math.max(0, r * r - (y - c) ** 2)); };
/** The outline from the left foot over the top to the right one: [[across, up], ...] */
export function outline(g, n = 24) { const { a, r, y } = arc(g); if (r === Infinity) return [[-a, 0], [-a, g.height], [a, g.height], [a, 0]]; const t = Math.atan2(g.spring - y, a), L = []; for (let i = 0; i <= n; i++) { const w = Math.PI - t - (Math.PI - 2 * t) * i / n; L.push([Math.cos(w) * r, y + Math.sin(w) * r]); } return [[-a, 0], ...L, [a, 0]]; }

/** What is wrong with `mouths`, as sentences; an empty list means it is fine. */
export function mouthRules(L) {
  if (L === undefined) return []; if (!Array.isArray(L) || !L.length) return ['"mouths" must be a list with your entrance in it']; const bad = [];
  L.forEach((q, i) => { const no = t => bad.push(`"mouths", ${q?.id || i + 1}: ${t}`); if (!q || typeof q !== 'object') return no('must be { id, side, x, z, yaw, width, gate }'); if (q.kind === 'roaming') return; for (const k of ['x', 'z', 'yaw', 'width']) if (!num(q[k])) no(`"${k}" must be a number`);
    if (q.gate === undefined) return; const g = q.gate; if (!g || typeof g !== 'object' || Array.isArray(g)) return no('"gate" must be { width, spring, height, depth }'); for (const k in g) if (!['width', 'spring', 'height', 'depth'].includes(k)) no(`"gate" has an unknown "${k}"${meant(k, ['width', 'spring', 'height', 'depth'])}`);
    const miss = ['width', 'spring', 'height', 'depth'].filter(k => !num(g[k])); if (miss.length) return no(`"gate" needs ${miss.map(k => `"${k}"`).join(', ')} as a number in metres`);
    const a = g.width / 2, h = g.height - g.spring; if (!(g.width >= GATE.wide[0] && g.width <= GATE.wide[1])) no(`the gate is ${m(g.width)} wide, but its clear width has to be ${GATE.wide.join(' to ')} m: one walks 2 m inside each edge, and the camera needs its lane`); else if (g.width > q.width) no(`the gate is ${m(g.width)} wide, but the mouth only ${m(q.width)}. Make "width" of the mouth at least as large, or the gate narrower`);
    if (g.height < GATE.high) no(`the gate is ${m(g.height)} high, but needs at least ${GATE.high} m: the camera stands 2.5 m up behind the player`); if (g.depth < GATE.deep) no(`the gate is ${m(g.depth)} deep, but its piers need at least ${GATE.deep} m, so that nobody sees the street end at their edge`);
    if (g.spring < 0) no('gate.spring is the height up to which the sides are straight: 0 or more'); else if (h < 0) no(`gate.spring is ${m(g.spring)}, above the top of the opening at ${m(g.height)}. A flat lintel has "spring": ${g.height}`); else if (h > a + 1e-6) no(`the arc is ${m(h)} high over a gate ${m(g.width)} wide, but ${m(a)} is the most (half a circle). Set "spring" to at least ${+(g.height - a).toFixed(2)}`); }); return bad;
}
// no mistake, but the way home then looks like the street's and not like the game's
export const mouthMissing = L => { const q = Array.isArray(L) && (L.find(q => q?.id === 'street') || L[0]); return !q ? ['game.json has no "mouths": nobody can walk home, there is only the button (guide/both-ways.md)'] : q.gate || q.kind === 'roaming' ? [] : ['the mouth has no "gate": seen from inside your game the way home is a bare opening up to the sky. Name the gate, door or tunnel it stands in (guide/gate-home.md)']; };
