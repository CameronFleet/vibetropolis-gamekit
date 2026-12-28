# A small hall of one's own

Its own scenes and gate; everything else stays ours, in its colours. The first part goes into `game.json`, the second is `games/<id>/hall.js`. How it works: `HALL.md`.

```
"way": { "file": "hall.js", "word": "MEADOW" },
"hall": { "wood": [0.32, 0.2, 0.1], "cloth": [[0.7, 0.2, 0.15], [0.85, 0.8, 0.65], [0.2, 0.35, 0.5]],
  "floor": { "mosaic": 0, "drains": 0, "litter": 1 }, "sound": { "wind": 0.4, "cicada": 0.5 } }
```

```js
export default h => {
  const { R, kit, mul, both, box, cyl, put, bush, ball } = h, W = kit.wood;
  const kinds = [
    // washing on a line
    (s, c) => { const z = s * 5.8; both(e => cyl(4, W, .06, .06, 2.4, e * 2, 0, z)); box(4, W, 4, .04, .04, 0, 2.35, z); h.move('sway', { at: [0, 2.3, z], by: .15, every: 2.5 }, () => { for (let i = 0; i < 4; i++) box(6, i % 2 ? c : [.8, .78, .7], .7, 1, .04, -1.3 + i * .9, 1.8, z); }); h.person(.4, z + s, s > 0 ? Math.PI : 0); return [[0, z, 4.2, .4], [.4, z + s, .8, .8]]; },
    // a fruit tree and a goat
    (s, c) => { const z = s * 6.4; cyl(4, W, .2, .14, 2, 0, 0, z); h.move('bob', { at: [0, 2, z], by: .04, every: 3 }, () => { bush(0, 3, z, 1.5, 1.2); for (let i = 0; i < 9; i++) put(ball, 6, c, Math.sin(i * 2.4) * 1.3, 2.6 + R(), z + Math.cos(i * 2.4) * 1.3, .12); }); h.beast(1.6, z - s * .8, { long: .8, ears: 'long', walks: false, c: mul([.6, .55, .48], .6 + R() * .5) }); return [[0, z, .8, .8], [1.6, z - s * .8, 1.4, .6]]; },
    // a market stall
    (s, c) => [h.stall(0, s, c, [.85, .8, .65], (x, y, z) => { for (let i = 0; i < 8; i++) put(ball, 6, mul(c, 1.2), x - 1.4 + i * .4, y + .14, z, .15); })],
  ];
  for (let n = 0; n < 16; n++) h.scene('meadow' + n, () => kinds[n % 3](n % 2 ? 1 : -1, kit.cloth[n % 5]));
  h.gate(() => { both(s => { cyl(4, W, .5, .4, 8, 0, 0, s * 6); bush(0, 8.4, s * 6, 1.4); }); box(4, W, .6, .7, 13, 0, 7.4, 0); for (let i = 0; i < 24; i++) bush(-.3, 7.9, -6 + i * .52, .35, .3, i % 3 ? undefined : kit.cloth[0]); });
};
```

