# Passport API

`verse.me`, and the argument of `enter`. It is there before your first script, but always read it in `enter`: the player may have changed since. It is a copy.

| Member | | |
|---|---|---|
| `v` | Works | Version, `1` |
| `id` | Works | When signed in, a stable identifier specific to this game |
| `name` | Works | At most 16 letters, can be `''`. Show it as text, never as HTML |
| `look` | Works | `cloth`, `trim`, `hair`, `skin`, as 0xRRGGBB |
| `body` | Works | Only in `changed(me)`: a number that goes up with every change of the figure |
| `stats` | Works | Reports available to your game, keyed by game id |
| `skills` | Works | Shared levels keyed by `combat`, `intelligence`, `adventure` and `agility`, when available |

## Skill levels and VTBITs

The city credits one XP per eligible minute in your game's approved `skill` and one VTBIT per two eligible minutes across games. Earnings stop at 150 VTBITs per account per week or a balance of 600. XP keeps growing. Level n starts at 10 × n² total XP, with no final level.

Use `verse.me?.skills?.agility` for a greeting or a cosmetic detail. Players can enter even if levels are unavailable. Only the host shows the exit reward summary. A game's reports, saves, score, timers and actions can never issue XP, VTBITs or keepsakes. Buying an item in the Hub requires no playtime in the game that made it.

## Stats

A report is a flat list of plain values, returned by `leave()` and `stats()`, or sent in between with `verse.stats?.(report)`. It replaces your last one, so always send all of it. An empty one is ignored. These words mean the same in every game; use the ones that fit:

| `minutes` | `level` | `done` | `score` | `wins` | `stamps` |
|---|---|---|---|---|---|
| really played, in all | whole number from 1 | 0..1 of the main game | best, higher is better | matches, races, fights | list of achievements in plain words |

Any other key is your own (`gold`, `bestLap`). At most 24 keys, text up to 60 letters, 64 stamps of 40. What doesn't fit is left out. `items` is reserved.

## Who may do what

| | Read | Write |
|---|---|---|
| Name, look, body | every game | only the player, in the street |
| A game's stats | that game and games declaring a read | only the world, from that game's report |
| Skill levels | every game | only the city |
| `shared` | every game | only the street |
| A game's save | only that game | only that game |

These are rules, not walls: today a frame could break them, so only reviewed games run. Stats are claims, since anyone can fake code in their own browser. Use another game's stats for looks and words, not for power. A small bonus is fine.

The standalone build and practice street keep reports in this browser. On the account service guests carry their look only. Signed-in players carry a passport between devices. The server accepts one report per game every 30 seconds, up to 4 KB, and ignores undeclared fields. It keeps non-negative numbers within `max`, checks increases after the first value against optional `perHour`, and allows only listed stamps. A game receives its own report plus the games in `reads`. For example, in `game.json` put

```json
{
  "reports": {
    "level": { "max": 60, "perHour": 6 },
    "stamps": ["First quest"]
  },
  "reads": ["coinfield"]
}
```

A save and a report are separate. Changing a save has no effect on a passport until the game reports again.

## Body

The player's figure stays the same in every game. Scale all of it to your world, never one limb. What it wears can come from your own models, as a layer over the body. Speed, collision and strength are yours and never depend on the look.

### Three.js games

Hosted games run in an isolated frame. Read the visitor from `window.verse.body()` after the bridge is ready. The local practice street may only expose `parent.verseBody()`. Always check for `window.verse.body` first, as even reading a property of the parent can throw in the published game. The zero-argument call returns the body immediately.

Import `avatar` from `../avatar.js` in your adapter. GameKit builds it from AvatarKit and resolves `three` through your game's import map. It uses the game's lights, fog and tone mapping. The player keeps their smooth normals, clothing, surface details and gait.

```js
import { avatar } from '../avatar.js';
let player;
function changed() {
  player?.dispose();
  player = avatar(window.verse.body?.() ?? parent.verseBody());
  hero.add(player.g);
}
changed();
```

Pass `changed` to `verse.join`. Keep position and facing on your own `hero` group. The figure faces +z and uses metres, so no 1.33 correction is needed. Call `player.update(dt, speed)` once per frame with seconds and metres per second, including zero speed when idle. For a jump set `player.jump = { air, rise, bend }` before updating. Use 0–1 for air and landing bend, +1 to −1 for rise. Set it back to null on landing. Pose individual bones in `player.bones` after updating for actions such as holding the controls of a glider. Dispose the figure before replacing it.

### Rigid pieces

`window.verse.body()` includes the fitted `skin` used above and the rigid pieces `{ head, torso, arms: [2], legs: [2], sizes }` for custom renderers and equipment fitting.
- A piece is `{ p, c }`: triangles as plain lists of positions and linear colours, nine numbers each.
- An arm is `{ up, lo, at, elbow }`, a leg `{ up, lo, at, knee }`: two pieces, where shoulder or hip is, and where elbow or knee is from there. `up` is counted from `at`, `lo` from elbow or knee, head and torso from the ground.
- The figure looks along +z, and `[0]` is the side with x below 0. If your hero looks along -z, turn the whole figure by half a turn; don't mirror it.
- **It is 1.33 times the size the player has in the street.** One unit = one metre in your game: scale the whole figure by `1 / 1.33`.
- There is no joint for the neck. Take the lowest corner of `head` as the point to turn it round.
- Triangles come without normals and without shared corners. `computeVertexNormals()` gives a flat, faceted look. For a smooth one, merge equal corners first (`BufferGeometryUtils.mergeVertices`, positions only).
- Characters differ in height and proportions, so use `at`, `elbow` and `knee`, never fixed numbers. Children are among them.

Clothes and weapons of your own game on this body, whatever its shape: `WEAR.md` and `wear.js`. They work from `sizes`, which the world measures on each character. Ask with `parent.verseBody({ wears: ['head', 'rightHand', 'leftHand'] })`, naming only the places where your game puts something on now: the character's own hat, or what it holds there, is then left off.

**The player changes in the street:** they may pick another character while your game is loaded and out of sight. Then the host calls `changed(me)`, and `me.body` is a number that goes up with every change. Make the new figure there, quickly: today nobody waits for it, so they may be in before it is done. If your game has no `changed`, make the figure anew in `enter` when `me.look` is another than last time.

**Animation.** See [Animate the game avatar](preview.md#animate-the-game-avatar) for rig pivots, gait and custom motion. The public game avatar is a choice players can wear. Preserve their current selection on the walk. Use the AvatarKit figure above to retain its gait and clips. Pass elapsed seconds and actual speed in metres per second to `player.update` each frame, including zero speed at rest. Reset the movement sample after a teleport.
