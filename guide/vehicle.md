# Your game has a vehicle

A car, a boat, a horse, a plane. Players come in on foot and go home on foot, so such a game needs a little that it never had. Tried with a game seen from the cockpit only.

- **A third state, "on foot".** Until somebody gets in: no race clock, no opponents, no engine sound, no countdown. The vehicle stands still. This is also the state before the first `enter` and after `leave`.
- **Walking.** The player's own figure (`guide/passport.md`, "Body"), a camera behind it, the height from your ground, `steer(x, y, run)`. Coin Field's few lines are enough. Everything the kit asks for is about this figure: `lens(camera, [hero])`, the stick, the keys.
- **The mouth** lies in the paddock, beside the start straight or on the quay, never on the racing line. The gate is a pit garage, a grandstand's tunnel, a boathouse. Let the vehicle wait 25 to 35 m ahead, a little to the side, looking away from the street. Then it is the first thing they see, and the 25 m of open view stay free.
- **The vehicle from outside.** One walks up to it, so it has to be there to look at. If your game only has a cockpit, build a simple body in the game's own style. It is solid: walk round it, not through it.
- **Getting in:** within about 3 m a button appears, and a key does the same. The step does what your "Play" button does. Forget the stick and all keys held at that moment, or the car starts at full throttle; the same when getting out.
- **Two sets of touch controls,** one on foot, one for driving, and only one of them in sight. Keep both off the "Street" button. Only the walking stick goes under `hud.except` (`guide/controls.md`), not the driving buttons: nobody drives in from the street, so they may fly with the rest.
- **Headlamps, and any lamp that comes with the vehicle,** are there from the start, with `intensity` 0 until they are needed: `guide/loading.md`, "Keep the number of lights the same". Otherwise the picture stops as somebody gets in.
- **Driving:** go on calling `verse.lens(camera, [])` and `verse.unlens()` around every picture, with the camera you draw with.
- **Getting out** works at any time. Best the player stands beside the vehicle where it stopped. If they are put back at the start instead, write so on the button, let them look towards the gate, and call `verse.jumped?.()`.
- **`where()`** answers for whatever the player steers: on foot the figure, in the vehicle its place, its direction and its speed. So one can also drive home: control goes back at the line, and in the hall they go on walking. The vehicle has to fit through the gate then, or stop before it.
- **`leave()`** comes in the middle of a race, a countdown, a crash or the pause menu. Stop the clock and every timer that would still put somebody somewhere, silence the engine, park the vehicle at its place, and be "on foot" again.
- **`controls`** in `game.json`: walking first, then getting in and out, then driving.
- **Stats:** `minutes`, and a best time or `wins` of finished races only.
- **Tests:** `round.mjs` walks in and home and never gets in. Write one test of your own (`TESTING.md`): in, walk to the vehicle, get in, drive 20 s, brake, get out, walk home, in again, and once the "Street" button while driving. Look at the pictures: does a hint for one finger cover the countdown?
