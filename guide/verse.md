# What `verse` has

All of it, apart from what only the street and `frame.js` say to each other (marked `[host]` in `api.d.ts`; leave those alone).

| Member | | |
|---|---|---|
| `couch` | Works | [Custom rounds](flat-game.md#custom-rounds) expose public seat inputs inside an isolated console. |
| `room` | Works | Nearby people and optional co-op state while playing on a connected street. See below |
| `join(game)` | Works | Once, when the first picture can be drawn and `anchor` can answer |
| `progress(done)` | Works | How far loading is, 0 to 1, never falling. `join` makes it 1. The hall grows with it. `guide/loading.md` |
| `steps` | Works | If you can't say how far: a number of your own that grows while you load. A game that shows no progress for a minute and a half is given up |
| `due(mask)`, `turn()`, `skipped` | Works | For work in slices, and what was left out of the last picture. `guide/loading.md` |
| `leave()` | Works | The game wants out |
| `save(data, about)`, `load()` | Works | Your save slot. `guide/sound-and-saves.md` |
| `reload()` | Works | Instead of `location.reload()` |
| `fail(why)` | Works | It can't go on |
| `mode` | Works | `held` or `free`, see `guide/clock.md` |
| `kit` | Works | Version of this contract that the street speaks: 1 |
| `me` | Works | The passport, there before your first script. Read it again in `enter`: the player may have changed since |
| `stats(report)` | Works | A report in the middle of play |
| `lens(camera, mine)`, `unlens()`, `view` | Works | Before and after your main picture; `view`: not null while the street looks in. `guide/camera.md` |
| `mouth` | Works | Your entry in `mouths` with the id `street`, there before your first script; null if you have none |
| `lean` | Works | `true` when the browser gave the page up the last time your game loaded or had just been entered, most likely for its memory; otherwise missing. Read it in your first script and start smaller: smaller textures, fewer things, a coarser picture |
| `chose()` | Works | The player changed the detail settings himself while your game runs `lean`: the next start is full again. Otherwise it does nothing |
| `jumped()` | Works | From `enter` on: you have put the player somewhere else (a fast journey, a respawn). Otherwise a leap over the line counts as walking out. Call it before the next picture |
| `hold(on)` | Works | From `enter` on: `true` keeps your HUD whole near the mouth, for example while a dialogue is open |
| `errors` | Works | What went wrong inside `requestAnimationFrame` |
| `inside` | Works | A free shelf: your patch puts the game's insides there, your adapter takes them |

## Rooms

Choose in `game.json` before submission. In 3D, `"players": "single"` (also the default when omitted) keeps the game private to the player after the shared tower hall. With `"players": {}` and a [shared-world listing](listing.md), nearby walkers can see one another on either side of the seam and inside the game. The street still owns the connection. Presence alone leaves gameplay, saves and collisions independent. Use a room only when all visitors share the same map and coordinate system. Test a return walk with two browser profiles on the hosted street.

The street handles the connection, names, emotes, blocks and the list at the edge. For 3D figures, answer `where()` in game coordinates, including height and yaw, and add this to your adapter before `join` (like Coin Field).

```js
import { avatar } from '../avatar.js';
if (verse.room) Object.assign(verse.room, { THREE, scene, avatar });
```

Use the same Three.js module as your game. The scene defaults to the scene containing the first figure you pass to `lens`. Leave the other players out of collision checks. In 2D the street shows portraits instead.

`verse.room.people` lists nearby players with temporary ids. Names are plain text. The list stays empty offline, on the practice street and for single-player games. When `players.share` is on, you can call `verse.room.share?.([1, 2], verse.room.version)`. Read `verse.room.state` and `version` again for the accepted change. Only the first update against each version wins. The state starts as an empty array and can hold up to 128 finite numbers between −1,000,000 and 1,000,000. It disappears when the last player leaves. Use this for co-operation only. Anyone in the room can propose an update.

### Turn-based play

Set `"players": { "turns": true, "room": 2 }` to enable an asynchronous board for signed-in players. Wait until `verse.room.turn` appears. It holds your `seat`, the `active` seat, the number of seats (`size`) and the `deadline` in milliseconds since 1970. Seats are numbered from zero in arrival order. The match starts as soon as every seat is taken. While the active seat is yours, send the next board with `verse.room.share(data, verse.room.version)`. Each accepted update advances one seat and gives that player seven days. The server enforces order, version and time. Your game determines the rules of play.

Each account can have one ongoing match per release. Players return automatically even after everyone disconnects. Call `verse.room.resign?.()` to end the match for everyone. A timeout, block between players or deleted account also clears the match. Guests can still play locally.
