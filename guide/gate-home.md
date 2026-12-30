# The gate home

Seen from inside your game, the way home is a gate, a door or a tunnel of your game with the hall behind it. Without one it is a bare opening up to the sky, and the import says so. Look at how the game frames a view and signals a route. Use an existing opening or design one that belongs here, seen from either side. The dimensions below define the clear passage. The surrounding structure, finish and lighting are yours. The sample numbers illustrate the geometry.

```json
"mouths": [{ "id": "street", "side": "south", "x": 0, "z": 0, "yaw": 0, "width": 14, "gate": { "width": 11, "spring": 5, "height": 8, "depth": 2 } }]
```

The street shows exactly in the shape these four numbers name, and nowhere else. All in your game's metres:

| | What it is | Has to be |
|---|---|---|
| `width` | Clear width between the piers | 10 to 16, and not more than the mouth's `width` |
| `spring` | The sides go straight up to here | 0 or more. `spring` = `height` is a flat lintel |
| `height` | Top of the opening, in its middle. Between `spring` and `height` it is a piece of a circle | At least 4 m. The rise above `spring` can be 0 to half the width |
| `depth` | How thick your gate is, along the way | At least 1 |

- **The middle of the gate is the mouth's `x`, `z`:** half the depth lies on each side of it, and `yaw` goes straight through.
- Heights count from the ground at that point, the `y` of `anchor()`.

## Who builds what

| You | The street |
|---|---|
| The gate in your world, both sides of it: two piers, the arch or lintel, and the wall right above it | Its own wall at the end of the hall with the same arch in it, an 8 m passage behind it and a second, lower arch at the back |
| Solid piers: nobody walks through them | The change of the picture inside the arch. You cut no hole and draw no street |

- **Your wall hides the edge.** The street's picture reaches 12 cm further than the clear width, and 17 cm higher. So the inner faces of your piers stand at exactly half the `width`, the underside of the arch follows the circle, and both are thicker than that. Leave no gap between arch and wall.
- **Beside and above the gate one sees your world**, so the gate can stand free in a field, or in a town wall.
- Nothing of the gate reaches into the opening: no door leaves, bars, curtains, steps or threshold. A lamp hangs above `height`.
- On a slope the street's picture reaches 3 m below the ground at the middle. Let your piers go as deep as the ground falls, or one sees under them. (Not looked at in a test yet.)
- If the street behind your arch has a sky you don't like, name the colour of your own far air in `game.json`: `"air": "#87b7e8"`, your background or fog. The far end of the hall then is haze in that colour.

## Open or shut

**Open, from your first picture on.** The player looks through it from the hall before they are in, so it is open before `enter`, at the latest when `home` is called. It may look like a gate that can close, but its leaves stay outside the opening, and nothing in the story shuts it.

## How much room

Metres along `yaw`, from the middle of the gate; below 0 is the street's side.

| From | To | |
|---|---|---|
| -3 | 0 | Level ground and nothing solid between the piers. The player walks home through here and leaves you at -1, at a run a little later. At 0 they are still yours |
| 0 | 1 | On the way in the player is still the street's |
| 1 | | `enter`: they are yours, still under the arch if it is deep |
| 0 | 12 | Nothing stands or hangs within `free` metres of the middle (`guide/both-ways.md`): the street's camera needs its lane |
| 0 | 25 | Open view |

Solid piers must let the player's body through up to half a metre from their faces. `round.mjs` walks home through the middle and 1 m from each edge; closer to the piers try it yourself with `bun tools/dev.mjs`.

## `home({ x, z, name })`

An answer of your adapter, optional.

- **What you get:** `x`, `z`, the place you gave in `anchor()`, in your coordinates; `name`, what a sign or your map may say there (now "Arcade Street").
- **When:** once each time your game is loaded: after `join` and the first `anchor()`, before anybody sees a picture of it and long before `enter`. Not again at the next visit. Only if you have `where()`, because without it nobody can walk home.
- **What to do:** show or open the gate, put the pin on your map, light the gate calmly. Do it at once: the next picture is seen.
- **`home(null)`:** there is no way home any more, because the game is being put away. `close()` follows. Take the pin off; don't start anything.

If your gate always stands open, you need `home` only for the map; without one, leave it out.

## A flat or curved opening in three.js

A wall with the opening cut out, exactly as `game.json` says. `verse.mouth` is your entry there.

```js
const { x, z, yaw, gate: { width, spring, height, depth } } = verse.mouth, w = width / 2, h = height - spring, side = w + 2, top = height + 1.5;
const s = new THREE.Shape(); s.moveTo(-side, -1); s.lineTo(-w, -1); s.lineTo(-w, spring);   // 1 m into the ground
if (h > 0) { const r = (w * w + h * h) / (2 * h), y = height - r, a = Math.atan2(spring - y, w); s.absarc(0, y, r, Math.PI - a, a, true); } else s.lineTo(w, height);
s.lineTo(w, -1); s.lineTo(side, -1); s.lineTo(side, top); s.lineTo(-side, top);
const gate = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, -depth / 2), new THREE.MeshLambertMaterial({ color: 0x888888 }));
gate.position.set(x, groundAt(x, z), z); gate.rotation.y = yaw; scene.add(gate);   // groundAt: your own
```

The plain material above shows the cutout. Match the surrounding world at player scale and keep the opening clear.

## Check it

`shots/round-<id>-...` shows the way home. The hall stands in the arch and nowhere beside it; no bright line between the arch and the picture in it; the player is whole in front of it. Walk in and out close along both piers.
