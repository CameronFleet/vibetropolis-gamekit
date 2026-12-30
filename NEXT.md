# What comes next

Nothing here can be used yet. It stands here so that you can plan for it, and so that old and new parts fit together. What works today is in `GAMES.md` and `guide/`. Loading: `guide/next-loading.md`. Neighbours, saves, body, isolation: `guide/next-state.md`.

**Next** = defined, not built. **Proposed** = not decided yet. Call such members as `verse.name?.()`, and never wait for one without a fallback.

## Members and fields to come

**`game.json`**

| Field | | |
|---|---|---|
| `screen` | Next | The place of a flat game instead: `{ at, turn, size }`. Also given to you |
| `kind` | Next | Fills in the defaults below. Today it only tells us that a game has become another one |
| `picture`, `body` | Next | Override one default each |
| `kit` | Next | Version of this contract: `1` |
| `memory` | Next | Megabytes held while played, page and graphics. Measured |
| `servers` | Proposed | Addresses of the game's own servers. Every other address is blocked |
| `source`, `still` | Next | Where the code is from; a picture for its screen |

### What `verse` has

| Member | | |
|---|---|---|
| `gate(game, piece)` | Next | "In two steps" |
| `home` | Next | The way home for a map |
| `ways` | Proposed | "Neighbours" |
| `moved(id)` | Next | A roaming mouth has moved |
| `body(ask)`, `sprites(ask)`, `portrait(pixels)` | Next | "Body" |

### What your game answers

| Member | | |
|---|---|---|
| `mouth(id)` | Next | Where a roaming mouth is now |

## Passport API

| Member | | |
|---|---|---|
| `look.avatar`, `look.height` | Next | Which character, and how tall |
| `shared` | Next | What the street itself saw: `minutes`, `visits`, `days`, `games` |

## Kinds of game (Next)

A kind is only a row of defaults. The host has three choices to make, and any mix is allowed:

- **`camera`**: `lens`, the walking camera becomes the game's camera while the place turns into the game (Works). `plane`, the camera glides until it stands square to a flat picture that then fills the screen (Works, `guide/flat-game.md`).
- **`picture`**: `canvas`, the host reads the game's canvas (Works). `frames`, the game's frame sends small pictures, which also works for an isolated game (Works in the cabinet).
- **`body`**: `figure`, the player's own 3D body. `rider`, that body seated in or on something. `sprite`, pictures made from it. `portrait`, face, name and two colours.

| `kind` | `camera` | `picture` | `body` | Shared stats that fit |
|---|---|---|---|---|
| `open-world` | lens | canvas | figure | `minutes` `level` `done` |
| `racer` | lens | canvas | rider | `minutes` `wins` |
| `arena` | lens | canvas | figure | `minutes` `level` `wins` |
| `side-scroller` | plane | frames | sprite, from the side | `minutes` `done` `score` |
| `top-down` | plane | frames | sprite, four sides, seen from 45° above | `minutes` `level` `done` |
| `screen` (puzzles, cards, anything else) | plane | frames | portrait | `minutes` `score` |

**Three.js with a perspective camera** can use `lens`. **Everything else** uses `plane`, so its `view` is `"2d"`: canvas 2D, Pixi, Phaser, and three.js with an orthographic camera, because a flat view has no place the walking camera could turn into. Such a game gives no camera and no `anchor`; it only has to show a good first picture before anyone plays. The plane is an object in the world of any size: an arcade screen, a shop window, a whole wall. For a side-scroller the plane is the view beside you: the camera swings to your side and moves away while its lens narrows, until the depth is gone. 3D games get a tower, 2D games a small front in an arcade.

### How each kind is left

| Kind | The mouth | Going home |
|---|---|---|
| `open-world` | A real gate, door or tunnel | Walk out |
| `racer` | A gate off the paddock or start straight | Drive or walk through it. Never off the racing line, so nobody leaves by accident |
| `arena` | The gate you came in by | Walk out between matches. During a match it is shut, and the button ends the match by the game's own rules |
| `side-scroller` | The left edge of the first level | Walk left out of it. In later levels a door or the level map leads there |
| `top-down` | A door or path at the edge of the first board | Walk through |
| `screen` | None. The cabinet or table is the mouth | Step back from it: a swipe, Escape or the button |
| Player can't walk (cards, flying, strategy, on rails) | A place the camera can go to: a runway, a harbour, a doorway behind the table | An entry in the game's own menu that calls `verse.leave?.()`. With a map, the pin is still on it |

### The way home, and more mouths

- **Next:** `verse.home`, `{ name, x, z }`: the way home in the game's coordinates. A game with a map must show it there, always, also on a part of the map the player hasn't discovered. Until it comes, `verse.mouth` is the same place.
- **Next:** mouths that roam, and more than one mouth.

### Generated worlds

A mouth's `kind` says who decides where it is:

| `kind` | For | The game |
|---|---|---|
| `fixed` (default) | Worlds made by hand | Nothing more to do |
| `reserved` | Generated worlds | Keeps one small hand-placed patch around the mouth, builds it first and generates outward from it. Every seed has the same patch |
| `roaming` | Endless or reshuffled worlds | Leaves `x`, `z`, `yaw` out and answers `mouth(id)`. After it moves: `verse.moved?.(id)`. It never moves while in view or while the player is in it |

- **The seed belongs in the game's save**, with the version of the generator and the mouth's place. Then the way home and its pin are where they were. A new seed (new run, death in a roguelike) rebuilds the patch unchanged.
- **The edge:** the generator blends its ground into the patch over some metres, so that height and width fit the mouth.
- **Loading:** first the patch and what can be seen from it, then `join`. `progress` runs up to that point, not to the end of the generating. Hosted games cannot start workers. Schedule the remaining generation in small steps during play. A held game can go without pictures, so finish the essential work before `join`.
- **Floating origin and chunks:** `anchor`, `mouth` and `where` answer in the coordinates the camera uses at that moment. Don't shift the origin while `verse.view` is set. The patch stays loaded, or is back before it comes into view.

Where this doesn't hold:
- **Roaming mouth in open, flat country:** everything is in view, so it never may move. It needs something that hides it (a hill, fog, a wall), or `reserved` instead.
- **Roaming breaks "the same ground".** A gate that turns up elsewhere isn't a place on a map you can learn. Use it only when `reserved` is impossible.
- **Rooms and runs:** deep in a dungeon there is no walk home. The mouth is in the first room or camp, and until the player is back there only the button leads home.
- **Shared worlds:** the seed is the server's, not the player's save's. All players need the same mouth.
- **Worlds that can be dug or built on:** the patch has to be protected, or the way home gets buried.
- **An updated generator** can give another world for the same seed. The patch survives, the land round it may not.
- **No flat ground** (space, small planets): the camera hand-over assumes that up is +y.

### Two manifests

Rally racer. **A design: nothing runs it yet.** You walk up to the car; while the camera glides from your shoulder to behind the car, you sit down in it.
```json
{ "id": "dust-rally", "name": "Dust Rally", "maker": "Example", "kit": 1, "view": "3d",
  "kind": "racer", "mouths": [{ "id": "street", "side": "west", "x": 12, "z": -40, "yaw": 1.57, "width": 8 }], "seconds": 8, "memory": 400, "licence": "MIT; art CC0" }
```
2D side-scroller. **A design: `body` and `still` aren't read yet.** `body` is overridden because this hero is a drawn fox, so the player appears as portrait and name.
```json
{ "id": "fox-run", "name": "Fox Run", "maker": "Example", "kit": 1, "view": "2d",
  "kind": "side-scroller", "body": "portrait", "still": "still.webp", "seconds": 2, "memory": 80, "licence": "MIT" }
```
