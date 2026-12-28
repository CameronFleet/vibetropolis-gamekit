# Your tower

Walkable games get a tower in Vibetropolis. Players see it from afar, find its name, walk through its door and down a hall, and the hall turns into your game. You describe the tower in `game.json`; the kit builds it, the same here and in the real street. All lists, numbers and rules are in `tower/format.js`, the types in `api.d.ts` (`Tower`).

Look at it with `bun tools/game.mjs <id> <folder>`, `bash build.sh`, `bun tools/tower.mjs <id>`: pictures from down the street, from the pavement, at the door, along the avenue, from the middle distance and from afar, `shots/tower-<id>-...png`. For the last two it looks for a spot with no other tower in the way, and says `WRONG` if there is none. Is the name read at a glance from the street, and who made it at the door? Does the sign look built, a part of this tower and no other? Would you know it among the grey ones, also from afar? Is the door the first thing one sees from the pavement? `SIZE=laptop` or `iphone` picks one size.

## Describe it

```json
"tower": {
  "shape": "slab", "height": "middle", "size": [32, 13],
  "material": "tile", "trim": "metal", "colours": ["#1f6f78", "#e0a83a", "#f3e2b0"], "light": "#ffd24f",
  "windows": { "shape": "square", "bay": 2.2, "size": 0.5, "lit": 0.35, "colour": "#ffe2a0" },
  "crown": "ring",
  "sign": { "made": "painted", "letters": "block", "colour": "#fff1cf", "ground": "#14505a", "outline": "lamps", "at": "street" },
  "entrance": { "frame": "canopy" },
  "ornaments": [{ "kind": "coins", "wide": 5, "rows": 6, "size": 2.1 }, { "kind": "lanterns", "gap": 6 }, { "kind": "fins", "on": "foot", "gap": 4 }]
}
```

| | Choose from |
|---|---|
| `shape` | `stepped`, `slab`, `round`, `waisted`, `crowned`, `stacked`, `twin`, `bundle`, `rotunda`: upright round drums, each set back, a square one on top |
| `height` | `low` to 75 m, `middle` 95, `high` 115, `landmark` 150, crown included. It is a wish: on a plot that allows less the city builds yours in the plot's height (`built` in the list of games), so look at it in `low` too |
| `size` | Width and depth at the ground, 12 to 32 m; at least 14 for `high` and `landmark` |
| `tiers`, `taper`, `corners`, `ledge` | Storeys of `stepped`, `round`, `stacked` and `rotunda` (its square block counts), 2 to 5. How much `stepped`, `round` and `rotunda` narrow, 0 to 1.2. `"cut"` cuts the corners off. How far the ledges stick out, 0.2 to 1.6 m |
| `material`, `trim` | `stone`, `brick`, `concrete`, `metal`, `glass`, `tile`, `basalt`, `timber`, `cloth` |
| `colours` | Two or three: wall, trim, accent. `stripes`: 0 to 12 bands of the accent colour |
| `light` | One bright colour: name, edges, and what the wet street reflects |
| `windows` | `shape`: `square`, `tall`, `arched`, `bands`, `round`, `none`, `arcade`: tiers of deep arches between half columns, a lit line round each; best with `bay` 3.4, `size` 0.6. `bay`: metres from one to the next, 1.6 to 6. `size`: 0.2 to 0.9 of that. `lit`: 0 to 0.8 of them. `colour` |
| `crown` | `temple`, `bowl`, `lantern`, `fan`, `dome`, `ring`, `clock`, `spire`, `none` |
| `sign` | Your sign's design, below: `{ made, letters, colour, outline, at }` |
| `entrance` | `{ "frame": … }` round the door: `canopy`, `gable`, `arch`, `jaws`, `pages` |
| `ornaments` | Three to five, below |
| `own` | A piece of your own from simple shapes, below |

| `kind` | What it is | What it reads |
|---|---|---|
| `arcade` | arches round the foot of a storey | `on`, `high`, `rows`, `gap` |
| `columns` | columns with a beam | `on`, `high`, `r`, `gap` |
| `garden` | bushes on the ledges; `tree`: trees too | `tree`, `top`, `gap`, `size`, `out`, `colour` |
| `braziers` | fire bowls | `on`, `count` |
| `lattice` | crossed bars all over | `count` |
| `vents` | rings of glowing slits | `on`, `at` (heights, 0 to 1), `count` |
| `embers`, `shards`, `drops` | sparks round it, crystals on it, dew on it | `count`; `shards` also `colour` |
| `sails` | sails on masts | `count`, `size` |
| `pleats`, `gears` | folds of cloth, cogwheels | |
| `lanterns` | hanging in rows | `gap`, `out` |
| `vines` | climbing plants | `count` |
| `coins` | discs on the front | `wide`, `rows`, `size` |
| `bridges` | between the two halves of `twin` | `at` |
| `pipes` | up the front | `from` |
| `waves` | bent bands of light | `count` |
| `fins` | upright blades | `on`, `gap`, `colour` |
| `cornice` | a ledge round the wall at every so many storeys, but not across the door or a sign | `on`, `every`, `out` |

`on`: `all`, `foot` or `top`. A word or number that nobody reads stops the import, so a slip of the pen doesn't stay unseen.

**Make it yours.** Start from the one thing players remember of your game, and let shape, crown and light say it. One light colour is stronger than three. Don't copy a real building, a film or another game, and use no political signs and no names of real people or brands.

## Your sign

Part of designing a tower. It hangs twice: large across the front and on both sides, to be read from down the street, and small over the door. On every sign in the city stands the same: **your game's name, and right under it "by <maker>"**, its letters 43 % as high. The kit writes that from `name` (or `plate`) and `maker`, in capitals, breaks a long name into up to three rows, and you can't change it. Everything else is yours:

```json
"sign": { "made": "carved", "letters": "roman", "colour": "#3b1a08", "ground": "#e6d6b8", "light": "#ffb45a", "outline": "fires", "at": "street" }
```

| | |
|---|---|
| `made` | What it is made of. `carved`: cut into stone and laid out with metal. `glass`: thick glowing letters before a dark pane, a beam passes slowly through them. `board`: a race board of small lamps behind wet glass. `iron`: cut through a plate, embers behind it. `neon`: bent tubes. `painted`: paint on boards, with a shade |
| `letters` | `roman` (chisel, serifs), `round` (a bent tube), `block` (broad), `race` (broad, leaning), `forged` (hammered). All drawn for this kit; letters it lacks, Japanese for example, come from the device |
| `colour`, `ground` | The letters, and what they stand on. `glass`, `board`, `iron`, `neon` shine: a bright `colour`. `carved`, `painted` don't: one light, one dark |
| `light` | What shines round it. Without it, the tower's `light` |
| `outline` | `plain`, `ledge` (stone above and below), `fires` (a ledge, and a fire bowl at each end), `rail` (metal with a line of light), `line` (a tube all round), `bolts` (iron straps), `lamps` (lamps on arms above it), `hood` (a roof over it) |
| `at` | `street`: right above the door's frame, where a phone held upright shows it from the pavement; the best place for most. `crown`: at the top, for afar only. Or metres from the pavement to its foot, 8 to 130 |
| `wide`, `out`, `rows`, `turn` | If needed: share of the front, 0.4 to 1; metres before the wall, 0.3 to 9, for a gantry of `own` parts; rows of the title, 1 to 3; on a round wall: degrees to the right, -35 to 35 |

`made`, `letters`, `colour`, `outline` and `at` belong to every design. Without `sign` the kit makes one that goes with your tower's material and colours, and the import says so; it is never left out. Keep the strip above the door free of ornaments and `own` parts. `"sign": "side"` or `"top"`, `signX`, `signY`, `signOut`, `signDown` and `word` are from before: still accepted, no longer needed.

## A piece of your own

For what no list has: a car on the roof, a giant key, a lighthouse. Up to 3 pieces, 160 parts together.

```json
"own": [{ "on": "crown", "at": [0, 0, 0], "size": 1, "turn": 0, "parts": [
  { "shape": "cylinder", "at": [0, 0, 0], "size": [6, 9, 6], "colour": 0, "top": 0.7 },
  { "shape": "ball", "at": [0, 9, 0], "size": [4, 4, 4], "colour": "light" }] }]
```

`on`: `crown` counts from the middle of the roof, `front` from the ground at the threshold of the door. Metres; x to the right, y up, z out to the avenue. `at` of a part is the middle of its foot. `shape`: `box`, `cylinder`, `cone`, `ball`, `ring`; `size`: width, height, depth, 0.05 to 40 m; `turn` of a part: `[x, y, z]`, degrees round each axis; `colour`: 0, 1, 2 (your `colours`), `"light"` (it glows) or `"#rrggbb"`; `top`: how wide the upper end is, 0 to 1. For the whole piece: `turn`, one number, degrees round the upright, and `size`, 0.2 to 3. From afar only the largest parts are left.

## What is fixed

Metres; the middle of the plot is 0, 0; +z looks at the avenue; y = 0 is the pavement.

| | |
|---|---|
| Plot | 40 x 40. Nothing leaves it at any height. The city chooses which one; it is yours for good |
| Tower | x -16 to 16, z -18 to 14. The front is the side at z = 14. Ornaments and signs may stick out as far as the plot's edge |
| Door | Threshold at x = 0, z = 14: this is what `door` means everywhere, also in `tools/place.mjs`. Opening 3.6 wide, 5.2 high, floor 0.54 above the pavement, three steps |
| Kept free | x -5 to 5 before the door, up to 6 m |
| Hall | Starts 1 m behind the threshold, at z = 13, in a place of its own (`HALL.md`). It may be longer than your tower is deep |
| Signs | What stands on them and the proportion of its two parts. The small one hangs between 5.9 and 7.5 m over the door, 3.8 m wide |
| Weight | 14,000 triangles near (to 70 m), 3,000 middle (to 220 m), 350 far. One draw call, no lights of your own |

You don't have to count: the kit makes the three versions and takes away small things until each fits. The import prints what came out and stops with one sentence per fault:

```
coinfield: tower: 10288 triangles near, 2836 from the middle, 216 far (14000, 3000, 350 are allowed), 93 m high of 95, 18.2 m from the middle of its plot of 20
STOP: games/x/game.json
  tower.windows.lit is 0.95, but has to be a number from 0 to 0.8
  tower.sign lacks "letters", "at": a sign's design says what it is made of, its letters, their colour, its outline and where it sits
```

Without `tower` your game gets a plain grey one, which nobody can tell from the next.
