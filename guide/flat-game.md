# A 2D game

Is your game a flat picture (canvas 2D, Phaser, Pixi, three.js with an orthographic camera)? Then it has no tower, no hall, no mouth and no `verse.lens`. It occupies a freestanding arcade cabinet with your title, maker credit, controls and live screen. Walk up to the deck and press E or tap Play to bring the camera square to the game. A standard cabinet is 82 cm wide and deep. All current bays allow a sculpted outline up to 1.38 m wide and 2.45 m tall. Design the whole silhouette and the [loading screen](cabinet-loading.md) together. See the [cabinet design prompt](cabinet-prompt.md) for artwork, dimensions and limits.

`"view": "3d"`: the player walks into your game's space with the street's camera. `"view": "2d"`: your game is a flat picture the camera stands square to.

## What you write

Three files in `games/<id>/`. The shortest `game.json` that works:

```json
{ "id": "moth-minute", "name": "Moth Minute", "maker": "Example", "view": "2d", "skill": "agility" }
```

`adapter.js`, the smallest one:

```js
window.verse.join({ enter() { start(); }, leave() { rest(); return { score }; }, stats: () => ({ score }) });
```

`patch.json`, with `{{base}}` before the addresses in your page: `guide/files-and-addresses.md`. Add `licence`, `controls` (`guide/controls.md`), `seconds` and, if your canvas isn't the only one, `canvas`. `games/moth-minute/` is a whole example.

## What your game must do

| | |
|---|---|
| **Before `enter`** | Draw, but let nobody play and make no sound. This picture is seen from the street: a scene that moves, no black page, no "loading". Call `join` once it can be drawn |
| **`enter(me)`** | The player is in: start. It can come many times |
| **`leave()`** | At any moment: stop, save, return the report. Go on drawing |
| **The way home** | The "Street" button is always there. Can one walk out of your game, over the left edge or through a door? Call `verse.leave()` there, and on Escape if you have no menu of your own on it |
| **The canvas** | Fill your page, whatever its size. Only the main canvas is on the screen in the street; what else lies on your page appears as the player comes in |
| **What you hand over** | Plain values only, in `leave()`, `stats()` and `verse.save`: no functions, no objects of your page. The street may one day be spoken to only by messages |
| **A phone** | The page is as wide as the phone, upright too, and only as high as the screen's shape gives. Let a finger steer from anywhere in it. No keys are needed |
| **Away** | Your page is closed when the player has gone 30 m away. What should stay goes through one door: `verse.save`. See `guide/sound-and-saves.md` and the example's `adapter.js` |

## Your arcade machine

A game with `"view": "2d"` gets a permanent arcade lot. Its machine replaces the “Not Yet Installed” display as soon as the game opens. A 3D game gets a tower instead. Compare the machine with the live game before choosing its screen shape and artwork. This example illustrates the fields.

```json
"front": { "machine": "shooter", "material": "metal", "light": "#ff6622", "frame": "bulbs", "word": "NOVA" }
```

All of `front` is optional. Without it you get one of five looks, always the same for your `id`, in your `colour`.

| Field | |
|---|---|
| `machine` | Choose `classic` for sticks and buttons, `shooter` for twin blasters, `tabletop` for a game table or `console` for a TV and controllers. Controls in the game still follow your adapter. |
| `colours` | Body, edging, accent: two or three of `"#rrggbb"` |
| `light` | The neon, `"#rrggbb"`, bright. Default: `colour` |
| `material` | Shell material: `tile`, `brick`, `timber`, `metal` |
| `top` | What carries the name: `marquee`, `awning`, `sign` |
| `frame` | Round the screen: `neon`, `bulbs`, `plain` |
| `screen` | The shape of your picture: `wide` 16:10 (default), `square`, `tall` 3:4. On an upright phone `square` and `tall` are larger |
| `word` | One word in neon above the coin door, up to 8 letters. Default `PLAY` |
| `boot` | [Pixel-art loading scene](cabinet-loading.md) with a custom setting and animated sprites. |
| `art` | Optional profile, controls, side and apron art, crown and sculpted fins. See [cabinet design](cabinet-prompt.md). |

## Try it

```
bun tools/game.mjs moth-minute example/moth-minute
bash build.sh
bun tools/flat.mjs moth-minute
```

The last one walks up to the front, in, and home again, and counts the pictures: none may be black, none may jump. Look at `shots/flat-*.png`. `SIZE=laptop` does it with keys. Then `bun tools/review.mjs <id> <folder of the game>` says what our review will say.

## Maker approval

Follow [the maker preview](preview.md). Record decisions, show the local cabinet, transition, game and keepsakes, and wait for approval. Then follow [API publishing](publishing.md).

## Where it stands

In the city your game gets a lot in the arcade, "Arcade 1" and on, at the head of Main Thread St. The city gives it, you can't choose, and it never changes. That is also why a game can't turn from `"2d"` into `"3d"` later: hand it in under another id. The practice street has no arcade: it puts the fronts side by side on a free plot.
