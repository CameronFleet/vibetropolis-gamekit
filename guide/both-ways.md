# The mouth, both ways

The **mouth** is one place in your game, in your game's own coordinates, that is the same ground as the end of the hall. The player comes in there and walks back out there, without a button. It stands in `game.json`:

```json
"mouths": [{ "id": "street", "side": "south", "x": 0, "z": 0, "yaw": 0, "width": 14, "gate": { "width": 11, "spring": 5, "height": 8, "depth": 2 } }]
```

- `id` is always `street`. `side` says which edge of your land it is on (`north` is -z); nothing depends on it yet.
- `yaw` looks **into the game**. 0 looks along +z, a quarter turn (1.571) along +x.
- `width`: the open ground across, in metres. Size it for the approach and camera. It must accommodate the full gate width.
- `free`: see "The camera" below. `gate`: `guide/gate-home.md`.

**Three things make it work:** this entry, `anchor()` at exactly that place and `yaw`, and `where()`, which says where the player stands. Without `where()` the game can still be walked into, but the only way out is the "Street" button.

## Choose it

List three places, score each, and show your human the best two.

- Level ground without steps. Free from 3 m behind the middle (the street's side) to 25 m ahead, over the whole width.
- A way out that belongs in this part of the game. If you build it, study how the game already leads players between spaces.
- A short walk from where the game starts, with nothing locked in between. The player's story begins here now, so if your game starts elsewhere, either move the start or let the first goal lead there.
- Not inside a quest, a fight or a cutscene, and no later chapter closes it.
- Something worth seeing ahead: it is the first picture anybody has of your game.

Check it in the game itself: walk from the start to the mouth and 3 m beyond it, stand in it and look both ways. An invisible wall at the edge of your world often stands just there.

## The line

- **It lies across the mouth's middle. Control changes hands 1 m behind it**, in both directions: coming in 1 m inside your game, going home 1 m outside. The player is running, so your ground has to go on for 3 m on the street's side.
- **Nothing of yours may stand in the opening**, also nothing that can't be seen: up to 3.3 m high and 1 m beside whoever walks there.
- One comes in at least 2 m inside each edge of the opening, so that nobody is cut in two. An opening of 11 m leaves 7 to walk. The opening is the gate's `width`; without a gate, the mouth's.
- **The way home stays reachable:** no quest, locked door, enemy or cutscene may close it for good.
- Call `verse.jumped?.()` when you put the player somewhere else, and `verse.hold?.(true)` while something of your HUD has to stay near the mouth (`guide/verse.md`).
- The "Street" button stays as the second way.

## The camera

Whoever turns round right by the line has the street's camera in your world, and the street knows nothing of your walls. It stays within `free` metres of the middle, for the first 12 m into your game, and goes up instead. If you say nothing, `free` is half the mouth's width less half a metre. Give a smaller number if something hangs or stands further in, up to 6 m high: awnings, signs, trees, the piers of a narrow gate. What is lower than 1.5 m doesn't count: a camera looks over it.

## On your game's map

If your game has a map, show the way home on it, always, in your own style of pin: `home({ x, z, name })` tells you where it is (`guide/gate-home.md`). Filters, fog and "undiscovered" don't hide it. A game without a map has the gate itself; make it easy to see from afar.
