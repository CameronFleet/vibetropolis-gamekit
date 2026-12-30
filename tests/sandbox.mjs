// bun tests/sandbox.mjs after bunx playwright install chromium webkit
import assert from 'node:assert/strict';
import { openLocal } from '../tools/browser.mjs';
import { preview } from '../tools/preview.mjs';

for (const browser of ['chromium','webkit']) {
  const {page,close} = await openLocal({browser,size:'laptop'});
  try {
    for (const id of ['moth-minute','coinfield']) {
      const server = await preview(id,'example/'+id);
      try {
        const flat = id === 'moth-minute';
        await page.goto(server.url);
        const ready = async () => {
          await page.locator('#loading').waitFor({state:'hidden'});
          return page.frames().find(f => f.url().includes('/__community/'));
        };
        await page.locator('[data-mode=sandbox]').click();
        const game = await ready();
        const frame = page.locator('iframe');
        assert.equal(await frame.getAttribute('sandbox'), flat ? 'allow-scripts' : 'allow-scripts allow-pointer-lock');
        assert.equal(await frame.getAttribute('allow'), 'autoplay *; gamepad *');
        assert.equal(await frame.getAttribute('credentialless'), '');
        assert.equal(await frame.getAttribute('referrerpolicy'), 'no-referrer');
        assert.equal(await game.evaluate(() => document.referrer), '');
        const result = await game.evaluate(async () => {
          let denied = false;
          try { void window.localStorage; } catch (e) { denied = e.name === 'SecurityError'; }
          return [self.origin,denied,verse.mode,await verse.load()];
        });
        assert.deepEqual(result,['null',true,'free',null]);
        if (browser === 'chromium') {
          assert.equal(await game.evaluate(() => document.featurePolicy.allowsFeature('gamepad')),true);
          await game.evaluate(() => { new AudioContext(); });
          await game.locator('canvas').first().click();
          await page.getByText(/^Web Audio · running/).waitFor();
        }
        await game.evaluate(async flat => {
          if (flat) { window.moth.S.best = 7; window.moth.S.save(); }
          else {
            verse.inside.state.coins = 7;
            await verse.game.checkpoint();
          }
        },flat);
        await page.getByText(/Saved locally/).waitFor();
        await page.locator('#action').click();
        const resumed = await ready();
        assert.equal(await resumed.evaluate(flat => flat ? window.moth.S.best : verse.inside.state.coins,flat),7);
        if (!flat) {
          const change = await resumed.evaluate(async () => {
            const hero = verse.inside.hero;
            const before = hero.position.clone();
            verse.game.steer(0,-1);
            await new Promise(resolve => setTimeout(resolve,500));
            verse.game.steer(0,0);
            return before.distanceTo(hero.position);
          });
          assert.ok(change > 0);
        }
        await resumed.evaluate(() => {
          const blob = URL.createObjectURL(new Blob(['postMessage(1)'], {type:'text/javascript'}));
          try { new Worker(blob); } catch {}
        });
        await page.getByText(/Hosted games cannot start workers/).waitFor();
        await page.locator('[data-mode=tower]').click();
        await page.locator('#loading').waitFor({state:'hidden'});
        assert.match(await frame.getAttribute('sandbox'),/allow-same-origin/);
        console.log(browser,id,'sandbox, restore and return to practice passed');
      } finally { server.stop(); }
    }
  } finally { await close(); }
}
