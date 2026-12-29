# What the review looks for

Every version you hand in is read by a script before a person sees it. You can run the very same script first, in the folder of the kit:

```
bun tools/review.mjs <id> <folder of your game, as it came>
```

It reads `games/<id>/` and that folder, makes the changes of `patch.json` in memory and reads the result. It runs nothing. It ends with `nothing open`, `A PERSON DECIDES` or `BLOCKED`, and writes the whole list to `out/review/<id>.json`. For scripts: it exits with 0 for `nothing open`, 1 for `BLOCKED`, 2 for `A PERSON DECIDES`, which is no failure and what nearly every game gets, and 3 if the scan itself failed.

- **Blocked:** put it right and hand in again. Nobody can wave it through.
- **A person decides:** no fault. Nearly every game has some of these: any picture, sound, font or model is one, because somebody checks where it comes from. three.js itself brings four. Nothing to do, but a clear list of licences makes the answer quicker.
- **Notes:** for information. The same sentences the import marks `CAREFUL` are among them: a missing or misspelt answer in `adapter.js`, `verse.lens` called nowhere, a key in `localStorage` without your prefix.

The number after `handed` is made from all these files: the same number at our side means that what you checked is what arrived.

**What `skip` in `patch.json` names is left out**, by the import, the review and the store alike: it isn't read, isn't stored and isn't in that number. It is meant for files the game doesn't need. A changed or hidden file the game does load can't be skipped, because then it is missing.

## What goes into Passport and the Hub

The kit checks that `game.json` declares one shared skill and no more than five valid cosmetic listings. During review, check that the skill fits the main activity, the maker has rights to each design, and the VTBIT tier and any edition limit fit the listing. Compare item ids with the last approved version so existing owners keep the same items. See `guide/manifest.md`.

## What blocks, and what to do

| Found | Do this |
|---|---|
| Squeezed (minified) code | Hand in the readable build: no `--minify`. For three.js take `three.module.js` and `three.core.js`, not the `.min.js` files; `patient` needs those too. Files the game doesn't load: name them under `skip` |
| An address outside, in code, page, style or model | Put the file into your folder. A server of your own: name it under `servers` in `game.json`. That is only proposed so far (`NEXT.md`): the review asks a person, and the practice street lets nothing through, so the game has to run without it |
| `parent`, `top`, `opener`, other pages, a service worker | Use `window.verse.body()` in the hosted player. Only local practice may need a fallback to `parent.verseBody()` |
| `localStorage.clear()`, cookies | Use keys with your own prefix, `<id>.` |
| `location.reload()` and moving the page | `verse.reload()`, `verse.leave()` |
| `eval`, `new Function`, code out of text, scrambled code, packed files with code in them | Write it as plain code in a file |
| Fields for passwords, cards or wallets, payments | Take them out |
| Keys, tokens, `.env` files | Take them out, and make the key invalid: it has been in a file you sent |
| `port.mjs`, programs, install scripts, `node_modules`, symbolic links | Only the finished game. Changes to it are data, in `patch.json` |
| Files that steer tools and agents, such as `CLAUDE.md` or `bunfig.toml` | Leave them out, or name them under `skip` |
| A file whose name says something else than it is | Give it its right ending |
| A field in `game.json` that nobody knows | Correct it; the sentence names the nearest right word |
| A `find` that isn't there as often as `times` says, a file that `add` would replace | Correct `patch.json`. The import says the same |
| More than 400 MB | Make it smaller |

## What goes to a person

A script in `games/<id>/` that can't be read (the import and `build.sh` stop there); `hall.js`, always, because it runs in a worker of the street's page and not in your game's frame; WebAssembly (the frame's rules refuse it today, so the game wouldn't run); a named server; a database in the browser; camera, microphone, notifications; hidden files; packed files that can't be opened; text that speaks to the reviewer; a licence with conditions, or none; an owner's name inside a picture or sound; the name of a known brand, film or game; more than 150 MB in all, 25 MB in one file or 5,000 files.

## What it doesn't do

It doesn't say that your game is free of faults, and it can't tell whether you may use a picture. It doesn't open the game: whether the way in and home looks right, only `tools/round.mjs` and your own eyes tell. After it an agent and a person may still read the code.
