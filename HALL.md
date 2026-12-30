# The hall in your tower

**What would you walk through to reach the first playable space?** Start at the game's entrance at player height. Look back towards the city and imagine what belongs just outside. The hall grows while the game loads, so design a transition that works at any length.

Keep the hub's neon at the tower door. As you walk, what changes first? What tells you that you've reached the game's world? Let the game's architecture, mood and scale guide the transition. Check the walk in reverse too. See `guide/seam-prompt.md`.

The default is a busy street with arches, stalls and passers-by. Recolouring keeps those shapes. If they fit, tune light, surfaces and sound in `game.json`. If they suggest the wrong place, use `way.file` and `hall.js` to replace the parts that give that impression. Put `hall.js` beside `game.json` in the seam folder. The reviewer loads your drawing in a separate isolated worker and checks its geometry before approving the crossing. Keep the manifest, adapter and hall within 256 KiB combined.

For a different silhouette, start with `h.bay` (the buildings along the sides) and `h.floor` (the surface underfoot). Check what still appears between them. Stalls, small groups and walkers come from separate `h.scene`, `h.small` and `h.passer` pieces. Use `h.last` for a detail that belongs only on the final approach.

| Page | What it has |
|---|---|
| `guide/hall-tools.md` | every tool of a `hall.js`: arguments, units, defaults |
| `guide/hall-pieces.md` | the big pieces, each with an example to copy |
| `guide/hall-style.md` | every field of `style`, short and long form |
| `guide/hall-example.md` | a small hall: 16 scenes and a gate |

## Colours, light and sound

Every field of `hall` is optional. Colours are `[r, g, b]`, linear, 0 to 1: for `#rrggbb` take each part as (value / 255) to the power of 2.2.

```json
"hall": { "stone": [0.66, 0.6, 0.5], "wood": [0.3, 0.19, 0.11], "cloth": [[0.7, 0.64, 0.52], [0.1, 0.32, 0.36], [0.58, 0.24, 0.12]], "light": { "haze": 0.5 }, "sound": { "surf": 1, "gulls": 1 } }
```

| Field | What it takes | Without it |
|---|---|---|
| `stone`, `wood`, `bronze` | columns, arches and stones; beams and doors; metal | from `colour` |
| `cloth`, `shutter` | lists of colours: up to five for awnings and clothes, two for shutters | from `colour` |
| `flame`, `room` | fire; the light inside the rooms | warm, with some of `colour` |
| `green`, `stem`, `leaves` | plants; `leaves`: how much grows, 0 to 1 | .7 |
| `sky` | `"open"`: a stone gate closes behind the walker. Any other word: none | `"open"` |
| `arch`, `roofs` | 1: round arches, less: pointed ones. `false`: no tiles on the houses | 1, `true` |
| `floor` | `shade`, `tracks`, `worn`, `litter`, `mosaic`, `drains`, each 0 to 1; `litterColours`, `mosaicColours`: two colours each; `half`: our ground ends so many metres from the middle, and nobody walks farther out (you draw water there) | .7 to .8 each |
| `light` | `cool`, `warm`: the haze far off, away from the sun and towards it; `sun`, `sky`: colour and strength of sunlight and of the light in the shade; `haze`: 0.8 is usual; `exp`: brightness, 1.2 is usual; `time`: 0 day, 1 dusk, 2 night | dusk |
| `sound` | how loud, 0 to 1: `water`, `town`, `embers`, `hum`, `cicada`, `wind`, `surf`, `gulls` | quiet |

**`style`** in `game.json` is the place your hall stands in: `stone` (the walls of the houses **and the ground**), `top` (roofs), `lamp`, `plants`, and `time`, from which all light follows. The same kind of colours, all optional: `"style": { "stone": [0.33, 0.24, 0.25], "top": [0.45, 0.36, 0.3], "time": 0.6 }`. A ground of another colour than the houses, or patterned walls: the long form in `guide/hall-style.md`. `hall.light` and `hall.sound` win over it. For another time of day set `style.time`: sun, sky and shade follow from it, from `light.time` alone they don't. Take the hour your game begins in: at the end both skies stand side by side.

**Words:** `"way": { "word": "MEADOW", "marks": ["5", "4", "3", "2", "1"] }`. `word`: at most 12 letters are used, without it your game's name. `marks`: at most 9, farthest first, without them 5 to 1. Letters A to Z and digits; accents are dropped.

## How the hall is laid out

`x` runs along the way (towards your game), `y` is up with 0 on the floor, `z` across, in metres. The middle 3.6 m to each side stay free; walls stand at 9 m. **You draw each thing once, round x = 0. We place it.** The way is as long as your loading takes, so never promise a distance. The stones come up when that much of your game is really there (`verse.progress`).

In the last stretch, 48 m, keep 6 m to each side free, and keep supports at 6.5 m or farther out: the camera needs the room. If your mouth has a `gate` (`guide/gate-home.md`), the last 12 m before the line are ours: a wall with the same arch, in your `stone`, and a passage behind it. So whoever walks up already sees two arches in one line, ours and your game's, and the `h.gate` of the hall behind them. Put no arch or sign across the way there yourself: flags or lamps at the sides leave one clear goal.

## The parts of a hall.js

`"way": { "file": "hall.js" }`. One file, `export default h => { ... }`, no imports: it runs in a worker without a page. Each part you call replaces the plain one of the same kind **altogether**. With one scene of your own there are no plain scenes, and yours comes round again and again. Bring enough of a kind, or leave that kind to us.

| Call | What it is | Bring |
|---|---|---|
| `h.scene(id, f)` | a scene at the side, one every 24 m. `f` returns its solid boxes `[[x, z, length along the way, width across], ...]` | 15 or more |
| `h.small(id, f)` | one or two people between the scenes; returns boxes too | 15 or more |
| `h.passer(id, { speed, lane }, f)` | somebody who walks past, both ways. Drawn walking towards +x. All go along at about 1.2 m/s; `speed` only sets how much they fall behind and catch up. `lane`: metres from the middle, 2.2 to 3.2 | 16 |
| `h.gate(f)` | your gate at the far end, seen from afar, opening 5 m to each side. Not the gate home: this one stands in the hall only | 1 |
| `h.stone(f)` | the counting stone: `f(i, word, mark, side)` | 1 |
| `h.last(f)` | the last 48 m, which build themselves: `f(length, at)`, `at(x)` = the second at which x is due. Only `h.fly` and `h.hear` in here | 1 |
| `h.floor(f)`, `h.bay(f)` | another ground; a land of your own in place of the houses | 1 |
| `h.flock(sits, flies)` | a small group on the ground that flies up before the walker | 1 |
| `h.fire(f)`, `h.back(f)` | the flame at the stones; what hangs on the wall behind you | 1 |

`way.scenes`: a list of ids, if only some of your own scenes should be used. Leave it out otherwise.

## The tools inside them

The ones you need most; all of them, with every argument: `guide/hall-tools.md`.

- **Shapes:** `h.box(k, colour, sx, sy, sz, x, y, z)`, `h.cyl(k, colour, r0, r1, height, x, y, z)`, `h.put(geometry, k, colour, x, y, z, scale)`, `h.turned`, `h.beam`, `h.word`. `k` is the material: 4 wood and metal, 5 light (glows only if red is over 1.4), 6 cloth, skin and fur, 7 plants, 8 stone, 9 water.
- **Ready-made:** `h.person(x, z, ry)`, `h.walker`, `h.beast`, `h.stall`, `h.awning`, `h.column`, `h.jar`, `h.bush`, `h.flame`.
- **Movement:** `h.move('sway', { at: [x, y, z], by, every }, f)`, also `swing`, `bob`, `spin`, `rise`, `nod`, `drift`, `flap`.
- **Chance:** `h.R()`, 0 to 1. Never `Math.random`: the hall is built again for the way home and must come out the same.

## Limits

- **Size:** 30,000 KB for the whole hall. Nothing stops you there, so read the number (below). A triangle takes about 80 bytes. A plain hall takes 17,000 to 20,000 KB, about 220,000 to 260,000 triangles, the longer the more. The richest so far takes 21,000 to 25,000, and 156,000 of its triangles are its own things. Few sides on small things save most: `cyl` has 10 without a word, 6 often do.
- **Time:** the hall is built beside the page, so nothing jerks, but the tower's door stays shut until it is done. On a desktop computer plain and rich ones alike take about half a second; a phone takes longer. There is no time limit: a loop without an end keeps the door shut for good.
- **Mistakes:** if `hall.js` can't be read, the hall is plain. If it throws, all pieces finished before stand, and kinds you hadn't begun are ours. The kind it broke in stays as far as it came: a gate that throws means no gate, a second scene that throws means one scene, again and again. Without `export default` you get a plain hall and no message.

## Look at it

After every change `bash build.sh`; `bun tools/dev.mjs` does it by itself. Then:

- **`bun tools/enter.mjs <id>`** walks through it. `shots/enter-door.png` and `enter-hall.png` show its beginning, `enter-before20.png` the last stretch. An error in your file stands in its output: `hall: <id>/hall.js: ...`. What then stands: "Limits", above.
- **Walk through it yourself:** `bun tools/dev.mjs`, and add `?slow=40` to the address it prints. Then your game takes 40 s to load, and you see the hall at length: a hall with too little in it shows now. `W` or the up side of the left thumb walks, the arrow keys look round.
- In the page's console, `__tv.hall.room.kb` says how many KB your hall takes, `.tris` how many triangles, `.ms` how long it was built.

Hide the title. Can you tell where you're heading before the game appears? Look back for the neon city. Check for obvious repeats and blocked paths. A quiet place can stay quiet.

| You see | Do this |
|---|---|
| The same thing twice in a short time | too few of one kind: bring more, or leave that kind out |
| Somebody gets stuck, or the way is narrow | something reaches into the middle 3.6 m, or a box you return is larger than what stands there |
| A floating jar, a roof without posts | no test finds these. Look at every scene once from near |

Use only names, signs and pictures of your own.
