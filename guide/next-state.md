## Neighbours (Proposed)

A seam with the street is a must. A seam with the game next door is optional, and only for games with land.

- **The world owns the ground between two games** and makes the seam there from the two games' `style` data. Neither game knows the other, and neither maker builds anything for the neighbour.
- **What a game offers** is a second mouth, for example `{ "id": "coast", "side": "west", ... }`. `side` says which edge of the game's land it is on: `north`, `east`, `south` or `west`, with north = -z. The world decides which neighbour it leads to, if any.
- **Until there is a neighbour**, that mouth has to look right as an ordinary edge of your land.
- **`verse.home`** is always the street. Open ways to neighbours are listed apart, in `verse.ways`: `[{ id, name, x, z }]`, `id` being the mouth. The list can change between visits. Show them on the map too, but less strongly than home.
- **Which mouth:** `anchor(id)` and `enter(me, id)` say where the player comes in. A game with only the `street` mouth can ignore it.
- **State never passes from game to game.** The neighbour sees only the passport.

**Walking from game A to game B**, with one full game loaded at a time on phones:
1. The player walks out of A's mouth. A gets `leave()`, saves, and is closed.
2. The world's own path is drawn. B starts to load.
3. The path is long enough for that, or stretches until B is ready. At a run (9 m/s), 25 s of loading is 225 m.
4. The player walks into B's mouth: `enter(me, id)`.

Whoever turns round on the way needs A again, which costs a second load. So the world only changes over once the player is well past the middle of the path.

**Open problem on iPhone:** Safari's engine doesn't give a closed game's memory back until the page is reloaded (measured with WebKit on the Mac, not yet on an iPhone). A and B would then count together, however long the path is. Until that is solved, a walk from A to B can't be promised on iPhones. The seams with the street are less affected, because one game simply stays loaded.

## Where state lives (Proposed)

A game owns its state. The world never reads a save; it only keeps the few facts that travel with the player.

| State | Whose | Where |
|---|---|---|
| **The game's save**: quests, inventory, position | the game's | Through GameKit, on the device and in the account when signed in |
| **Passport**: name, look, body, stats | the world's. Games report, only the world writes | Today the browser, later the account |
| **Live multiplayer**: who is where, matches, chat | the game maker's, on their own server at their own cost | Named in `servers`; everything not named is blocked |
| **The world**: who is in the street | ours | Not built |

**The save slot** works today. See `guide/sound-and-saves.md`.

### One visit, followed

Mara, a player with 120 gold in Harbour Tales, walks in, earns 80 gold, and goes home.

| Moment | Older games | With the save slot |
|---|---|---|
| **In the street** | The browser holds the passport `{ name: "Mara", look, stats: { 'harbour-tales': { level: 4, gold: 120, minutes: 95 } } }` and, apart from it, Harbour Tales' own save | The same, but the save lies in Harbour Tales' slot. Later both are in Mara's account |
| **Coming near** | The game loads and **reads its own save** from the browser. The adapter copies Mara's name into the game | The game asks `verse.load()` |
| **`enter(me)`** | The host **reads the passport** and hands over a copy. The world writes nothing | The same |
| **During play** | The **game writes its save** whenever something happens, and every 15 s: 200 gold. The passport still says 120 | The game calls `verse.save(data)`, and now and then `verse.stats(report)`, so the passport keeps up |
| **`leave()`** | The **game writes its save**, then returns `{ level: 4, gold: 200, minutes: 110 }`. The **host writes that into the passport** | The same. The host keeps the frame until the save has arrived |
| **Back in the street, or in another game** | Everyone can read 200 gold in the passport. Nobody reads the save | The same, and no other game could open it |
| **Tab closed without leaving** | The game saves when the page is hidden or closed, so nothing is lost there. `leave()` isn't called: **the passport stays at 120** until the next proper leave | Send `verse.stats` whenever the save is written, and the passport is right too. A save to a server may not get through while a tab closes, so save every 30 s or so and never count on the last moment |

So the save is the truth about the game, and the passport is only the last report. If they differ, the next report puts it right. Never load anything into your game from your own old report.

## Body (Next)

`await verse.body({ detail, form, without, pose })`, in metres.
- `detail`: `near` (up to 5,000 triangles), `mid` (about 1,500), `far` (about 300), `head`.
- `form`: `skin` (one mesh on 15 joints with VRM's names) or `pieces` (as above, for a game with its own joints).
- `without`: clothes to leave off because yours go there, for example `['hat', 'back']`.
- `pose`: `stand` or `sit`.
- `sizes` in the answer: as `parent.verseBody()` gives them today.
- What the player wears is for looks only. A longer arm never reaches further and a big character is never stronger.
- **Dropped:** `holds`, a map of places to fix things to. It was planned and never built; `sizes` with `wear.js` does its work.

| `body` | What you do |
|---|---|
| `figure` | Ask for `skin` or `pieces`, put your clothes over it, move it with your own animations |
| `rider` | Ask for `pose: 'sit'` and fix it to the seat; `head` is enough in a closed car |
| `sprite` | `await verse.sprites({ height, turns, tilt, moves, steps, smooth })` returns one picture and the list of its rows. `height` 16 to 256 px. `turns` in degrees: 0 towards the viewer, 90 to the right. `tilt`: 0 from the side, 90 from above |
| `portrait` | `await verse.portrait(128)` returns a square picture. With name and colours, this is the least every game shows |

## Isolation

Today a game's frame has the street's origin, so it can reach the street's page and storage. That is fine only for games we trust. Strangers' games will get a sandboxed frame, where only messages pass. An arcade cabinet in the street already runs one game that way. So everything here is plain data, except:

| Member | Why it can't cross | Then |
|---|---|---|
| `lens`, `unlens`, `inside` | They touch the game's own objects within one picture | They stay inside the frame. Only the camera's numbers cross, up to a picture late |
| The host reading the game's canvas | A page can't read another origin's canvas | `picture: "frames"`. Tried only at 384 x 240 in the cabinet; full size is untested |
| `parent.verseBody()` | Reaches into the street's page | `verse.body()` |
| The host's direct calls to `anchor`, `enter`, `leave`, `stats` | Answers need a round trip | The kit in the frame passes them on, and the host waits, with a time limit |
| Holding the clock and sound, closing the graphics | The host reaches into the frame | The kit does it on a message |
| `localStorage` | A sandboxed frame has none | `verse.save`, `verse.load` |
| `hall.js` | It runs in a worker of the street's own page, before anybody is in the game | Not solved yet, and it has to be before strangers can hand in. Until then a person reads every one |

**Left open on purpose:** items that move between games. Only the word `items` is reserved, in reports and in the passport.
