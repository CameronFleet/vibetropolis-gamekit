import { listingFor } from './listed.mjs';
// The register of the practice street: site/games/list.json, from every games/<id>/game.json. Each game gets a plot by the city's own rule (tower/plots.js), in the order of their names. In the real city it gets one when it is handed in, and keeps it for good.
// PLOT="10 Main Thread St" bash build.sh   puts your game on that plot, until the next build without it. With more than one game besides the example: PLOT="<id>: 10 Main Thread St"
import { addressOf, means } from '../tower/words.js';
import fs from 'node:fs'; import { givePlot, order, onPlot, doorOf } from '../tower/plots.js'; import { towerOf } from '../tower/format.js'; import { LOT } from '../front/format.js'; import { json } from './parse.mjs'; const R = process.cwd() + '/', COLOURS = ['#7dff9b', '#a88bff', '#ff8f3d', '#4fe0ff', '#e6ff4f', '#ff5a4f', '#5f8dff'];
// What a plot makes of a game, in every register (here and in the world's own). from: the threshold of its door; to: 24 m further into the tower. load above 1: nothing begins by where one stands, only the door opens the game.
// built: the height the tower really gets, which is lower than tower.height where the plot allows less
export const wayIn = (plot, g) => ({ from: doorOf(plot), to: doorOf(plot, -10), wide: 14, load: 9, built: onPlot(towerOf(g), plot).height });
// The small fronts of 2D games ("view": "2d") stand side by side here, four to a plot, on the first plots the towers leave free. The real city has an arcade for them (tower/lots.js); this street has none, and a front only asks for { at, yaw, width, depth }
export function lots(n, taken) {
  const full = new Set(taken), free = order().filter(p => !full.has(p.key)), gap = LOT.width + 0.6;
  return Array.from({ length: n }, (_, i) => {
    const p = free[i >> 2]; if (!p) return null;
    const across = ((i % 4) - (Math.min(4, n - (i & ~3)) - 1) / 2) * gap, out = 15 - LOT.depth / 2, s = Math.round(Math.sin(p.yaw)), c = Math.round(Math.cos(p.yaw));
    return { at: [p.at[0] + across * c + out * s, p.at[1] - across * s + out * c], yaw: p.yaw, width: LOT.width, depth: LOT.depth, key: p.key, avenue: p.avenue, no: p.no };
  });
}
// PLOT, as { id: plot }
export function wished(text, ids) {
  if (!text) return {}; const [, who, where] = text.match(/^\s*(?:([a-z0-9-]+)\s*:)?\s*(.*?)\s*$/), L = order(), plot = L.find(p => means(where, p)), mine = ids.length > 1 ? ids.filter(id => !['coinfield', 'moth-minute'].includes(id)) : ids;
  if (!plot) throw Error(`PLOT="${text}": the practice street has no plot "${where}". It has ${L.map(p => addressOf(p)).join(', ')}`); if (who ? !ids.includes(who) : mine.length !== 1) throw Error(`PLOT="${text}": for which game? PLOT="<id>: ${where}", with one of ${ids.join(', ') || '(no game is taken in yet)'}`); return { [who || mine[0]]: plot };
}
export function register(wish = process.env.PLOT) {
  // a folder that isn't finished yet is left out and named; it doesn't keep the others from their street
  let n = 0; const ids = fs.readdirSync(R + 'games').sort(), given = wished(wish, ids.filter(id => fs.existsSync(`${R}games/${id}/game.json`) && fs.existsSync(`${R}site/games/${id}/index.html`))), L = ids.filter(id => fs.existsSync(`${R}games/${id}/game.json`)).flatMap(id => {
    let g, torn = 'is not JSON'; try { g = json(fs.readFileSync(`${R}games/${id}/game.json`, 'utf8'), ''); } catch (e) { torn = e.message.trim(); } const why = !g || typeof g !== 'object' ? torn : g.id !== id ? `says "id": "${g.id}", but its folder is "${id}"` : ''; if (why) { console.warn(`CAREFUL: games/${id}/game.json ${why}. This game is left out until that is right.`); return []; } const to = `${R}site/games/${id}/`, taken = fs.existsSync(to + 'taken.json') ? JSON.parse(fs.readFileSync(to + 'taken.json', 'utf8')) : {}, here = fs.existsSync(to + 'index.html');
    const flat = g.view === '2d', plot = here && !flat ? givePlot(given, id) : null; if (plot) given[id] = plot; else if (here && !flat) console.warn(`CAREFUL: every plot of the practice street is taken, so ${id} is left out. Take another game out of games/`);
    const { from, to: _, wide, load, road, further, line, ...own } = g; // the city's to give
    const listing=here?listingFor(R+'games/'+id,g):{};
    return { ...own, ...listing, ...(plot && { plot, ...wayIn(plot, g) }), start: fs.existsSync(to + 'start.json'), kind: 'game', state: 'open', practice: true, here, colour: g.colour || COLOURS[n++ % 7], build: taken.build, stamp: taken.stamp };
  });
  { const F = L.filter(g => g.view === '2d' && g.here), P = lots(F.length, Object.values(given).map(p => p.key)); F.forEach((g, i) => { if (P[i]) g.lot = P[i]; }); }
  fs.mkdirSync(R + 'site/games', { recursive: true }); fs.writeFileSync(R + 'site/games/.list', JSON.stringify(L)); fs.renameSync(R + 'site/games/.list', R + 'site/games/list.json'); return L;
}
if (import.meta.main) for (const e of register()) console.log(e.id, e.here ? e.plot || e.lot ? addressOf(e.plot || e.lot) : 'no plot left' : 'not taken in yet: bun tools/game.mjs ' + e.id + ' <folder>');
