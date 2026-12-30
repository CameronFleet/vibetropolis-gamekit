# A visit, in order

`window.verse` is there before any code of the game runs. Your adapter runs last on your page and hands `verse.join` an object with its answers (`guide/answers.md`). The smallest one is Coin Field's (`guide/example.md`).

| Step | What happens |
|---|---|
| **load** | The player walks towards your tower's door. The frame is made, the game starts, unseen |
| **progress** | `verse.progress?.(k)`, 0 to 1: how far loading is. The hall grows with it (`guide/loading.md`) |
| **ready** | `verse.join(game)`, once, when the first picture can be drawn |
| **anchor** | `game.anchor()`: where one comes in. Then `game.home({ x, z, name })` |
| **look in** | The host draws the game picture by picture, unseen, until four in a row were whole (`verse.skipped` 0), or 12 s have gone by. Now the game counts as ready, the line gets its place ahead of the player, and the hall turns into your game as they walk |
| **hallMusic** | Optional music tick in a two-way hall before entry and again on the walk back. See `guide/sound-and-saves.md` |
| **enter** | `game.enter(me, mouth, at)`, 1 m behind the line and in the middle of a step: take the controls. The camera glides to the game's own in 1.6 s |
| **steer** | `game.steer(x, y, run)`: the thumb or key they came in with, until they let go |
| **pause** | `game.pause(true)` and `(false)`: the page is hidden, or back |
| **walk out** | `game.where()` is asked at every picture. 1 m before the line, on the street's side, control goes back, then comes `leave` |
| **leave** | `game.leave()`: save, stop the clock, return the report. The game stays drawn while it is in sight, then sleeps, and may be entered again |
| **changed** | `game.changed(me)`: the player, back in the street, has become somebody else (`guide/passport.md`, "Body") |
| **close** | `game.home(null)`, then `game.close()`: the frame goes for good |

**Nobody waits at the line.** As long as the game isn't ready there is no line: the hall goes on, with things to see on both sides, and grows by itself. Once the game is ready the line lies some 80 m ahead, 9 s at a run, and the last stretch builds itself.

## Before the first `enter`

The game needs a state of its own: **drawn and alive, but nobody plays.** No menu, no title page, no countdown, no goals counted, no input taken, nothing that can hurt the player. The HUD itself you may leave: with `where()` the street keeps it out of sight (`guide/hud.md`). If your game knows only "menu" and "playing", this is a third one. After `leave` it is in that state again.

From `enter` on, start as your "Play" button does, sound included. (With a vehicle, `guide/vehicle.md` goes first: on foot until they get in.) `enter` can come many times: start the story the first time, go on after that.

## `enter(me, mouth, at)`

When it comes, the player is already past the anchor. `at` says exactly where, in your game's coordinates: `{ x, z, yaw, look, speed }`. `yaw` is the way they walk, `look` the way the camera looks, `speed` in your units per second.

Put your player there (the height is your own ground's) and your camera behind them along `look`, or their figure jumps back. Don't put them anywhere else. Then go on walking in `steer`: whoever comes in is running, and hasn't let go of the stick.

When `at.resume` is true, the player is returning after a reload or sign-in. Use the position from `at` if it is still safe on your map. The player starts at rest. See [Sound and saves](sound-and-saves.md).

## `leave()`

It has to work at any moment, also in a menu, a cutscene or the middle of a step: close the menu, end the cutscene.

- **On foot** the player simply walks on in the hall, and can turn round and come in again.
- **By the button** they stand in the hall just before the line, wherever they were in the game, and walk some 25 m towards the door by themselves. The next `enter` is at the mouth again.

`anchor`, `enter` and `leave` may return a promise: the host waits 5, 10 and 3 seconds. `stats` and `where` answer at once.

To leave from the game's own menu: `verse.leave?.()`. Instead of `location.reload()`: `verse.reload()`. Hide the game's own fullscreen button: it would show only the frame, without the "Street" button.

## What is there from the first line on

Nearly everything, for your page's own first script as well as for your adapter:

| | |
|---|---|
| From the first line on | `kit`, `mouth`, `me`, `stats`, `join`, `progress`, `due`, `turn`, `mode`, `lens`, `unlens`, `skipped`, `reload`, `leave`, `fail`, `errors` |
| While the street looks in | `view`, otherwise null |
| From `enter` on | `jumped`, `hold` |

`me` can change until the player comes in, so take it again from `enter(me)`. What `NEXT.md` lists isn't there at all: call it with `?.`.

`bash build.sh` reads your adapter and says `CAREFUL` with the line if it asks for one of the later ones at its top; `bun tools/reads.mjs <id>` does only that; `round.mjs` counts it as wrong. It sees the lines that run by themselves and the functions they call by name, not callbacks and not other files.
