# A garden path

Begin with a flower seen in the game. Use its petal shape in the border, repeat it on a trellis, and plant it beside the gate. Keep the same path width and flower colours on the game side. For another setting, choose its own shapes and materials.

Set the following fields in `game.json`.

```json
{
  "way": { "file": "hall.js", "word": "MEADOW" },
  "hall": { "leaves": 1, "floor": { "mosaic": 0, "drains": 0, "litter": 0 },
    "sound": { "wind": 0.4, "cicada": 0.5 } }
}
```

Save this drawing as `games/<id>/hall.js`. The trellis stays to the sides so a player looking back can see the route to town.

```js
export default h => {
  const { box, both, beam } = h;
  const leaf = [.09, .32, .08], wood = [.38, .23, .1], gold = [1, .53, .02];
  const petals = [[.96, .08, .03], [.98, .95, .8], [.18, .32, .95]];

  function flower(x, z, height, colour) {
    box(7, leaf, .05, height, .05, x, height / 2, z);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      box(7, colour, .19, .32, .09, x + .21 * Math.sin(a), height + .21 * Math.cos(a), z, 0, 0, -a);
    }
    box(6, gold, .22, .22, .12, x, height, z);
  }

  h.bay((i, side) => {
    const z = side * 8;
    for (const x of [.3, 5.7]) box(4, wood, .13, 3.8, .13, x, 1.9, z);
    for (const y of [1, 2.3, 3.6]) box(4, wood, 5.8, .1, .1, 3, y, z);
    for (let j = 0; j < 5; j++) {
      const top = 1.1 + ((j + i) % 3) * 1.25;
      beam(7, leaf, [j + .5, 0, z], [j + 1, top, z], .09);
      flower(j + 1, z - side * .16, top, petals[(i + j) % 3]);
    }
  });

  h.floor(i => {
    for (let j = 0; j < 3; j++)
      box(4, [.71, .52, .27], 1.94, .04, 4.4 + .12 * ((i + j) % 3), 1 + j * 2, .02, 0);
  });

  for (let i = 0; i < 12; i++) {
    h.scene('border' + i, () => {
      const z = i % 2 ? 5.6 : -5.6;
      for (let j = -2; j <= 2; j++)
        flower(j * .7, z + .24 * Math.sin(j + i), 1 + .6 * h.R(), petals[(i + j + 3) % 3]);
      return [[0, z, 3.6, .8]];
    });
  }

  h.gate(() => both(side => {
    box(4, wood, .25, 4, .25, 0, 2, side * 7);
    for (let j = 0; j < 3; j++) flower(-.2, side * (6.7 + .32 * j), 3 + .5 * j, petals[j]);
  }));
};
```

Run `bash build.sh` and `bun tools/enter.mjs <id>`. Inspect the long view as well as the last few metres. Check each side for gaps, repeat patterns and objects left over from the default hall.
