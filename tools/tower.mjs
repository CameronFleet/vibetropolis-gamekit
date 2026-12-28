// Pictures of your tower, without starting the game: from down the street (its large sign), from the pavement before it, along the avenue, from the middle distance, from afar, and its door from near (the small sign).
// For the last two it takes a spot from which no other tower is in the way (sight.mjs); if there is none, it says who is, and that counts as wrong.
//   bun tools/tower.mjs <id>     phone upright and laptop. SIZE=iphone|laptop picks one, B=webkit|chromium the browser. shots/tower-<id>-<size>-<what>.png
// Look at them: is the name read at a glance from the street, and who made it at the door? Would you know this tower among the grey ones, also from afar? Is the door the first thing you see from the pavement?
import './say.mjs'; import fs from 'node:fs'; import { openLocal } from './browser.mjs'; import { place, start } from './place.mjs'; import { views } from './sight.mjs'; import { url, stop } from './serve.mjs'; import { tryTower } from './towers.mjs';
const id = process.argv[2]; if (!id) { console.error('STOP: which game? bun tools/tower.mjs <id>'); process.exit(2); } const g = place(id), Y = 5.5; /* the pavement */ fs.mkdirSync('shots', { recursive: true });
{ const T = await tryTower(g); for (const t of [...T.bad.map(t => 'WRONG ' + t), ...T.say]) console.log(t); if (T.bad.length) { stop(); process.exit(1); } } let bad = 0;
const up = ([x, y, z]) => [x, Y + y, z], VIEWS = views(g, JSON.parse(fs.readFileSync('site/games/list.json', 'utf8')));
for (const v of VIEWS) if (v.seen < .5) { bad++; console.log(`WRONG ${v.what}: ${v.by} stands in the way, only ${Math.round(v.seen * 100)} % of your tower's front is in sight. Try another plot: PLOT="Gold 10" bash build.sh`); }
for (const size of process.env.SIZE ? [process.env.SIZE] : ['iphone', 'laptop']) {
  const errors = [], { page, close } = await openLocal({ browser: process.env.B || 'webkit', size }); page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GL Driver Message|KHR_parallel_shader_compile/.test(m.text())) errors.push(m.text().slice(0, 300)); });
  try { await page.goto(`${url}?dpr=1&at=${start(id, 60)}`); await page.waitForFunction(() => window.__tv?.on, null, { timeout: 60000 }); await page.evaluate(() => { document.querySelector('#note').style.display = document.querySelector('#map').style.display = 'none'; });
    for (const { what, eye, to, fov } of VIEWS) { await page.evaluate(v => { __tv.view = v; }, [up(eye), up(to), fov]); await page.waitForTimeout(700); await page.screenshot({ path: `shots/tower-${id}-${size}-${what}.png` }); } } catch (e) { errors.push(e.message.split('\n')[0]); }
  console.log(size, errors.length ? '\n  WRONG ' + [...new Set(errors)].join('\n  WRONG ') : `shots/tower-${id}-${size}-*.png: ${VIEWS.map(v => v.what).join(', ')}`); bad += errors.length; await Promise.race([close(), new Promise(r => setTimeout(r, 5000))]);
}
stop(); process.exit(bad ? 1 : 0);
