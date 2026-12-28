// Where a game stands in the city. The city gives the plot, the register keeps it, and it never moves again.
//   givePlot(taken, id) -> { key, avenue, no, at: [x, z], yaw, height, limit } or null when every open block is full
// taken: what is given already, a list of { id, plot } or an object id -> plot. No files, no clock, no chance: the same question gets the same answer on every computer.
// World metres as in the street: x east, z south. The Arcade Street runs along x = -72, and the grid goes on from its square. Whole numbers only.
import { MAIN } from './words.js';
export const PLOT = 40, STREET = 14, BOULEVARD = 22, BLOCK = 80, STEP = 94, SQUARE = [-72, 84];
// The blocks that have streets today, as [i, j]. New ones are only ever added at the end
export const OPEN = [[0, 0], [-1, 0], [1, -1], [1, -2], [-1, 1], [1, 0], [0, 1], [-1, 2], [0, 2], [1, 1], [2, 0], [2, -1], [2, -2], [1, 2], [2, 1], [3, 0], [3, -1], [2, 2], [-1, 3], [0, 3], [-1, 4], [0, 4], [-2, 3], [-2, 4], [1, 4]];
const h32 = (i, j, s) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; }, pick = (i, j, s, n) => h32(i, j, s) % n;
// the bend: every row of blocks stands a little beside the one before (at most 12 m, less than a street is wide), every column too.
// From row LONG on the avenues run straight to the south: with a bend at every crossing nobody saw further down the Boulevard than one block
const LONG = 1; // (the palace's two blocks lie on that line: PALACE)
const SX = [0, -9, -12, -12, -9, -4, 3, 8, 11, 12, 8, 4], SZ = [0, 0, 5, 9, 11, 8, 2, -5, -9, -11, -8, -2], sum = (T, n) => { let s = 0; for (let i = 1; i <= n; i++) s += T[i % T.length]; return s; };
export const shiftX = j => sum(SX, Math.min(j, LONG)), shiftZ = i => i < 0 ? -sum(SZ, -i) : sum(SZ, i);
export const blockAt = (i, j) => [(i < 0 ? -83 - BLOCK + (i + 1) * STEP : -61 + i * STEP) + shiftX(j), 167 + j * STEP + shiftZ(i)]; // its corner in the north-west
export const avenueX = (k, j) => (k === 0 ? -72 : k > 0 ? -68 + k * STEP : -76 + k * STEP) + shiftX(j); // avenue k runs west of block k
export const AVENUES = { '-3': ['Mint', '#7dffc4'], '-2': ['Coral', '#ff7a6b'], '-1': ['Harbour', '#4fb8ff'], 0: [MAIN, '#5dffb8'], 1: ['Gold', '#ffc23d'], 2: ['Violet', '#a88bff'], 3: ['Copper', '#ff6a3c'], 4: ['Rose', '#ff5fa8'], 5: ['Lime', '#d6ff4f'], 6: ['Azure', '#5f8dff'], 7: ['Amber', '#ff9d2e'], 8: ['Orchid', '#d96bff'] };
export const CLASS = ['low', 'middle', 'high', 'landmark'], METRES = [75, 95, 115, 150]; // the tallest tower a plot allows
// the two blocks at the end of main street's first 28 numbers belong to the Palace of Play, for ever: no plot there. The city grows past it on both sides and goes on behind it, where main street begins again with number 33 (29 to 32 don't exist)
export const PALACE = [[-1, 5], [0, 5]], palace = (i, j) => PALACE.some(b => b[0] === i && b[1] === j);
const old = (i, j) => (i === 0 || i === -1) && j < 0, parkNo = (i, j) => h32(i, j, 7) % 1000; // the Arcade Street, its square and its four towers
// blocks that chance would make a park or give a square, but all four plots of them are built on (main street and what lies round it). Their number still counts for their neighbours, so no other park moves
const BUILT = ['0,1', '2,-2', '3,-1', '2,2', '-2,3', '-2,4', '1,4'], built = (i, j) => BUILT.includes(i + ',' + j);
// a block that stays open: a park. The lowest number among its neighbours and low enough: never two side by side
export const isPark = (i, j) => { const p = parkNo(i, j); if (p > 210 || built(i, j) || old(i, j) || palace(i, j) || j < 0 && i < 2 || j === 0 && (i === 0 || i === -1)) return false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if ((a || b) && parkNo(i + a, j + b) < p) return false; return true; };
// one plot in ten stays open as a small square, at most one in a block, never on the first blocks
export const isSquare = (i, j, a, b) => !built(i, j) && pick(i, j, 21, 100) < 38 && pick(i, j, 22, 4) === a * 2 + b && Math.abs(i) + Math.abs(j) > 0;
// one of the four plots of a block: a = 0 west, 1 east; b = 0 north, 1 south. The door looks at the avenue on its side
export function plotAt(i, j, a, b) { const [x, z] = blockAt(i, j), k = i + a, q = pick(i * 2 + a, j * 2 + b, 11, 100), c = q < 22 ? 0 : q < 55 ? 1 : q < 82 ? 2 : 3; return { key: [i, j, a, b].join(), avenue: AVENUES[k]?.[0] || 'Avenue ' + k, no: 2 * (2 * (j + 2) + b) + (a ? 2 : 1), at: [x + 20 + 40 * a, z + 20 + 40 * b], yaw: a ? Math.PI / 2 : -Math.PI / 2, height: CLASS[c], limit: METRES[c] }; }
// main street: its numbers up to 28 are given first, one after the other, both sides in turn
export const FIRST = 28; const main = p => p.avenue === AVENUES[0][0] && p.no <= FIRST ? p.no - 1e4 : 0;
// All plots of these blocks, first the one that is given first: main street, then by metres on foot from the square to the door, and a little chance for the block and for the plot, so the edge of the city is never a straight line
export function order(open = OPEN) {
  const L = []; for (const [i, j] of open) { if (old(i, j) || palace(i, j) || isPark(i, j)) continue; for (const a of [0, 1]) for (const b of [0, 1]) { if (isSquare(i, j, a, b)) continue; const p = plotAt(i, j, a, b), dx = Math.abs(p.at[0] + (a ? 27 : -27) - SQUARE[0]), dz = Math.abs(p.at[1] - SQUARE[1]); /* the avenues lead south, so the city grows more along them than across */ L.push([main(p) || (11 * dx + 8 * dz >> 3) + pick(i, j, 31, 110) + pick(i * 2 + a, j * 2 + b, 32, 50), i, j, a, b, p]); } }
  return L.sort((p, q) => { for (let n = 0; n < 5; n++) if (p[n] !== q[n]) return p[n] - q[n]; return 0; }).map(l => l[5]);
}
export function givePlot(taken, id) {
  const L = Array.isArray(taken) ? taken : Object.entries(taken || {}).map(([id, plot]) => ({ id, plot })), mine = L.find(e => e.id === id && e.plot?.key); if (mine) return mine.plot;
  const full = new Set(L.map(e => e.plot?.key)); return order().find(p => !full.has(p.key)) || null;
}
// where the door's threshold is, and where the kerb in front of it
export const doorOf = (p, out = 14) => [p.at[0] + out * Math.round(Math.sin(p.yaw)), p.at[1] + out * Math.round(Math.cos(p.yaw))];
// The maker wishes a height, the plot has the last word: a "high" tower on a "low" plot is built low. Nobody knows their plot beforehand, so that is no fault
export const onPlot = (tower, plot) => CLASS.indexOf(tower.height) > CLASS.indexOf(plot.height) ? { ...tower, height: plot.height } : tower;
