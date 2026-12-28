## Loading, seen in the place itself (Next)

`verse.progress(k)` works today, and the hall grows with it (`guide/loading.md`). To come, together with `verse.gate`:

- k goes from 0 to 1 and never falls, in steps of at least 0.01.
- It is 1 at the same moment as `verse.gate`, or as `verse.join` if the game has no first piece. What is loaded after `gate` no longer counts.
- It stays optional: without it the world counts the files that have been fetched.
- One voice only: if the game calls it, its adapter doesn't, or the higher of the two numbers wins.

## In two steps (Next)

For games that load long. Written down so that you can plan for it; nothing calls it yet, so call `join` as always.

```js
verse.gate?.(game, { reach: 80 });   // the piece around the mouth is ready
await theRest();
verse.join(game);                    // the same object: everything is there
```
`reach` says how many metres behind the mouth, over its whole width, are finished: at least 40, better 80 (9 s of running). `gate` may come again with a larger reach, never a smaller one. `hud: true` if your HUD works already; otherwise it comes with `join`. A game that only calls `join` works as today.

**True at `gate`:**
1. Ground and walls within `reach` are final. Nothing that is free to walk becomes a wall later, and no height changes.
2. Light, sky, fog and shadows are final everywhere.
3. The view from anywhere within `reach` has no holes. What isn't there yet is covered by a simple version of your own; far things are exchanged only while hidden or small.
4. The player's figure is dressed, and `enter`, `where`, `steer`, `changed` and `leave` answer. The way home works.
5. People, carts, sound, quests and saving may be missing. What doesn't work yet isn't shown: no dead buttons.
6. The end of `reach` looks like part of the world (a closed gate, a crowd, a cart), never an invisible wall, and opens when the next piece is there. No text.

**True at `join`:** everything else, with HUD, quests and saving. The loading is over.

**In between** the game runs by itself, and `verse.due()` and `verse.turn()` will go on working, about 6 ms per picture. After `gate`, `verse.fail(why)` leaves the player the piece they are in and the way home, and the rest is loaded once more. Limits: `gate` at most 8 s after loading starts, on a real phone; no picture over 50 ms and no single piece of work over 12 ms in between.

| Step | What happens | |
|---|---|---|
| **gate** | `verse.gate?.(game, { reach })`: the first piece can be walked, the rest still loads. See "In two steps" | Next |
