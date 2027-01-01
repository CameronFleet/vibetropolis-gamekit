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
| `machine` | Choose `classic` for sticks and buttons, `shooter` for twin blasters, `tabletop` for a game table, `console` for a TV and controllers, or `couch` for a four-seat [Party Games](#couch-consoles) console. Controls in the game still follow your adapter. |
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

## Couch consoles

A couch is a four-seat arcade machine. On floor 4 of Vibe-O-Rama, the first person to sit selects the game. Players join by sitting on the same sofa. Anyone arriving during a round can watch and take an empty seat between rounds. The ground-floor cabinet leads to the club.

Keep the usual 2D build, seam, adapter, licence and review materials. Use `"multiplayer": {"mode":"match","maxPlayers":4}` in the listing. Here is a `game.json` example for a drawing deck.

```json
{
  "id": "midnight-snacks",
  "name": "Midnight Snacks",
  "maker": "Example",
  "view": "2d",
  "skill": "intelligence",
  "front": { "machine": "couch", "word": "SNACKS" },
  "players": { "room": 4 },
  "couch": {
    "mode": "draw",
    "minPlayers": 2,
    "cards": ["pretzel", "apple pie", "ice cream sandwich", "pickle"],
    "design": {
      "bezel": "marquee",
      "sofa": "wave",
      "shell": "#392059",
      "trim": "#ffdc74",
      "fabric": "#305ca2",
      "accent": "#8de4bc"
    }
  }
}
```

`couch.design` is optional. Each mode has a default look. The [Party Games design prompts](couch-prompt.md) show how the four house games pair a TV with a sofa. Mix any of these shapes and colours in your own game.

| Field | Choices |
| --- | --- |
| `bezel` | `sketchbook`, `inkblot`, `tuner`, `stadium`, `pencil`, `marquee`, `radio`, `scoreboard` |
| `sofa` | `paintbox`, `tentacles`, `spectrum`, `dugout`, `piped`, `tufted`, `wave`, `racing` |
| `shell`, `trim`, `fabric`, `accent` | Six-digit hex colours such as `#ffdc74` for the TV case, illuminated trim, upholstery and accents |

The host changes both models and the close-up TV when the group switches games. All designs have the same clearance and four seats.

| Mode | Minimum | Each entry in `cards` |
| --- | --- | --- |
| `draw` | 2 | A word or phrase of up to 40 characters for one artist |
| `bluff` | 3 | A phrase of up to 40 characters, hidden from one artist |
| `dial` | 2 | Two opposite labels such as `["Quiet","Loud"]`, up to 30 characters each |
| `estimate` | 2 | A question of up to 120 characters and a number such as `["Sides of a square?",4]`, within ±1 billion |
| `custom` | 2 | Omit `cards`. Your isolated game supplies its own rules and screen. |

Choose `minPlayers` from the minimum through 4. For the first four modes include 2–64 plain-text cards. The host runs the rounds, draws from the deck, scores and sends each player their own view. Published deck contents are public. Only the current draw, role and submissions are private until reveal. First to three points wins. Players who reach three together share the win. The host can start a fresh match with Play again. Only a match win triggers a seated cheer.

### Custom rounds

The host starts the reviewed 2D build inside the normal isolated player. Support standalone play for review and practice. Listen for the `couch` event during setup. The first state arrives after `enter()` completes. Each new `verse.couch` snapshot contains the current `seat` (0–3, or −1 for a spectator), the round’s original seats in `players`, the `round` number, `remaining` milliseconds at delivery and each seat’s latest public `inputs`. A round lasts up to three minutes of play.

If a player stands up or disconnects, the host freezes the clock and sends `paused: true`. Stop your local timers and animations while paused. The host ignores inputs and results until all players return to their seats. The next snapshot carries the remaining time and inputs. An empty couch resets the game. The host can finish it earlier. When your entire game ends, the client whose seat equals `verse.couch.host` can call `verse.couch.finish([winningSeat])` once with the winning seats. The host checks the seats and shows the victory animation. This does not grant currency or rewards.

```js
let state
window.addEventListener('couch', () => {
  state = window.verse.couch
  renderScores(state.players.map(i => state.inputs[i]?.[0] ?? 0))
})
function onTap() {
  if (!state || state.seat < 0) return
  const taps = state.inputs[state.seat]?.[0] ?? 0
  state.send([taps + 1])
}
```

`verse.couch.send(values)` replaces your own seat’s input with up to 64 safe integers. Send at most ten updates per second. Use snapshots that tolerate skipped intermediate inputs. Every observer sees them, so keep secrets and personal data out. The street runs no creator JavaScript on its server. Use `verse.load()`, `verse.save()` and `checkpoint()` for durable progress.
