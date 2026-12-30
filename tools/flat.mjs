// Walks up to a 2D game's front, in, plays a moment, and goes home: bun tools/flat.mjs <id>   SIZE=laptop: with keys. B=chromium. Pictures in shots/flat-*.png
// It takes one picture after the other all the way, and says how many were black and how many jumped. WAY=game: home by the game's own way out (verse.leave) instead of the button.
import './say.mjs'; import fs from 'node:fs'; import { openLocal } from './browser.mjs'; import { url, stop } from './serve.mjs'; import { walker } from './walker.mjs';
const size = process.env.SIZE || 'iphone', D = process.cwd() + '/shots/', id = process.argv[2], errs = [];
fs.mkdirSync(D, { recursive: true });
const g = JSON.parse(fs.readFileSync(process.cwd() + '/site/games/list.json', 'utf8')).find(g => g.lot && g.here && (!id || g.id === id));
if (!g) throw Error(`${id || 'a 2D game'} is not in the street yet: bun tools/game.mjs <id> <folder>, then bash build.sh`);
const { page, close, chip } = await openLocal({ browser: process.env.B || 'webkit', size }), { go, halt } = walker(page, size), out = 13;
const s = Math.sin(g.lot.yaw), c = Math.cos(g.lot.yaw), at = [g.lot.at[0] + s * out, g.lot.at[1] + c * out, g.lot.yaw + Math.PI];
page.on('pageerror', e => errs.push('PE ' + e.message));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 260)); });
const shot = n => page.screenshot({ path: `${D}flat-${n}.png` }), mode = m => page.waitForFunction(m => __tv.planes.mode === m && !__tv.planes.fading, m, { timeout: 30000 });
let film = [], on = false, run = null;
const roll = async () => { while (on) film.push({ jpg: await page.screenshot({ type: 'jpeg', quality: 60, scale: 'css' }), ...(await page.evaluate(() => ({ intro: !!__tv.planes.intro, mode: __tv.planes.mode, k: +(__tv.planes.at_?.stand.k ?? 0).toFixed(2) }))) }); };
const start = () => { on = true; run = roll(); }, cut = async () => { on = false; await run; };
let bad = 0; try {
  await page.goto(`${url}?dpr=1&at=${at}`);
  await page.waitForFunction(() => window.__tv?.on, null, { timeout: 90000 });
  await page.waitForFunction(() => __tv.planes.cur?.ready, null, { timeout: 60000 });
  await page.waitForTimeout(900); await shot('street');
  console.log(`${g.id} is on its screen after ${await page.evaluate(() => __tv.planes.cur.ms)} ms${chip ? '' : ', without a graphics chip'}`);
  start(); await go(); await page.waitForSelector('#flat-play:visible',{timeout:20000}); await halt();
  if (await page.evaluate(()=>__tv.planes.mode !== 'walk')) throw Error('cabinet started before Play');
  if(size==='laptop') await page.keyboard.press('e'); else await page.click('#flat-play');
  await page.waitForFunction(() => __tv.planes.mode === 'in', null, { timeout: 20000 }); await page.waitForSelector('[data-cabinet-boot]',{timeout:20000});
  await page.waitForTimeout(1550); await shot('loading'); await mode('play'); await cut();
  const n = film.length; await page.waitForTimeout(1500); await shot('play');
  console.log('in the game', JSON.stringify(await page.evaluate(() => { const c = __tv.planes.cur, r = c.fr.getBoundingClientRect(); return { stats: c.V.game.stats(), page: [r.x, r.y, r.width, r.height], keys: document.activeElement === c.fr, errors: c.V.errors }; })));
  start(); if (process.env.WAY === 'game') await page.evaluate(() => __tv.planes.cur.V.leave()); else await page.click('#leave'); await mode('walk'); await cut(); await page.waitForTimeout(1200); await shot('home');
  // how bright each picture is, and how far it lies from the one before
  const sums = await page.evaluate(async L => { const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = 32; c.height = 32; let was = null; const out = []; for (const s of L) { const i = new Image(); i.src = 'data:image/jpeg;base64,' + s; await i.decode(); x.drawImage(i, 0, 0, 32, 32); const d = x.getImageData(0, 0, 32, 32).data; let l = 0, e = 0; for (let j = 0; j < d.length; j += 4) for (let k = 0; k < 3; k++) { l += d[j + k]; if (was) e += Math.abs(d[j + k] - was[j + k]); } was = d; out.push([l / 3072, e / 3072]); } return out; }, film.map(f => f.jpg.toString('base64')));
  sums.forEach(([l, e], i) => { const f = film[i], b = film[i - 1], swap = b && b.intro === f.intro && f.k === 1 && b.k === 1 && i !== n, black = l < 6, jump = swap && e > 14; if (black || jump) { bad++; fs.writeFileSync(`${D}flat-bad-${i}.jpg`, f.jpg); console.log(`picture ${i} (${f.mode}, ${f.k}): ${black ? 'black' : `jumps by ${e.toFixed(1)}`}`); } });
  const swaps = sums.filter((_, i) => i && i !== n && film[i].intro === film[i - 1].intro && film[i].k === 1 && film[i - 1].k === 1).map(q => q[1]);
  const half = film.findIndex(f => f.k > 0.35 && f.k < 0.8); if (half >= 0) fs.writeFileSync(D + 'flat-half.jpg', film[half].jpg);
  console.log(`${film.length} pictures (${n} in, ${film.length - n} home): ${bad} black or jumping, the darkest ${Math.min(...sums.map(q => q[0])).toFixed(1)} of 255, the largest step while the page takes the screen's place ${Math.max(0, ...swaps).toFixed(1)}`);
  const left = await page.evaluate(() => { const P = __tv.planes, c = __tv.me; return { mode: P.mode, still: P.rests(), seen: c.g.visible, flat: document.body.dataset.flat || null, front: P.fronts.length }; });
  console.log('home', JSON.stringify(left)); if (left.mode !== 'walk' || left.still || left.flat) bad++;
  await page.evaluate(([x, z, y]) => __tv.me.put(x, z, y), [g.lot.at[0] + s * 60, g.lot.at[1] + c * 60, g.lot.yaw]); await page.waitForFunction(() => !__tv.planes.cur && document.querySelectorAll('#world-game iframe').length === 0, null, { timeout: 15000 }); console.log('60 m away: its page is closed');
} catch (e) { bad++; console.log('WRONG', e.message.split('\n')[0], JSON.stringify(await page.evaluate(() => { const P = window.__tv?.planes; return P && { mode: P.mode, cur: !!P.cur, ready: P.cur?.ready, joined: !!P.cur?.joined, at: [__tv.me.x, __tv.me.z] }; }).catch(() => null))); await shot('wrong').catch(() => { }); }
console.log([...new Set(errs)].slice(0, 10).join('\n') || 'no errors');
await Promise.race([close(), new Promise(r => setTimeout(r, 5000))]); stop(); process.exit(bad || errs.length ? 1 : 0);
