// Where a game stands in the practice street, what the register says about it, and where the pictures of its tower are taken from. No browser needed.
import { addressOf } from '../tower/words.js';
import { test } from './plain.mjs'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { order, doorOf } from '../tower/plots.js'; import { sight, views, cuts, out } from '../tools/sight.mjs'; import { walker } from '../tools/walker.mjs';
const K = new URL('..', import.meta.url).pathname, tower = JSON.parse(fs.readFileSync(K + 'games/coinfield/game.json', 'utf8')).tower;
const street = ids => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'gamekit-')) + '/'; for (const id of ids) { fs.mkdirSync(`${d}games/${id}`, { recursive: true }); fs.writeFileSync(`${d}games/${id}/game.json`, JSON.stringify({ id, name: id, tower: { ...tower, height: 'landmark' } })); fs.mkdirSync(`${d}site/games/${id}`, { recursive: true }); fs.writeFileSync(`${d}site/games/${id}/index.html`, ''); } return d; };
const run = (d, tool, PLOT, ...a) => spawnSync(process.execPath, [K + 'tools/' + tool, ...a], { cwd: d, encoding: 'utf8', env: { ...process.env, PLOT } }), list = d => Object.fromEntries(JSON.parse(fs.readFileSync(d + 'site/games/list.json', 'utf8')).map(g => [g.id, g]));

test('PLOT puts a game on the plot it was given; the list says which door, how high, and whether there is a start.json', () => {
  const d = street(['coinfield', 'rally']); fs.writeFileSync(d + 'site/games/rally/start.json', '{"files":[]}'); let r = run(d, 'register.mjs', '10 Main Thread St'); assert.equal(r.status, 0, r.stderr); const { rally, coinfield } = list(d);
  assert.equal(addressOf(rally.plot), '10 Main Thread St'); assert.deepEqual([rally.from, rally.to], [[-89, 187], [-65 - 48, 187]]); assert.equal(rally.tower.height, 'landmark'); assert.equal(rally.built, 'low'); assert.equal(rally.start, true); assert.equal(coinfield.start, false); assert.notEqual(coinfield.plot.key, rally.plot.key);
  r = run(d, 'place.mjs', '', 'rally'); assert.match(r.stdout, /threshold of its door is at -89, 187\./); assert.match(r.stdout, /at=-65,187,/); // 24 m before it
  assert.equal(run(d, 'register.mjs', 'coinfield: gold 12').status, 0); assert.equal(list(d).coinfield.plot.no, 12); r = run(d, 'register.mjs', '99 Main Thread St'); assert.notEqual(r.status, 0); assert.match(r.stderr, /no plot "99 Main Thread St"/); fs.rmSync(d, { recursive: true });
  const two = street(['a1', 'b2']); r = run(two, 'register.mjs', '10 Main Thread St'); assert.notEqual(r.status, 0); assert.match(r.stderr, /for which game\?/); fs.rmSync(two, { recursive: true });
});
test('on every plot the tower is in sight in all six pictures, and a wall in the way is told', () => {
  const g = { id: 'x', name: 'X', tower }; for (const plot of order()) { const e = { ...g, plot }; for (const v of views(e, [e])) assert.ok(v.seen >= .75, `${plot.avenue} ${plot.no}, ${v.what}: ${v.seen}, ${v.by}`); }
  const at = [0, 0], me = { plot: { at, yaw: 0 }, name: 'me', lo: [-16, 0, -18], hi: [16, 90, 14] }, wall = { plot: { at: [0, 60], yaw: Math.PI }, name: 'wall', lo: [-20, 0, -5], hi: [20, 95, 5] }; assert.deepEqual(sight([0, 30, 118], me, [wall]), { seen: 0, by: 'wall' }); assert.equal(sight([0, 30, 50], me, [wall]).seen, 1); assert.ok(cuts(wall, [0, 200, 60], [0, 10, 60]));
  const p = order()[1]; assert.deepEqual(out(p, [0, 0, 14]).map(Math.round), [doorOf(p)[0], 0, doorOf(p)[1]]);
});
test('at phone size one walks with a thumb, at laptop size with W', async () => {
  for (const [size, want] of [['iphone', 'move down move up'], ['laptop', 'key w unkey w']]) { const L = [], say = t => async () => { L.push(t); }, page = { viewportSize: () => ({ width: 393, height: 660 }), mouse: { move: say('move'), down: say('down'), up: say('up') }, keyboard: { down: async k => { L.push('key ' + k); }, up: async k => { L.push('unkey ' + k); } } }, { go, halt } = walker(page, size); await go(); if (size === 'iphone') await go(); await halt(); assert.equal(L.join(' '), want); }
});
test('a page that sends the reader to a heading of another page names one that is there', () => {
  const read = f => fs.readFileSync(K + f, 'utf8'), F = [...fs.readdirSync(K).filter(f => /\.(md|d\.ts)$/.test(f)), ...fs.readdirSync(K + 'guide').map(f => 'guide/' + f)], bad = []; let n = 0;
  for (const f of F) for (const [, to, head] of read(f).matchAll(/`?((?:guide\/)?[\w-]+\.md)`?,? "([^"\n]+)"/g)) { n++; if (!fs.existsSync(K + to) || ![...read(to).matchAll(/^#+ (.+)$/gm)].some(m => m[1].replaceAll('`', '').startsWith(head.replace(/[.,]$/, '')))) bad.push(`${f}: ${to} has no "${head}"`); }
  assert.ok(n > 8); assert.deepEqual(bad, []);
});
