// Into Coin Field and home again on foot, as a player does it: with a thumb at phone size, with keys at laptop size.
//   bun tests/coinfield-home.mjs     Pictures in shots/home-1.png and on. SIZE=laptop and B=chromium as in enter.mjs
// For your own game: copy it, then change `id` and what stands under "the game's own".
import '../tools/say.mjs'; import fs from 'node:fs';
import { openLocal } from '../tools/browser.mjs'; import { start, past as over } from '../tools/place.mjs'; import { url, stop } from '../tools/serve.mjs';

const id = 'coinfield', phone = process.env.SIZE !== 'laptop', errors = [];
const { page, close } = await openLocal({ browser: process.env.B || 'webkit', size: phone ? 'iphone' : 'laptop' });
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GL Driver Message|KHR_parallel_shader_compile|An iframe which has both allow-scripts and allow-same-origin for its sandbox attribute can escape its sandboxing\./.test(m.text())) errors.push(m.text().slice(0, 260)); });

// ---- the street: a thumb anywhere on the picture, pushed up, or the key W
const { width, height } = page.viewportSize(), wait = ms => page.waitForTimeout(ms);
const push = async (x, y, dx, dy) => { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 4 }); };
const go = () => phone ? push(width / 2, height * .8, 0, -70) : page.keyboard.down('w');
const halt = () => phone ? page.mouse.up() : page.keyboard.up('w');
const mode = m => page.waitForFunction(m => __tv.game.mode === m, m, { timeout: 30000 });
// how far they are past the line, in metres; below 0: before it
const past = m => page.waitForFunction(over, m, { timeout: 60000 });

// ---- the game's own
let game;                                                                             // its page
const hero = f => game.waitForFunction(f, null, { timeout: 30000 });
const KEY = { ahead: 'ArrowUp', left: 'ArrowLeft' }, WAY = { ahead: [0, -50], left: [-50, 0] };
const play = async what => { if (!phone) return page.keyboard.down(KEY[what]); await there(); const b = await game.locator('#stick').boundingBox(); await push(b.x + b.width / 2, b.y + b.height / 2, ...WAY[what]); };
const rest = what => phone ? page.mouse.up() : page.keyboard.up(KEY[what]);
const hud = () => game.evaluate(() => ['#hud', '#stick'].map(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(), c = getComputedStyle(e); return c.display === 'none' || (c.visibility === 'visible' && +c.opacity === 1 && r.x >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.y >= 0 && !document.documentElement.classList.contains('verse-flying')); }).every(Boolean));

const there = async () => { for (let i = 0; i < 40; i++) { if (await hud()) return true; await wait(250); } return false; }; // the HUD flies in once they stand still; a busy computer takes longer over it

let n = 0;
const shot = async what => {
  await page.screenshot({ path: `shots/home-${++n}.png` });
  console.log(n, what, JSON.stringify(await page.evaluate(() => ({ mode: __tv.game.mode, x: +__tv.me.x.toFixed(1), z: +__tv.me.z.toFixed(1), errors: __tv.game.cur?.V?.errors || [] }))));
};
fs.mkdirSync('shots', { recursive: true });
try {
  await page.goto(`${url}?dpr=1&at=${start(id)}`);
  await page.waitForFunction(() => window.__tv?.hall?.room?.ready, null, { timeout: 60000 }); await shot('before the tower');
  await go(); await page.waitForFunction(() => __tv.hall.in, null, { timeout: 30000 }); await shot('in the hall');
  await page.waitForFunction(() => __tv.game.cur?.ready, null, { timeout: 90000 });
  game = page.frames().find(f => f !== page.mainFrame());

  await past(-9); await shot('walking to the line');
  await past(-.6); await halt(); await wait(400); await shot('at the line, going in');

  await go(); await mode('play'); await shot('just in'); await hero(() => verse.inside.hero.position.z > 3); await halt();
  const whole = await there();
  await shot('let go right behind the line'); if (!whole) throw Error('they have stood still behind the line for 10 s and have no HUD');

  await play('ahead'); await hero(() => verse.inside.hero.position.z > 12); await rest('ahead'); await wait(900); await shot('inside, with the HUD');
  await play('left'); await hero(() => verse.inside.hero.rotation.y >= 3.1); await rest('left'); await wait(400); await shot('looking home');

  await play('ahead'); await hero(() => verse.inside.hero.position.z < 1.2); await rest('ahead'); await wait(400); await shot('at the line, going home');
  await play('ahead'); await mode('walk'); await rest('ahead'); await shot('over the line');
  await go(); await wait(3000); await halt(); await wait(600); await shot('back in the hall');
} catch (e) { errors.push(e.message.split('\n')[0]); await shot('stopped here'); }
console.log([...new Set(errors)].join('\n') || 'no errors');
await Promise.race([close(), wait(5000).catch(() => { })]); stop(); process.exit(errors.length ? 1 : 0);
