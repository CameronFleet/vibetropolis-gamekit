# game.json

The display name can repeat. The game ID is unique and permanent. Use 2–40 lowercase letters, digits or internal dashes. Generate a short ID once with `bun tools/game-id.mjs "Coin Field"` or use the one suggested by My games. Put that same ID in the GameKit folder name, `game.json` and the draft. Creating the draft reserves the ID. Never regenerate it for an update. Existing IDs continue to work.

An outline for Coin Field, including the optional `colour` and `hall` fields. The complete example in `guide/example.md` also shows a marketplace listing.

```json
{ "id": "coinfield", "name": "Coin Field", "maker": "Example", "licence": "MIT", "canvas": "#view",
  "players": {},
  "skill": "adventure",
  "resumePosition": true,
  "kit": 1, "view": "3d", "kind": "open-world", "seconds": 1, "memory": 60, "colour": "#ffd24f",
  "mouths": [ ... ],      guide/both-ways.md, guide/gate-home.md
  "controls": [ ... ],    guide/controls.md
  "tower": { ... },       TOWER.md
  "hall": { ... } }       HALL.md
```

All fields. "Ours" means: the city gives it, leave it out.

**`game.json`**

| Field | | |
|---|---|---|
| `id`, `name`, `maker` | Works | `id`: small letters, digits, dashes; also the folder. `maker` **must be there**: who made the game, 1 to 60 signs. It stands on your tower's sign under the name, "Coin Field / by Example", and in the street's credits. Without it the import, `build.sh` and the review stop |
| `plate` | Works | The name as your sign writes it, if it is to look different there: the same letters, other spaces, capitals or punctuation (`"Coin-Field"` for Coin Field). Leave it out otherwise |
| `view` | Works | **Must be there.** `"3d"`: the player walks into your game's space with the street's camera. `"2d"`: your game is a flat picture the camera stands square to. Three.js with an orthographic side view is `"2d"` too |
| `skill` | Works | Required. Choose exactly one of `combat`, `intelligence`, `adventure` or `agility` to match the main activity. |
| `resumePosition` | Works | Optional for 3D games. Set to `true` to let players sign back in at their last spot. Implement `where()` and check `at` in `enter()`. See `guide/sound-and-saves.md`. |
| `keepsakes` | Works | Optional. Up to five cosmetic listings in the Hub marketplace. See below. |
| `reports` | Works | Passport claims and their limits. See `guide/passport.md` |
| `reads` | Works | Up to 64 other game ids whose claims your game may read |
| `players` | Works | 3D defaults to solo. Choose `{}` with a [shared-world listing](listing.md) for nearby 3D visitors. 2D defaults to 8 places. Use `"single"` to play alone or `{ "room": 4, "share": true }` for a small co-op room. Use `{ "turns": true, "room": 2 }` for signed-in turn matches. Room size is 2 to 100 in 3D, 2 to 8 in 2D or with turns. See `guide/verse.md` |
| `couch` | Works | [Couch consoles](flat-game.md#couch-consoles) support up to four players, public inputs, private party decks and custom furniture. |
| `front` | Works | Only with `"view": "2d"`: custom arcade cabinet, including `machine`, colours, trim and screen shape. `guide/flat-game.md` |
| `camera` | Works | `lens` or `plane`. It follows from `view`: leave it out |
| `licence` | Works | Licences of code and art. Shown in the credits |
| `renderer` | Works | Optional. Use `"webgpu"` if the game needs WebGPU. The host checks for an adapter before loading. Use `"webgl2"` for WebGL2, or omit for other games and games that select their own fallback. |
| `canvas` | Works | Selector of the main canvas. Default `canvas` |
| `mouths` | Works | Where one arrives and leaves: a list with one `{ id, side, x, z, yaw, width, free, gate }`, its `id` is `street`. `guide/both-ways.md`, `guide/gate-home.md` |
| `controls` | Works | The core controls, one to five: `[{ "does": "Move", "keys": ["W", "A", "S", "D"], "touch": "Left stick" }]` |
| `hud` | Works | `{ pieces, except, map }`, three selectors, for a street that doesn't find your HUD right by itself. `guide/hud.md` |
| `size` | Works | How large your people are beside the street's. `1.33`: your figure stands 1.33 times as tall as the player does in the street. Default 1. Over the last 16 m before the mouth the walker grows to it, and back on the way home |
| `seconds` | Works | How long loading usually takes, in whole seconds. Measured: `enter.mjs` prints it (`TESTING.md`). The hall is built for that long |
| `colour` | Works | `"#rrggbb"`, the game's one light colour: its mark on the map, and all of the hall that you don't colour yourself. Without it, one is picked for you. Best the same as `tower.light` |
| `air` | Works | `"#rrggbb"`, the colour of the air far off in your game, its background or fog. Only with a `gate`: seen from inside your game, the far end of the hall is haze in this colour. `guide/gate-home.md` |
| `tower` | Works | Your tower as data: `TOWER.md`. Without it you get a plain grey one |
| `hall` | Works | Colours, light, sound and ground of the hall behind your tower's door: `HALL.md`. What you leave out follows from `colour` |
| `way` | Works | `{ file, scenes, word, marks }`: your own things in that hall, and the words on its stones. `HALL.md` |
| `style` | Works | `{ stone, ground, top, lamp, plants, time }`: walls **and ground** (`stone`), plants (`ground`, `plants`), roofs and lamps of the hall, colours as `[r, g, b]`, 0 to 1, and `time` from 0 (day) to 2 (night). `guide/hall-style.md` |
| `state` | Works | `open` (default), or `building`: on the map, but nobody can go in |
| `test` | Works | `true`: never listed for players |
| `plot` | Works | Ours. Your place in the city: `{ key, avenue, no, at, yaw, height, limit }`, `at` its middle. The door's threshold is 14 m from there (`TOWER.md`, "What is fixed") |
| `from`, `to`, `wide`, `load`, `further`, `site`, `line` | Works | Ours. Leave them out. In the list of games, here and in the city, `from` is the threshold of your door and `to` lies 24 m further into the tower |
| `kit`, `kind`, `memory` and others | | `kit` is 1. `memory`: megabytes, only if measured (`TESTING.md`). Nothing depends on them yet. `NEXT.md` |
| `servers` | | Proposed, not agreed yet: addresses of the game's own servers. A person decides at the review; the practice street lets none through. `REVIEW.md`, `NEXT.md` |

A field nobody knows stops the import, `build.sh` and the review, with the word you may have meant. One that is only planned gets a "not yet".

`kind` for a game that fits today: `open-world`, `racer` or `arena`.

## Skill and keepsakes

Put these fields in the seam's `game.json` before submitting. The review checks the choice against the game. Combat covers fights and shooters, Intelligence covers puzzles and strategy, Adventure covers exploration and story, and Agility covers timing, sports and racing. A mixed game still has one skill.

```json
{
  "skill": "adventure",
  "keepsakes": [
    { "id": "cap", "name": "Field cap", "slot": "hat", "colour": "#ffd24f", "price": 25 }
  ]
}
```

The Hub lists approved cosmetics for VTBITs. Each listing has a unique, permanent `id` within this game (1–40 lowercase letters, digits or dashes, starting with a letter or digit), a plain-text `name` of 1–60 characters and a `colour` in `#rrggbb`. Choose a `slot` from `hat`, `back`, `hand`, `mark`, `top` or `feet` and propose a `price` of 25, 50, 75, 100, 150 or 200 VTBITs. For a limited edition, include a positive whole number as `limit` for total supply. Omit it for unlimited supply.

Keep the same id for the same item across versions. The city identifies items by `game-id:item-id` and handles purchases and gifts. A gift transfers the existing copy to another player without increasing the edition size. See `guide/passport.md` for skill levels.

Each listing can include `art`, a model made of 1–120 parts. The Hub uses the same design on the counter, in the shop and on the avatar. Without it the Hub supplies a standard shape. The [keepsake design prompt](keepsake-prompt.md) describes the shapes, materials, placement and dimensions for each slot. The [example](example.md) includes a cap. Use centimetres and degrees. Keep paths, outlines and lists of rings to 48 points or fewer. The Hub adjusts the detail for distance and fits the model to the wearer.
