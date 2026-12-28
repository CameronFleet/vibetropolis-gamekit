# Every tool of a hall.js

`export default h => { ... }`: this page lists all that `h` has. How the hall is laid out, and what to do first: `HALL.md`. The big pieces `scene`, `small`, `passer`, `gate`, `stone`, `last`, `floor`, `bay`, `flock`, `fire`, `back`: `guide/hall-pieces.md`.

Metres, seconds and radians. `x` along the way, `y` up from the floor, `z` across. Colours `[r, g, b]`, linear, 0 to 1; up to 4 is kept, and above 1 a thing looks brighter than its light. What stands behind `=` is what you get without it.

## Material, `k`

| `k` | In your game's part of the hall | In the neon part |
|---|---|---|
| 4, 8 | plain, in your colour: 4 for wood and metal, 8 for stone | dark metal |
| 6 | the same: cloth, skin, fur | dark, a little lighter |
| 7 | plants: light shines through | dark green |
| 5 | light. **It glows and flickers only if red is over 1.4**, as in `[2.6, 1.7, 0.75]`; any other colour is only bright | a neon tube, in one of the city's colours |
| 9 | water with waves and the sky in it. Only for flat, level things; your colour isn't used | dark water with neon in it |
| 0, 1 | the walls of your houses (`turn.walls` in `guide/hall-style.md`), 1 a little lighter; your colour isn't used | the city's wall |
| 3 | roof tiles (`turn.roof`); your colour isn't used | the city's roof |

What stands still changes from neon to yours as one comes near. What moves (`h.move`, `h.passer`) has your colours from the door on.

## Shapes

`ry`, `rx`, `rz` turn about the upright axis, the way and the axis across it: `rx` about `x`, `rz` about `z`. `n`: how many sides.

| Call | What it takes |
|---|---|
| `box(k, c, sx, sy, sz, x, y, z, ry = 0, rx = 0, rz = 0)` | size, then its middle |
| `cyl(k, c, r0, r1, height, x, y, z, n = 10, ry = 0, rx = 0, rz = 0)` | radius at the foot and at the top; `y` is the foot. It turns about its middle |
| `turned(k, c, profile, x, y, z, s = 1, n = 12, ry = 0, rx = 0, rz = 0)` | `profile`: `[[radius, height], ...]` from below, turned round the upright axis |
| `beam(k, c, [x, y, z], [x, y, z], thick)` | a square beam from point to point |
| `put(geometry, k, c, x, y, z, s = 1, ry = 0, rx = 0, rz = 0)` | any `BufferGeometry` of `h.THREE`. Only its shape counts: no pictures, no colours of its own, every face flat. `s`: a number or three |
| `word(text, x, y, z, high, wide, c)` | letters towards whoever comes in; `y` is their foot. They are 1.4 times `high`, or smaller if the word would be wider than `wide`. Lit in `c` in the neon part, dark red and carved in yours: put something light behind them |

Ready geometries: `cube` (1 m), `ball` and `blob` (radius 1; `blob` has corners).

## Things

| Call | What one sees |
|---|---|
| `person(x, z, ry = 0, y = 0, s = 1)` | somebody standing, in one of the first five colours of `h.kit.cloth`. `ry` 0 looks along +z, `Math.PI` along -z, -1.57 at whoever comes in. `y`: height of the feet |
| `walker(x = 0, z = 0, { c, s = 1, pace = 0.95, arms = true, y = 0, skin, hair })` | somebody walking along +x on the spot. `pace`: seconds for two steps. `arms: false` if they carry something. Without `c`, `skin`, `hair` they differ each time |
| `beast(x, z, { long = 0.8, high = 0.55, c, ears = 'up', tail = 0.35, walks = true, pace = 0.5 })` | four legs, head towards +x. `ears: 'long'` for a goat or donkey |
| `stall(x, side, a, b, goods)` | a stall with striped cloth in `a` and `b` and somebody behind it, 6.6 m from the middle. `goods(x, y, z)` draws on the counter, 3.4 m long. Returns its solid box |
| `awning(x, y, z, wide, deep, side, a, b)` | striped cloth that slopes down towards the middle, its fringe moving. `side`: 1 or -1, where it stands |
| `column(x, z, height = 5, r = 0.36)` | with foot and head, in your `stone` |
| `jar(x, y, z, s = 1, c = h.clay)` | `s` 1 is 1 m high |
| `bush(x, y, z, r, hh = r, c)` | `y` is its middle, `hh` half its height. Without `c` in your `green` |
| `flame(x, y, z, s = 1)` | `y` is its foot; about 0.6 m high at `s` 1 |

## Movement

`h.move(how, { at = [0, 0, 0], by = 0.2, every = 2, ph }, f)`: what `f` draws moves for ever. `every`: seconds for one round, 0.32 at least. `ph`: where in the round it begins, 0 to 6.28, else by chance. One `move` inside another doesn't add up: the inner one alone counts.

| `how` | What it does | `by` |
|---|---|---|
| `sway` | cloth: what hangs below `at` goes to and fro, the lower the more | metres for each metre below `at` |
| `swing` | turns to and fro about `at`, like a leg that walks along the way | radians |
| `nod` | the end at +x dips and comes back, then rests | radians |
| `flap` | turns about a line along the way: a wing. The other wing takes `-by` | radians |
| `spin` | round and round, like a wheel that rolls along the way | turns in one round: take 1 |
| `bob` | up and down | metres |
| `drift` | to and fro along the way | metres, 19 at most |
| `rise` | goes up from its place, smaller and smaller, and begins again: smoke. Below 0 it falls, faster and faster: drops | metres, 19 at most |

All others: `by` at most 1.9. Nothing moves inside `h.fly`, `h.back`, or while a `bay` or `floor` comes up.

```js
h.move('spin', { at: [0, 2, 6], by: 1, every: 6 }, () => h.both(e => h.box(4, h.kit.wood, e > 0 ? 3 : 0.2, e > 0 ? 0.2 : 3, 0.1, 0, 2, 6)));
```

## Flying to a place, and sound (only inside `h.last`)

| Call | What it takes |
|---|---|
| `fly({ at, from = [0, 6, 0], t, dur = 0.95, turn = 0, size }, f)` | what `f` draws isn't there before second `t`, then comes from `at` plus `from` to where you drew it. `turn`: how much it tumbles, radians. Without `turn`, `size` is what it grows from, a number or three: `[1, 0.02, 1]` unrolls cloth |
| `hear(t, kind, side = 0)` | a sound at second `t`; `side` -1 left to 1 right |

`h.sound(kind, { tones, ring = 0, noise = 800, share = 0.4, length = 0.1, loud = 0.4 })` makes a `kind` of your own, anywhere in the file. `tones`: `[[Hz, share], ...]` that ring for `ring` seconds; `noise`: middle of the noise in Hz, `share` how much of it, `length` in seconds. Ready ones: `stone`, `column`, `wood`, `tile`, `cloth`, `jar`, `key`.

## Numbers and colours

| Member | |
|---|---|
| `R()` | the only chance there is, 0 to 1. **The hall is thrown away while one plays and built again for the way home, and must come out the same**: no `Math.random`, no clock |
| `pick(list)` | one of them, by `R()` |
| `both(f)` | `f(-1)`, then `f(1)` |
| `mul(c, 1.2)` | a colour made lighter or darker |
| `mix(a, b, t)` | between two numbers, not colours |
| `M(x, y, z, ry, rx, rz, s)` | a `Matrix4` of `h.THREE` |
| `kit` | your `hall` with all that you left out filled in: `kit.stone`, `kit.wood`, `kit.cloth[0]` ... Don't change it |
| `white`, `clay` | `stone` a quarter lighter; the brown of jars |
| `colour`, `name`, `way` | from your `game.json`, `colour` as `[r, g, b]` |
| `length` | 48, the last stretch in metres |
| `THREE` | our three.js |

`h.has` and `h.mouth` are ours: don't call them.
