// The whole visit, for any game with where() and steer(): in on foot, a little further, home on foot, in again, home by the button. Phone and laptop, WebKit and Chrome.
//   bun tools/round.mjs <id>     all four, about 4 minutes. B=webkit|chromium and SIZE=iphone|laptop pick one. Pictures in shots/round-<id>-<browser>-<size>-1.png and on
// In the street it walks as a player does, with a thumb or the key W. In the game it steers with your steer(x, y) and goes back the way it came.
// Wherever it stops in the game (12 m in, on the way home, 3 m behind the line) the HUD has to be whole within 3 s, and your own stick or keys have to move the player. It looks for a round stick at the lower left, then for one that comes
// under the thumb, and tries W and the up arrow. Something else? STICK='#pad' names the element, KEY=i the key, STICK=none or KEY=none leaves that check out.
// Both times home it compares the street's picture with the same one without the game (home.mjs). It does so too before it has ever been inside: 2 m before the line it turns round and stands still. What a page shows only until its first visit covers the street there and nowhere else.
// Does the way home stand in a gate (`gate` in game.json)? Then it goes home three times more: through the middle and close along both edges, and on in the street until the camera is through too. It stands the world still on the way, 4 and 1 m before the
// gate's middle and 0.5, 2.5 and 7 m behind it, and looks whose picture is where: outside the arch there may only be the one the camera stands in. WRONG as well: somebody gets stuck, or camera or player jump.
import { approach, hubView } from './approach.mjs';
import './say.mjs'; import fs from 'node:fs'; import { openLocal } from './browser.mjs'; import { start, place, past as over } from './place.mjs'; import { url, stop } from './serve.mjs'; import { streetSeen } from './home.mjs'; import { told } from './reads.mjs'; import { walker } from './walker.mjs'; import { watch, jumps, holdAt, go as on, outside } from './arch.mjs';
const id = process.argv[2]; if (!id) { console.error('STOP: which game? bun tools/round.mjs <id>'); process.exit(2); }
place(id); let bad = 0; fs.mkdirSync('shots', { recursive: true });
for (const t of told(`games/${id}/adapter.js`)) { bad++; console.log('  WRONG ' + t); } // seen without a browser: it may go well here and break elsewhere
for (const browser of process.env.B ? [process.env.B] : ['webkit', 'chromium']) for (const size of process.env.SIZE ? [process.env.SIZE] : ['iphone', 'laptop']) bad += await visit(browser, size);
console.log(bad ? `${bad} ${bad > 1 ? 'things' : 'thing'} went wrong` : 'every visit went well. Now look at the pictures: they show what no test sees'); stop(); process.exit(bad ? 1 : 0);

async function visit(browser, size) {
  const name = `${browser} ${size}`, errors = [], { page, close } = await openLocal({ browser, size }), phone = size === 'iphone', wait = ms => page.waitForTimeout(ms); let n = 0, now = 'loading', control = null;
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GL Driver Message|KHR_parallel_shader_compile|An iframe which has both allow-scripts and allow-same-origin for its sandbox attribute can escape its sandboxing\./.test(m.text())) errors.push(m.text().slice(0, 260)); });
  const shot = async what => { await page.screenshot({ path: `shots/round-${id}-${browser}-${size}-${++n}.png` }); console.log(`  ${n} ${what}`); };
  const { go, halt } = walker(page, size); let entries = 0;
  const mode = m => page.waitForFunction(m => __tv.game.mode === m, m, { timeout: 30000 }), past = m => page.waitForFunction(over, m, { timeout: 60000 }), IN = Math.PI / 2, face = yaw => page.evaluate(yaw => { __tv.me.target = null; __tv.me.yaw = __tv.me.ry = yaw; }, yaw); // IN: the way a hall runs
  // with a gate: whose picture is where, for somebody who is in the street. The world stands still for it, so it sees colours that differ only a little
  let gate = null; const still = async () => { await page.evaluate(() => { __tv.hold = true; }); try { return await outside(page, gate); } finally { await page.evaluate(on); } };
  // home again: the street has to look as it did before there was a game. Whoever came out walking backwards still looks into the game: they turn round first, as a player does
  const turnHome = async () => { if (await page.evaluate(() => __tv.hall.in && __tv.game.m.elements[10] < .5)) { await face(IN + Math.PI); await wait(1800); await page.evaluate(() => { if (window.__steps) window.__steps.length = 0; }); /* that turn is no jump */ } };
  const seen = async () => { await turnHome(); let why = await streetSeen(page); if (why) errors.push(`${now}: ${why}`); if (gate) { why = await still(); if (why) errors.push(`${now}: ${why}`); } };
  // never been inside yet: up to 2 m before the line, round, and stand still. The camera is then behind the line, so the game's picture lies on top and the whole street has to show through it
  const lookBack = async () => {
    now = 'turned round before the line, first visit'; await page.evaluate(d => { __tv.me.target = { x: __tv.me.x - 2 - d, z: __tv.me.z, t: 10 }; }, await page.evaluate(over)); await page.waitForFunction(over, -2.8, { timeout: 15000 }); await page.waitForFunction(() => __tv.me.v < .3, null, { timeout: 15000 }); await face(IN + Math.PI); await wait(1500);
    const s = await page.evaluate(() => ({ mode: __tv.game.mode, top: document.body.dataset.top })); await shot('turned round 2 m before the line, never been inside: the street and the player are there'); if (s.mode !== 'walk' || s.top !== 'game') errors.push(`${now}: the test didn't get to its place (${s.mode}, ${s.top} on top), so this wasn't tested`); else await seen();
    await face(IN); await wait(800); now = 'the way in';
  };
  // after a stop: is the HUD whole within 3 s, and does the game's own control move the player?
  const stopped = async (where, what) => {
    const whole = await page.waitForFunction(() => { const c = __tv.game.cur, R = c.fr.contentDocument.documentElement.classList; return (!c.hud || c.hud.h === 1) && !R.contains('verse-flying') && !R.contains('verse-gone'); }, null, { timeout: 3000 }).then(() => true, () => false);
    await shot(what); if (!whole) errors.push(`${where}: 3 s after stopping the HUD isn't whole`);
    const pick = phone ? process.env.STICK : process.env.KEY; if (pick === 'none') return;
    const at = () => page.evaluate(() => { const w = __tv.game.mode === 'play' && __tv.game.cur.V.game.where(); return w ? [w.x, w.z, w.yaw || 0] : null; });
    const moves = async (down, up) => { const a = await at(); if (!a) return false; await down(); let ok = false; for (let i = 0; i < 15 && !ok; i++) { await wait(100); const b = await at(); if (!b) break; const t = b[2] - a[2]; ok = Math.hypot(b[0] - a[0], b[1] - a[1]) > .3 || Math.abs(Math.atan2(Math.sin(t), Math.cos(t))) > .15; } await up(); await wait(200); return ok; };
    if (!phone) { for (const k of control ? [control] : pick ? [pick] : ['w', 'ArrowUp']) if (await moves(() => page.keyboard.down(k), () => page.keyboard.up(k))) { control = k; return; } errors.push(`${where}: ${pick ? `the key ${pick} doesn't` : "neither W nor the up arrow"} move${pick ? '' : 's'} the player. Another key? KEY=<key>`); return; }
    const spots = control ? [control] : await page.evaluate(pick => { const D = __tv.game.cur.fr.contentDocument, w = D.defaultView, W = w.innerWidth, H = w.innerHeight, mid = e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width]; }; if (pick) return [...D.querySelectorAll(pick)].map(mid); const seen = [...D.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(), s = w.getComputedStyle(e); return r.width >= 60 && r.width < W * .7 && Math.abs(r.width / r.height - 1) < .25 && s.visibility === 'visible' && +s.opacity > 0; }).map(mid).filter(([x, y]) => x < W * .55 && y > H * .5).sort((a, b) => b[2] - a[2]).slice(0, 3); return [...seen, [W * .22, H * .78, 0], [W * .5, H * .7, 0]]; }, pick);
    for (const [x, y] of spots) if (await moves(async () => { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y - 50, { steps: 4 }); }, () => page.mouse.up())) { control = [x, y]; return; }
    errors.push(`${where}: ${pick ? `${pick} doesn't move the player` : "found no stick that moves the player. Name it: STICK='#pad'"}`);
  };
  // walks in until `m` metres past the line, and remembers the way
  const walkIn = async m => { await page.evaluate(() => { const T = window.__trail = []; window.__back = window.__way = null; clearInterval(window.__t); window.__t = setInterval(() => { const g = __tv.game; if (g.mode === 'play') { const w = g.cur.V.game.where(); if (w) T.push([w.x, w.z]); } }, 60); }); await go(); await mode('play'); await shot(`entry ${++entries}: just in`); await past(m).catch(() => { throw Error(`the player came in, but not ${m} m far with steer() held ahead`); }); await halt(); await page.evaluate(() => clearInterval(window.__t)); };
  // back along that way with steer(): first it tries what the stick does (turning on the spot, or walking to that side), then it steers
  const walkHome = near => page.evaluate(async near => {
    const G = __tv.game, V = G.cur.V, g = V.game, m = V.mouth, nap = t => new Promise(y => setTimeout(y, t)), at = () => g.where(), T = window.__back ||= [...window.__trail.reverse(), [m.x - Math.sin(m.yaw) * 6, m.z - Math.cos(m.yaw) * 6]], far = (a, x, z) => Math.hypot(a.x - x, a.z - z), norm = a => Math.atan2(Math.sin(a), Math.cos(a));
    let a = at(), b, i = 0, { turns, cam } = window.__way || {}, stick = 0; const t0 = performance.now(); if (turns === undefined) { g.steer(1, 0, false); await nap(500); b = at(); turns = far(b, a.x, a.z) < .25; g.steer(0, 0, false); a = at();
      if (!turns) { g.steer(0, 1, false); await nap(250); b = at(); cam = Math.atan2(b.x - a.x, b.z - a.z); a = b; } } else i = T.length - 1;
    while (G.mode === 'play' && performance.now() - t0 < 45000) { b = at(); if (!b) break; if (window.__held) { window.__way = { turns, cam }; return ''; } if (near && far(b, m.x, m.z) < near) { g.steer(0, 0, false); window.__way = { turns, cam }; return ''; } while (i < T.length - 1 && far(b, ...T[i]) < 1.6) i++; const want = Math.atan2(T[i][0] - b.x, T[i][1] - b.z);
      if (turns) { const e = norm(want - (b.yaw || 0)); g.steer(Math.max(-1, Math.min(1, -e * 1.6)), Math.abs(e) > .7 ? 0 : 1, false); }
      else { if (far(b, a.x, a.z) > .12) { const h = Math.atan2(b.x - a.x, b.z - a.z); cam = norm(cam + norm(h - stick - cam) * .35); a = b; } stick = norm(want - cam); g.steer(-Math.sin(stick), Math.cos(stick), false); } await nap(60); }
    if (G.mode === 'play') { g.steer(0, 0, false); const e = at(); return `after 45 s the player is still in the game, ${far(e, m.x, m.z).toFixed(1)} m from the mouth`; } return ''; }, near);
  console.log(name); try {
    await page.goto(`${url}?dpr=1&at=${start(id)}`); await page.waitForFunction(() => window.__tv?.hall?.room?.ready, null, { timeout: 60000 }); now = 'the door'; await shot('before the tower'); await go(); await page.waitForFunction(() => __tv.hall.in, null, { timeout: 30000 }); await shot('in the hall, the game is still loading');
    await hubView(page, `shots/round-${id}-${browser}-${size}`); await page.waitForFunction(() => __tv.game.cur?.ready, null, { timeout: 120000 }); console.log(`  ready after ${(await page.evaluate(() => __tv.game.cur.ms / 1000)).toFixed(1)} s`);
    if (!await page.evaluate(() => !!(__tv.game.cur.V.game.where && __tv.game.cur.V.game.steer && __tv.game.cur.V.mouth))) throw Error('this game has no where(), steer() or no mouth "street", so nobody can walk home. Use tools/enter.mjs'); gate = await page.evaluate(() => __tv.game.cur.V.mouth.gate);
    now = 'the approach';
    await approach(page, `shots/round-${id}-${browser}-${size}`);
    now = 'the way in'; await past(-6); await halt(); await shot('before the line'); if (gate) { const why = await still(); if (why) errors.push(`6 m before the gate, on the way in: ${why}`); } await lookBack(); await walkIn(12); await stopped('12 m in', 'inside, standing still: the HUD is whole');
    now = 'the way home'; let why = await walkHome(5); if (why) throw Error(why); await stopped('on the way home', 'on the way home, 5 m before the line: where the street is in sight, it stands in the opening and the player is whole before it'); why = await walkHome(0); if (why) throw Error(why); await shot('just out'); await seen(); await wait(1500); await shot('back in the street: nothing of its HUD is left');
    if (gate) for (const [side, k] of [['through the middle', 0], ['along the left edge', 1], ['along the right edge', -1]]) { // the way home seen from inside: s above 0 is on the left
      now = `home ${side} of the gate`; await face(IN); await wait(600); await walkIn(12); await wait(300); await page.evaluate(s => { const m = __tv.game.cur.V.mouth, a = Math.sin(m.yaw), b = Math.cos(m.yaw); window.__back = Array.from({ length: 15 }, (_, i) => [m.x + (8 - i) * a + s * b, m.z + (8 - i) * b - s * a]); }, k * (gate.width / 2 - 1));
      await page.evaluate(watch); for (const d of [4, 1, -.5, -2.5, -7]) {
        if (d > -1) { const held = page.evaluate(holdAt, d), e = await walkHome(0); if (e) throw Error(e); await held; }
        else { if (d === -2.5) { await page.evaluate(on); const e = await walkHome(0); if (e) throw Error(e); await turnHome(); await go(); } if (!await page.evaluate(holdAt, d)) throw Error(`the player is stuck, ${(-await page.evaluate(over)).toFixed(1)} m behind the middle of the gate`); }
        const why = await outside(page, gate), spot = `${Math.abs(d)} m ${d > 0 ? 'before' : 'behind'}`; await shot(`${side}, ${spot} the middle of the gate`); if (why) errors.push(`${now}, ${spot} its middle: ${why}`);
      }
      await page.evaluate(on);
      await halt(); errors.push(...(await page.evaluate(jumps)).map(t => `${now}: ${t}`)); await wait(1200);
    }
    now = 'in again'; await page.evaluate(yaw => { __tv.me.yaw = __tv.me.ry = yaw; }, IN); await wait(600); await walkIn(3); await stopped('3 m behind the line', `entry ${entries}, stopped right behind the line: the HUD is whole`);
    now = 'the button'; await page.click('#leave'); await mode('walk'); await wait(300); await seen(); await wait(4000); await shot('home by the button');
    now = 'out by the door'; if (await page.evaluate(() => __tv.hall.in)) { await face(IN + Math.PI); await go(); await page.waitForFunction(() => !__tv.hall.in, null, { timeout: 60000 }); await wait(1500); await halt(); await shot('out by the door'); }
  } catch (e) { errors.push(`${now}: ${e.message.split('\n')[0]}`); await shot('stopped here').catch(() => { }); }
  const inner = await page.evaluate(() => __tv.game.cur?.V?.errors || []).catch(() => []); errors.push(...inner.map(e => 'in the game: ' + (e.message || e))); const E = [...new Set(errors)]; console.log(E.length ? E.map(e => '  WRONG ' + e).join('\n') : '  no errors'); await Promise.race([close(), new Promise(r => setTimeout(r, 5000))]); return E.length ? 1 : 0;
}
