# `style`: every field, short and long

`hall` in `game.json` colours the things in your hall (`HALL.md`). `style` is the place they stand in: ground, houses, light and sound. Both forms are optional. Colours `[r, g, b]`, linear; colours of light may go over 1.

## The short form

A few numbers, the rest is worked out from them and from `colour`.

| Field | What one sees | Without it |
|---|---|---|
| `stone` | the walls of the houses **and the ground**; also `hall.stone`, `wood` and `stem`, if you leave them out | from `colour` |
| `top` | the tiles of the roofs | from `colour` |
| `lamp` | the glow at the edges while the city's walls turn into yours | from `colour` |
| `plants` | only the default of `hall.green` | from `ground` |
| `time` | 0 day, 1 dusk, 2 night, and all between: sun, sky, haze and brightness follow | 1 |
| `sound` | how loud, 0 to 1: the names of `sound` in `HALL.md` | a little town, wind and cicadas |
| `ground`, `round`, `tall` | nothing in a hall today: they colour open land along a road, and build walls there | |

## The long form

As soon as `ground` is an object, `style` is taken **exactly as it stands: nothing is filled in**. Without one of the fields marked "yes" the hall breaks or stays black. Use it if ground and houses should differ, if you want patterned walls, or a light no `time` gives.

| Field | Needed | What one sees |
|---|---|---|
| `ground.plainCol` | | the ground, three colours: `[joints, grass, stones]`. Grass isn't seen in a hall. Without it both come from `build.stone` |
| `ground.tint`, `ground.cool`, `ground.wet` | yes | nothing in a hall (open land: lit and shaded ground, how wet 0 to 1), but they have to be there: two colours and a number |
| `ground.slab`, `ground.plain`, `ground.sand`, `ground.grey` | | nothing in a hall |
| `plants.tint` | yes | the default of `hall.green` |
| `plants.amount` | | nothing: nobody reads it |
| `light.sun`, `light.sky` | yes | colour and strength of the sunlight, and of the light in the shade |
| `light.cool`, `light.warm` | yes | the haze far off: away from the sun, and towards it |
| `light.haze` | yes | how thick it is; 0.8 is usual |
| `light.time` | yes | which sky: 0 day, 1 dusk, 2 night |
| `light.exp` | yes | brightness of the whole picture: 1.16 by day, 1.34 by night |
| `build.stone` | yes | as `stone` in the short form |
| `build.top`, `build.lamp` | without `turn` | as `top` and `lamp` |
| `build.round`, `build.rough`, `build.tall` | | nothing in a hall |
| `turn` | | the houses' walls, below |
| `sound` | | as in the short form, but what you leave out is silent |
| `look` | yes | always `"hub"`: players keep their own clothes |

`turn` is `{ walls, roof, front }`:

- `walls`: one to three patterns, laid over each other as the city's wall gives way: the first grows in and is covered by the second, the third covers that above 1.8 m. One alone stays everywhere. Each is `{ size: [length, height, shift, joint], a, b, joint, rough }`. `size`: a block in metres; `shift`: how far every second row is moved, 0.5 is half a block; the last number is how wide the joint is, 0 for none. `a`, `b`: every block lies somewhere between these two colours; `joint`: the colour between blocks; `rough`: how uneven, 0 to 1, 0.3 without it.
- `roof`: two colours, every tile lies between them. Needed.
- `front`: the glow at the edges of the blocks that grow in. Without it, fire.

Brick that is covered by plaster above and stone below, on pale ground, in the late afternoon:

```json
"style": {
  "ground": { "tint": [1.2, 1.04, 0.8], "cool": [1.1, 1, 0.86], "wet": 0, "plainCol": [[0.5, 0.4, 0.28], [0.26, 0.36, 0.12], [0.7, 0.58, 0.4]] },
  "plants": { "tint": [1.2, 1.02, 0.72] },
  "light": { "sun": [1.6, 1.05, 0.6], "sky": [1.8, 1.35, 1.2], "cool": [0.86, 0.72, 0.62], "warm": [1.6, 0.95, 0.46], "haze": 0.8, "time": 0.3, "exp": 1.18 },
  "build": { "stone": [0.6, 0.48, 0.34] },
  "turn": { "walls": [
      { "size": [0.5, 0.16, 0.5, 0.018], "a": [0.36, 0.15, 0.08], "b": [0.46, 0.2, 0.1], "joint": [0.34, 0.27, 0.2], "rough": 0.16 },
      { "size": [1.2, 0.6, 0.5, 0.02], "a": [0.56, 0.45, 0.31], "b": [0.68, 0.56, 0.4], "joint": [0.34, 0.27, 0.18], "rough": 0.14 },
      { "size": [90, 90, 0, 0], "a": [0.72, 0.5, 0.3], "b": [0.72, 0.5, 0.3], "joint": [0.5, 0.34, 0.2], "rough": 0.12 }],
    "roof": [[0.46, 0.17, 0.09], [0.58, 0.26, 0.14]], "front": [1, 0.5, 0.14] },
  "sound": { "town": 0.4, "wind": 0.2, "cicada": 0.6 }, "look": "hub" }
```

`hall.light` and `hall.sound` win over `light` and `sound` here, field by field, in both forms.
