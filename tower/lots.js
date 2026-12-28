// Where a 2D game stands in the city: the small lots of the arcade, beside the plots of the towers (plots.js). The city gives the lot, the register keeps it, and it never moves again.
//   giveLot(taken, id) -> { key: 'arcade,1', avenue: 'Arcade', no: 1, at: [x, z], yaw, width, depth } or null when every open lot is full
// taken: as for givePlot; what isn't a lot in it is passed over. World metres: x east, z south. yaw: where the front looks, 0 is +z. at: the lot's middle.
import { LOT } from '../front/format.js';
// Vibe-O-Rama ground floor, in world metres.
export const HALL = { x0: -92.2, x1: -51.9, z0: 104, z1: 135.1, high: 14.6 };
// Back-to-back islands. The first pair are the inside ends facing spawn.
export const islands = [];
for (const z of [117.7,126.1]) for (const row of [-1,1]) for(let i=0;i<7;i++) for(const side of [-1,1]) {
  const t = side*14*Math.PI/180, a = side*((i-3)*.94+(row<0&&z===117.7?(i===0?-.32:.31):0)), b = row*.44;
  const at = [-72+side*6.25+a*Math.cos(t)+b*Math.sin(t), z-a*Math.sin(t)+b*Math.cos(t)];
  islands.push({at, yaw: t+(row<0?Math.PI:0), width:row<0&&z===117.7&&i===0?1.42:.84, depth:.84});
}
const lot = (no, x, z, width) => ({ key: 'arcade,' + no, avenue: 'Arcade', no, at: [x, z], yaw: no % 2 ? Math.PI / 2 : -Math.PI / 2, width, depth: LOT.depth });
// Keys 9–24 belong to the closed legacy street. Keep them reserved.
const hall = islands.map((q,i)=>{
  const no=i<8?i+1:i+17;
  return {...q,key:'arcade,'+no,avenue:'Arcade',no};
});
const
  // the old arcade street: the middles of its houses between their party walls, from the square on. Behind each front lie 15 m, but two small shops of 4.8 by 5 m with a pier between them stand in the way
  west = [55.3, 44.1, 33, 11.7, .5, -10.6, -21.8, -32.9], east = [54.9, 43.8, 32.7, 21.5, 10.5, -10.4, -21.4, -32.5];
// odd numbers in the west, even ones in the east, as along an avenue. New ones are only ever added at the end
export const LOTS = [...hall, ...west.flatMap((z, r) => [lot(2 * r + 9, -83, z, LOT.width), lot(2 * r + 10, -61, east[r], LOT.width)])];
// how many of them can be built on today: the hall. The others wait until the small shops are cut out of the old houses; until then nobody gets one
export const READY = hall.length;
export const isLot = p => /^arcade,/.test(p?.key), lotAt = key => LOTS.find(l => l.key === key) || null;
export function giveLot(taken, id) {
  const L = (Array.isArray(taken) ? taken : Object.entries(taken || {}).map(([id, plot]) => ({ id, plot }))).filter(e => isLot(e.plot)), mine = L.find(e => e.id === id); if (mine) return mine.plot;
  const full = new Set(L.map(e => e.plot.key)); return LOTS.slice(0, READY).find(l => !full.has(l.key)) || null;
}
/** the spot before its front, as far out as the lot's end and a step more: where the way there ends */
export const before = (l, out = 1) => { const d = l.depth / 2 + out; return [+(l.at[0] + d * Math.sin(l.yaw)).toFixed(2), +(l.at[1] + d * Math.cos(l.yaw)).toFixed(2)]; };
