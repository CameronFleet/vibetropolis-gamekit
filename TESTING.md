# Testing your game in the practice street

`bun tools/enter.mjs <id>` is the first test, `bun tools/round.mjs <id>` the big one. All of it runs in a hidden browser that only opens addresses on this computer.

Check hosted permissions, controls, sound and saves in [Sandbox](guide/preview.md). Run both examples with `bun tests/sandbox.mjs`.

## `enter.mjs`: in, a look, home by the button

It walks through your tower's door and the hall into your game, waits a moment, and presses the "Street" button. Phone size in WebKit, walking with a thumb; `SIZE=laptop bun tools/enter.mjs <id>` tests at laptop size with the key W, `B=chromium` in the other browser.

| It prints | Good |
|---|---|
| `no errors` | Always. It collects errors and warnings of both pages and every file that wasn't found |
| `ready after 2300 ms` | `seconds` in `game.json`: run it three times in WebKit at phone size, with nothing else running, take the middle one, in seconds, rounded up. Leave out runs in a browser without a graphics chip |
| `20 m before the line {"pictures":118,"frame":16.9,"longest":21,"errors":[]}` | How the hall runs from this spot with your game behind it, over 2 s: how many pictures came, the middle time of one in ms, and the longest. `errors` is empty |
| `nothing missing after the entry` | Always. Otherwise it says how many things were left out of how many pictures, because their shaders weren't ready. `guide/loading.md` |
| `in the game {...}` | Your `stats()` |
| `only 9 pictures came in 8 s...` | The drawing is far too slow here to say anything about `steer`. Look at `frame` first |
| `they did not walk on inside...` | There were pictures enough, but `steer(x, y)` moved nobody |
| `the street can't be seen...` | Something on your page covers it on the way home: `guide/camera.md`, "What covers the street" |
| `games/<id>/adapter.js:12: verse.hold comes...` | Your adapter asks for it before it is there: `guide/a-visit.md`, "What is there from the first line on" |
| `CAREFUL: Chrome found no graphics chip...` | Its times say nothing about your game. Don't turn the picture down for them |
| `out walk ...` | The player is back in the hall |
| `never ready` | The game never called `verse.join`. See `shots/enter-stuck.png` and the errors |

The pictures, `shots/enter-...png`: `door`, your tower's door; `hall`, just behind it; `hub`, 12 m along the neon street; `before20` to `before2.5`, the hall turning into your game (the horizon and the ground have to meet); `in0` to `in2`, the camera gliding to your own and your HUD coming in; `out0` and `out1`, back in the hall, nothing of your HUD left.

## `round.mjs`: the whole visit on foot

In on foot, 12 m further, back the same way, in again, home by the button, out by the door. For any game with `where()` and `steer()`. It does so four times: phone and laptop, WebKit and Chrome, about a minute each; `B=webkit` and `SIZE=iphone` pick one. Pictures in `shots/round-<id>-<browser>-<size>-1.png` and on; the output says what each shows, and counts the entries: with a `gate` the last one is the fifth.

- In the game it steers with your `steer()`. At each stop it fails if the HUD isn't whole within 3 s, or if your own stick or keys don't move the player.
- It finds a round stick at the lower left, one that comes under the thumb, W and the up arrow. Name others with `STICK='#pad'` or `KEY=i`, or leave the check out with `STICK=none` or `KEY=none`.
- Three times, turned round 2 m before the line on the first visit, home on foot and home by the button, it compares the street with the same picture without your game, and fails if more than half of what is above the player is something else. It also looks 6 m before the gate on the way in, and again just after you come home. If your player walks out backwards, it turns them round first.
- If your mouth has a `gate`, it goes home three times more: through the middle and along both edges. It is wrong if the other side's picture shows outside the arch, if something of yours covers the opening, if somebody gets stuck, or if camera or player jump. A jump there is your game's: `enter(me, mouth, at)` must keep the place it is given, `at.x` and `at.z`, also close to a pier. Look for a spawn point, a "nearest free spot" or a collision step that moves the player.
- A game in which one can't walk straight back (a gate that turns, a fight at the mouth) needs a test of its own.

Look at every picture:

- **At the line, both ways:** your ground and the hall's meet, and the player is whole.
- **Just in:** the player is there, whole, in the very first picture.
- **Let go right behind the line:** the HUD is there and the stick can be used.
- **Looking home from inside:** the hall stands in the arch of your gate and nowhere else.
- **Back in the hall:** nothing of your HUD is left, and the player walks on.

`bun tests/coinfield-home.mjs` is a test of the same way with the example's own stick and keys: with a thumb, or with `SIZE=laptop` by keys. Copy it to `tests/<id>-home.mjs` if your game needs more than `round.mjs` does, put in your id and change what stands under "the game's own".

## A test of your own

```js
// tests/<id>.mjs, run from this folder: bun tests/<id>.mjs. Not in games/<id>/: only the files you hand in may lie there
import { openLocal } from '../tools/browser.mjs'; import { start, past } from '../tools/place.mjs'; import { url, stop } from '../tools/serve.mjs';
const id = 'coinfield', { page, close } = await openLocal({ browser: 'webkit', size: 'laptop' });
try {
  page.on('pageerror', e => console.log('error:', e.message));
  await page.goto(`${url}?dpr=1&at=${start(id)}`);                                     // 24 m before the door, looking at it
  await page.waitForFunction(() => window.__tv?.hall?.room?.ready, null, { timeout: 60000 });   // the door opens
  await page.keyboard.down('w');                                                       // through the door, down the hall, over the line
  await page.waitForFunction(past, 5, { timeout: 120000 });                            // 5 m past the line: in the game
  await page.keyboard.up('w'); await page.waitForTimeout(2000);
  const game = page.frames().find(f => f !== page.mainFrame());                        // your game's own page
  await page.keyboard.down('ArrowUp'); await page.waitForTimeout(3000); await page.keyboard.up('ArrowUp');   // your own keys
  console.log(await game.evaluate(() => ({ stats: verse.game.stats(), errors: verse.errors })));
  await page.screenshot({ path: 'shots/mine.png' });
  await page.click('#leave'); await page.waitForFunction(() => __tv.game.mode === 'walk');
  await page.waitForFunction(() => !__tv.me.target);                                   // they walk back a little by themselves. To go in again, wait for that first
} finally { await close(); stop(); }
```
Always close the browser, also when a test fails. `verse.inside`, where your patch put the game's insides, is a good handle for tests too.

## What the practice street can't judge

- **Your own keys and touch stick.** `round.mjs` only pushes the stick, or the key for walking, for a moment. Play the rest by hand, or write a test of your own.
- **Pointer lock.** The hidden browsers refuse it, because their window has no focus. Try it by hand.
- **Sound.** Listen by hand: nothing of your game before the line, sound after it, nothing back in the hall.
- **Memory and speed on a phone.** The phone here is only a small window on your computer.
- **The whole city:** how your game runs beside it.

## By hand

`bun tools/dev.mjs` shows the practice street and builds again whenever something in `games/` changes. Walk with W A S D or a thumb. Try: turning round in the last stretch; going in and out three times; walking close along both piers of your gate; leaving in a menu; a reload in the middle; the page hidden and shown again; a phone held sideways.

| In the address | |
|---|---|
| `?at=x,z,yaw` | Where to start: `bun tools/place.mjs <id>` |
| `?dpr=1` | Fewer pixels, so a test measures your game and not the size of the screen |
| `?slow=40` | No game is ready before 40 seconds: a long way through your hall |

## `__tv`: the street, for tests

Only for tests: a game must never touch it.

| | |
|---|---|
| `__tv.on` | `true` once the street runs |
| `__tv.me.put(x, z, yaw)` | Puts the walker there at once |
| `__tv.me.target = { x, z, t, run }` | Lets them walk there, `t` seconds at most. `run: 1` to run |
| `__tv.me.x`, `.y`, `.z` | Where they are. A hall lies far outside the street, at x = 30000 and more |
| `__tv.hall.in`, `.room.ready` | Whether they are in a hall; whether the nearest one is built and its door opens |
| `__tv.game.mode` | `'walk'` in the street and the hall, `'play'` in a game |
| `__tv.game.list` | The register, as the page has it |
| `__tv.game.cur` | The loaded game, or `null`: `.g` its entry in the register, `.ready`, `.ms` how long it took, `.V` its `verse`, `.V.game` your adapter |
| `past(m)` of `tools/place.mjs` | How far they are past the line, for `page.waitForFunction(past, m)` |
| `window.__fr` | The last times between two pictures of the street, in ms |

## Time

- Frame times in a hidden browser are rough. Measure twice, with nothing else running.
- In your game: collect the times in `requestAnimationFrame` yourself. The street's `__fr` stands still while the player is in.
- What people notice is the longest picture, not the average. While loading, nothing should take longer than 33 ms.

## Memory

- **Take no pictures while you measure.** Screenshots alone make a page grow by 100 MB and more and look exactly like a leak.
- Go in and out four times and read the browser's memory after each round: on a Mac in Activity Monitor, the process of the test browser's page (WebKit: "Playwright Web Content"). It may grow in the first two rounds, not after.
- Write the highest number into `game.json` as `memory`. If you couldn't measure it, leave it out and say so. Don't guess.
