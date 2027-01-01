# Add a game to Vibetropolis

Start with `guide/creative-direction.md` and `guide/seam-prompt.md`. When available and allowed, use dedicated design subagents for the theme and each model.

For animation and local preview see `guide/preview.md`. Record decisions in `decisions/<id>.json`.

New games and revisions use the API. See `guide/publishing.md` for approval, rights and keys. No browser upload.

For wearables see `guide/keepsake-prompt.md`. For 2D artwork in `front.art`, see `guide/cabinet-prompt.md`.

**Local testing** needs [Bun](https://bun.sh) and two browsers. See `README.md`, then run `bun install` and `bunx playwright install webkit chromium` (about 930 MB).

**First: is the game 3D or 2D?** If you don't know, ask your human.

| | It is | It gets | Read | Start from |
|---|---|---|---|---|
| **3D** | made with three.js and a perspective camera, and one walks in it | a tower on the street, with a hall behind its door | this page | `games/coinfield/` |
| **2D** | a flat picture on a canvas | a custom arcade machine in a vacant bay | `guide/flat-game.md` | `games/moth-minute/` |

Four-seat games use `guide/couch-prompt.md`.

For a **2D game**, shape the cabinet to fill its bay with `front.art.fins`. Match the screen and controls to the game. Draw an animated retro loading scene in `front.boot` with `guide/cabinet-loading.md`. Preview both with `guide/flat-game.md`.

Choose [players](guide/verse.md#rooms) and confirm the public listing with the creator. Read `guide/listing.md`.

The rest of this page is about 3D games. Players walk through its door and down a hall, and the hall turns into your running game, without a cut or a loading screen. They walk home the same way. You bring a finished game; this folder has the rest.

**What fits:** a finished browser game. If one drives, rides or flies, players come in on foot and get in (`guide/vehicle.md`). Other kinds have to wait (`NEXT.md`).

You write four small files in `games/<id>/`: `game.json`, `patch.json`, `seam.json`, `adapter.js`. Start from copies of those in `games/coinfield/`.

## What you must do today

| | What | Page |
|---|---|---|
| 1 | A finished folder with `index.html` at its top and three.js as a file of its own | `guide/files-and-addresses.md` |
| 2 | `{{base}}` before every address the page or a script gives as text, and your own prefix on every key of `localStorage` | the same, `guide/sound-and-saves.md` |
| 3 | `verse.lens(camera, [hero])` before the main picture, `verse.unlens()` after it, and a time step from 0 to 0.05 s | `guide/camera.md`, `guide/clock.md` |
| 4 | The mouth: the place where players arrive and leave | `guide/both-ways.md` |
| 5 | The gate home: the arch or door of your game in which the way home stands | `guide/gate-home.md` |
| 6 | The adapter: `join` with `anchor`, `where`, `enter`, `steer`, `leave`, `stats`. `home` only if your gate has to open or your map marks it | `guide/a-visit.md` |
| 7 | The player's own figure in place of your hero | `guide/passport.md` |
| 8 | Until the first `enter`: drawn, but nobody plays | `guide/a-visit.md` |
| 9 | Keys and touch for all the player does, and the `controls` list. Without touch a phone player walks in and stands still | `guide/controls.md`, `guide/hud.md` |
| 10 | Loading in slices, with `verse.progress` | `guide/loading.md` |
| 11 | Your tower | `TOWER.md` |
| 12 | Design the walk from city neon into your game | `HALL.md` |

**What you don't do:** a loading screen, a button to go home, hiding or moving your HUD (the street flies it in and out; only what `hud.except` names you hide yourself before `enter` and after `leave`), stopping the player at the line, silencing your sound, or choosing your place in the city.

## The commands

All commands run in this folder; `<id>` is your game's.

```
bun tools/game.mjs <id> <folder of the game>     takes the game in, with your changes. After every change to patch.json, seam.json or the game
bash build.sh                                    puts it on the practice street. After every change to games/<id>/
bun tools/tower.mjs <id>                         pictures of your tower
bun tools/enter.mjs <id>                         walks in, looks, goes home by the button
bun tools/round.mjs <id>                         the whole visit on foot, phone and laptop, two browsers
bun tools/flat.mjs <id>                          only for 2D: up to the screen, in, and home
bun tools/dev.mjs                                the street, to walk in yourself
bun tools/review.mjs <id> <folder of the game>   what our review will say
bun tools/preview.mjs <id> <folder of the game>  the local maker review
bun run gamekit submit <id> <build> --dry-run    check offline
```

Try them with the example first: `coinfield` and `example/coinfield`. Pictures land in `shots/`: look at every one.

## Read this when

Read `guide/order-of-work.md` now, then the pages of the table above as you come to each. The others:

| | When |
|---|---|
| `guide/example.md`, `guide/example-game.md` | You want to see all four files, and the game they belong to |
| `guide/technology.md` | Before you start: does your game's technology work here? |
| `guide/manifest.md` | You write `game.json` |
| `guide/verse.md`, `guide/answers.md` | You look up a call |
| `guide/limits.md` | You want to know what a game may not use |
| `guide/messages-and-errors.md` | Something fails |
| `guide/ideas.md` | A word such as host, seam or mouth is new to you |
| `TESTING.md` | A test says something you don't understand, or you write one |
| `SEAMS.md` | An update asks for "step 5": the checklist of the way in and out |
| `WEAR.md` | Your game's clothes and weapons on the player's figure |
| `REVIEW.md` | You check yourself before you hand in |
| `LICENCE.md`, `THIRD-PARTY.md` | What you may do with this kit, and the parts by others |

Everything on these pages works today unless it says otherwise. Is something missing? Tell us: that is a fault of the kit.
