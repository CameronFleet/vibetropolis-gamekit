// Which files does a game ask for when it starts? Opens it once through its tower's door, writes them to games/<id>/start.json (kept in git) and to site/games/<id>/.
// bun tools/start.mjs <id>   Run it after tools/game.mjs when the game's release changed. Addresses hold '*' for the build.
import { openLocal } from './browser.mjs'; import { serve } from './slow.mjs'; import { start, past } from './place.mjs'; import fs from 'fs';
const id = process.argv[2], R = process.cwd() + '/'; if (!/^[a-z0-9-]+$/.test(id || '')) throw Error('which game? bun tools/start.mjs <id>');
const s = serve({ cache: 'no-store' }), { page, close } = await openLocal({ browser: 'webkit', size: 'iphone' }), taken = JSON.parse(fs.readFileSync(`${R}site/games/${id}/taken.json`));
await page.goto(`${s.url}?dpr=1&noahead&at=${start(id)}`); await page.waitForFunction(() => window.__tv?.hall?.room?.ready, null, { timeout: 60000 }); await page.keyboard.down('w'); await page.waitForFunction(id => window.__tv?.game?.cur?.g.id === id && __tv.game.cur.ready, id, { timeout: 180000 }); const ms = await page.evaluate(() => __tv.game.cur.ms), till = performance.now();
await page.waitForFunction(past, -10, { timeout: 60000 }); await page.keyboard.up('w'); await page.waitForTimeout(3000);
const seen = new Map(); for (const l of s.log) { const p = l.p.slice(1); if (l.n >= 0 && p.startsWith(`games/${id}/b/`) && l.t < till + 3000) seen.set(p.slice(`games/${id}/`.length).replace(`b/${taken.folder || taken.build}/`, 'b/*/'), l.n); }
const out = { files: [...seen.keys()] }; fs.writeFileSync(`${R}games/${id}/start.json`, JSON.stringify(out, null, 0).replaceAll('","', '",\n"') + '\n'); console.log(`${id}: ready after ${ms} ms, ${seen.size} files, ${([...seen.values()].reduce((a, b) => a + b, 0) / 1048576).toFixed(1)} MB (unzipped)`);
await Promise.race([close(), new Promise(r => setTimeout(r, 4000))]); s.stop(); process.exit(0);
