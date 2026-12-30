# What your game answers

The object you hand to `join`. `anchor`, `enter`, `leave` and `stats` have to be there. With `where` one walks home; with `steer` whoever walks in goes on walking. In which order they come: `guide/a-visit.md`.

| Member | | |
|---|---|---|
| `anchor(mouth)` | Works | Where one comes in, the mouth itself: `{ x, y, z, yaw, scale }`. `y` is the ground there. `guide/camera.md` |
| `enter(me, mouth, at)` | Works | The player is in. `at`: exactly where. `guide/a-visit.md` |
| `where()` | Works | Where the player's feet are, `{ x, y, z, yaw, look, speed }`, at every picture. `x` and `z` are needed. `speed` in units per second makes the change of control smoother; without it the street works it out |
| `steer(x, y, run)` | Works | The stick or keys they came in with: `x` to the right, `y` ahead, -1 to 1, seen from the camera. Until they let go, last of all `(0, 0, false)` |
| `changed(me)` | Works | They are somebody else now. `guide/passport.md`, "Body" |
| `home({ x, z, name })` | Works | Where the way home is and what it is called, in your coordinates. Once per loading, before anybody sees your first picture. `home(null)`: the game is put away. `guide/gate-home.md` |
| `hallMusic()` | Works | Optional music-only tick during the approach and walk back. See `guide/sound-and-saves.md`. |
| `checkpoint()` | Works | The player signs in, signs out or hides the page. Save immediately without leaving the game |
| `pause(on)` | Works | The page is hidden, or back |
| `leave()` | Works | They go. Returns the report |
| `stats()` | Works | The report as of now |
| `close()` | Works | The frame goes for good. Save, then free what you hold: graphics objects, workers, sound, large arrays. A phone gives a closed page's memory back late, and the next game needs it |
