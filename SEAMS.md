# The way in and out, step by step

A checklist of the seam: the stretch where the street turns into your game while one walks, and back. Nothing fades and nothing is cut. GameKit handles the crossing and builds the hall as you walk. You design the approach and the game's side of the entrance. After an update we name these steps by number when a new version of your game needs some of them again. How each thing works stands on the page named.

The seam gradually joins two art styles and two worlds. Walk from a familiar Vibetropolis street through a hall where the worlds overlap, then into the game. On the way home the city should come back into view just as gradually. Start with [the seam design prompt](guide/seam-prompt.md).

## The gate home

The gate, door or tunnel of your game in which the way home stands, `gate` of your mouth in `game.json`: `guide/gate-home.md`.

## The steps

### 1. Choose the mouth and its gate
`guide/both-ways.md`, `guide/gate-home.md`. **Output:** `mouths` in `game.json`. **Check:** walk from the start to the mouth and 3 m beyond it in the game itself, and look both ways. **Fails when:** the ground is on a slope or steps, a crowd or a cart blocks it, an invisible wall stands there, or a later chapter closes it.

### 2. The tower
`TOWER.md`. **Output:** `tower` in `game.json`. **Check:** `bun tools/tower.mjs <id>`: is the name easy to read? What connects the silhouette, sign and door to this game? The place in the city is given to you.

### 3. Design the walk
Study the first playable view at the actual starting time of day. What tells you where you are and what you might do here? Decide how the neon hub gives way to that view. Think about how the space opens or closes around the player, what moves and what you hear. Keep the walking and camera clearances in `HALL.md`. For a rectangular doorway, set `spring` equal to `height` in the mouth's `gate`.

Plan one moving detail for the approach. Where construction, gravity or delivery belongs, try pieces falling from above into place as players walk. Use `h.last` and `h.fly` with the game's own props. For quieter settings, choose a different motion or stillness. Watch a slow walk and a return trip for anything that looks like a hazard, obstructs the view or hangs in midair.

### 4. Build and check the transition
Use `colour`, `hall` and `style` in `game.json` for surfaces, light and sound. Build the sides, ground and activity around the game using `hall.js` (see `HALL.md`). Keep a default piece only if it fits the destination. Each untouched kind keeps its defaults. Check the surroundings and passers-by as well as the gate.

Compare `shots/enter-door.png`, `enter-hall.png`, the 70 m and 50 m approach pictures when available, `enter-before20.png` and `enter-before2.5.png` with the first playable view. Hide the labels. By the middle of the walk a player should recognise the setting from the scenery. Carry at least one shape or surface across the threshold in both directions. Does the city give way to the right place before you cross? If the approach promises a different experience, revisit the shapes and activity. Check that the ground and light meet at the line and that the return journey leads naturally back to the hub.

### 5. Picture and depth
`guide/camera.md`, `guide/post-processing.md`. **Output:** `lens` and `unlens` round the render call, in `patch.json`. **Check:** `shots/enter-before20.png` to `enter-before2.5.png`: the horizon and the ground meet, no black edges. **Fails when:** the picture is black (drawn after an `await`), or the game stops drawing behind its title page while `verse.view` is set.

### 6. Camera hand-over
**Output:** `anchor` and `enter` in `adapter.js`: the player exactly at `at`, your camera behind them along `at.look` at that moment, so that the glide of 1.6 s is short. **Check:** `shots/enter-in0.png` to `in2.png`: no jump, no wall between camera and player. **Fails when:** one unit isn't one metre and `scale` doesn't say so, `y` isn't the ground, or `yaw` is turned. 0 looks along +z.

### 7. Body and HUD
`guide/passport.md`, `guide/hud.md`, `guide/controls.md`. The player's own figure in the hero's place, named in `lens(camera, [...])`. **Check:** the figure before and after the line is the same person at the same size, and there is only one. No HUD in the hall. **Fails when:** a shadow or name tag of the hero stays visible, or something covers the "Street" button.

### 8. Loading
`guide/loading.md`. Start with what can be seen from the mouth. Call `join` as soon as the player could enter; load the rest later. **Output:** `seconds` in `game.json`; slices and progress in the game's own files. **Check:** `enter.mjs` prints the time until ready. Walk in with `?slow=40` too. **Fails when:** one long piece of work freezes the hall, or progress jumps to 0.9 and stays there.

### 9. The way back
**Output:** `where` in `adapter.js`; walls or guards at the mouth removed in `patch.json`. **Check:** walk out without touching a button: straight, at a slant, along both piers. Look home from inside: ground and player are whole in front of the hall. **Fails when:** the edge of the game's world stops the player just before the mouth, or a quest holds them.

### 10. The map
**Output:** `home` in `adapter.js`, if your game has a map. **Check:** from the farthest corner of the game, find the way home by the map alone.

### 11. Sleep, wake and memory
In `leave`: save, stop the clock, timers and sound. In `enter`: go on where it stopped. After leaving, the game stays loaded but asleep until another game needs the room. **Output:** `memory` in `game.json`, if you measured it (`TESTING.md`). **Fails when:** memory grows from round to round, or the first time step after waking is minutes long.

### 12. Test it
`bun tools/enter.mjs <id>`, `bun tools/round.mjs <id>`, a test of your own (`TESTING.md`), and by hand: turning round in the last stretch, in and out three times, slow loading, a phone held sideways, a real phone if you have one. Look at every picture yourself: a test that ends without errors can still show a black screen.

### 13. Hand in, then review
`guide/order-of-work.md`, `REVIEW.md`. **Fails when:** the changes no longer fit the game you handed in, or a licence is missing.

### 14. Into the world
Ours. Your tower goes up on the plot you were told at the hand-in, the maps show it. With `"state": "building"` nobody can go in yet.

### 15. A new version of the game
`bun tools/game.mjs <id> <folder>`. Every change in `patch.json` names the exact words it replaces, so the import stops and says which no longer fit. Repair those only. Then steps 5 to 12 again. Above all: is the mouth still the same open ground, does the gate still stand round it, and do old saves still load? The tower's place stays where it is.
