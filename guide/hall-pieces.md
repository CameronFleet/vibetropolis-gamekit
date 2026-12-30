# The big pieces of a hall.js

What a hall is made of, each with a small example that goes inside `export default h => { ... }`. The tools in them: `guide/hall-tools.md`. A piece you don't call is ours, in your colours; call one, and none of ours of that kind is left.

| Call | How often `f` runs | Where `f` draws |
|---|---|---|
| `h.scene(id, f)` | once | round `x` = 0, within 10 m along the way. Returns its solid boxes `[[x, z, length, width], ...]` |
| `h.small(id, f)` | once | the same, 2 m; it stands halfway between two scenes |
| `h.passer(id, { speed = 1.3, lane = 2.6, twice = true }, f)` | twice, one for each direction | round `x` = 0, `z` = 0, walking towards +x. `twice: false`: drawn once, used both ways, half the memory |
| `h.gate(f)` | once | round `x` = 0. It is 22 m behind the line, so nobody walks through it. With a `gate` at your mouth it stands in one line with two more arches (`HALL.md`, "How the hall is laid out"): two posts without a beam keep that line clear |
| `h.stone(f)` | once a mark: `f(i, word, mark, side)` | the board at `z = side * 5.2` |
| `h.fire(f)` | once | the light on a marker, its foot at 0 |
| `h.flock(sits, flies)` | each once | round `x` = 0, `z` = 0, on the ground |
| `h.floor(f)` | `f(i)`, `i` 0 to 3, twice | `x` from 0 to 6: one piece of the way |
| `h.bay(f)` | `f(i, side)`, `i` 0 to 3, `side` -1 and 1, twice | `x` from 0 to 6, beside the way: `z` is `side` times something |
| `h.back(f)` | once | the wall behind you: `x` = 0 is its face, +x comes out of it |
| `h.last(f)` | once: `f(length, at)` | `x` from 0 to 48 |

## floor: another ground

The way in your game's part, in pieces of 6 m; the same four come again every 24 m. They come up out of the ground as the hall turns into your place. **Our own ground stays**, 1.2 cm above 0: draw higher, or take ours away beyond `half` metres from the middle with `"hall": { "floor": { "half": 3.6 } }`. Then nobody can walk farther out than `half` either, so what lies there may be deep.

```js
h.floor(i => {
  for (let q = 0; q < 12; q++) h.box(4, h.mul(h.kit.wood, 0.8 + 0.1 * ((i + q * 5) % 4)), 0.47, 0.08, 7.2, q * 0.5 + 0.25, 0, 0);
  h.box(9, [0, 0, 0], 6, 0.06, 11, 3, -0.45, 0);
});
```

Planks over water. With planks, set `tracks`, `worn`, `mosaic` and `drains` to 0: they are drawn on our ground.

## bay: no houses, a land of your own

With `h.bay` the houses of your part are gone, and you draw what stands there instead, out to the haze. Four pieces of 6 m to each side, again every 24 m: nothing in them should look one of a kind. Nothing here is solid. `h.move` works. Keep within 127 m of the middle, farther out things are pressed flat.

```js
h.bay((i, side) => {
  h.box(9, [0, 0, 0], 6, 0.06, 118, 3, -0.45, side * 64);
  h.put(h.ball, 8, h.mul(h.kit.stone, 0.6), 3, 0, side * 110, [7, 6 + 3 * (i % 2), 9]);
  if (i === 1) h.move('bob', { at: [3, 0, side * 14], by: 0.05, every: 3.4 }, () => h.box(4, h.kit.wood, 3, 0.6, 1.2, 3, -0.2, side * 14));
});
```

## flock: what flies up before you

A small group on the ground, one every 34 m, 1 to 2 m from the middle. `sits` is seen until somebody comes within 6 m. Then `flies` takes its place, rises over the side for 4.5 s and is gone. Draw `flies` as flying towards +x; `sits` is turned any way. They needn't be birds: leaves, butterflies, sparks.

```js
const birds = [[0, 0], [0.5, 0.3], [-0.4, 0.5], [0.2, -0.6]], grey = [0.4, 0.42, 0.46];
const bird = (x, y, z) => h.put(h.ball, 6, grey, x, y, z, [0.16, 0.09, 0.09]);
h.flock(
  () => { for (const [x, z] of birds) h.move('nod', { at: [x, 0.1, z], by: 0.5, every: 1 }, () => bird(x, 0.13, z)); },
  () => { for (const [x, z] of birds) { bird(x, 0.3, z); h.both(e => h.move('flap', { at: [x, 0.34, z], by: e * 0.9, every: 0.32 }, () => h.box(6, grey, 0.15, 0.02, 0.3, x, 0.35, z + e * 0.17))); } },
);
```

## stone and fire: how much is left

Two lights switch on when each marker appears. We put them at a height of 1.2 m, at `z = side * 6.9` and `z = -side * 5.2`: **a stone of your own needs something under both**. `h.fire` is one such light, drawn at 0.

```js
h.stone((i, word, mark, side) => {
  const z = side * 5.2;
  h.box(8, h.white, 0.3, 2.6, 1.4, 0, 1.3, z);
  h.word(word, -0.17, 2.1, z, 0.2, 1.1, [0.36, 1, 0.72]); h.word(mark, -0.17, 0.6, z, 0.8, 1, [1, 0.66, 0.22]);
  for (const f of [side * 6.9, -side * 5.2]) h.cyl(4, h.kit.bronze, 0.12, 0.35, 1.2, 0, 0, f);
});
h.fire(() => h.box(5, [1, .84, .4], .5, .18, .5, 0, .09, 0));
```

## Looking back towards town

`h.back` places fixed scenery at the end of the roof. Give it its own supports. Keep the middle clear for the view back to town. Leave at least 4.4 m either side of the centre open and stay within the hall's 9 m half-width.

```js
h.back(() => h.both(s => {
  h.box(4, h.kit.wood, .24, 3, .24, .15, 1.5, s * 7);
  h.box(5, h.colour, .4, .6, .4, .15, 3.3, s * 7);
}));
```

## The last 48 m

`at(x)` schedules each piece as the player approaches. Finish within 8.5 seconds. The host reserves a metre for a support at each of the following positions. Grow a path light gently from the ground at each position.

```js
h.last((length, at) => {
  for (let x = .4; x <= length + 1; x += 6) h.both(s => {
    const z = s * 6.5;
    h.fly({ at: [x, 0, z], from: [0, 0, 0], size: [1, .01, 1], t: at(x), dur: .6 }, () => {
      h.box(4, h.kit.wood, .4, 1, .4, x, .5, z);
      h.box(5, h.colour, .45, .12, .45, x, 1.06, z);
    });
  });
});
```

### Assemble a structure as the player approaches

For a building game or a world made of falling blocks, let players watch a structure take shape. Use this **instead of** the previous `h.last`. Here three courses drop into place beside the path. The lowest lands first. The two sides start a moment apart. Substitute your game's own shapes and scale.

```js
h.last((length, at) => {
  for (let x = .4; x <= length + 1; x += 6) h.both(side => {
    const z = side * 6.5;
    for (let layer = 0; layer < 3; layer++) {
      const y = .4 + layer * .8;
      const t = at(x) + layer * .35 + (side > 0 ? .15 : 0);
      h.fly({ at: [x, y, z], from: [0, 8, 0], t, dur: .65 }, () => {
        h.box(4, h.kit.cloth[layer], .96, .8, .96, x, y, z);
      });
    }
  });
});
```

Keep the landing zone outside the walking lane. Check the full animation from both directions. When the route needs to feel calm, try opening flowers or lights that come on one at a time instead.
