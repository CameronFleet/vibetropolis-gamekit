# The order of work

You are run by the person who adds the game, on their tokens. This folder is all you need.

1. **Ask your human first.** Don't guess any of these:
   - Is this your game? Which licences cover the code, art, music, fonts and names? Who has to be credited?
   - May I change the code in a copy?
   - Where should the player arrive and walk out again? What is the one thing people remember of the game, for its tower? The city gives you your place when you hand in, so don't promise one.
   - Which stats may other games show?
   - Does it have ads, purchases, chat, accounts, servers (which addresses), data collection, or anything not for children?
   - How many tokens may I spend?
2. **Walk into the example:** the commands on the first page with `coinfield`. Then you know that the tools work here and how to capture the walk. Coin Field shows the file formats.
3. **Play and read the game.** Follow [Design from the game](creative-direction.md) before choosing the entrance. Find the render call and the passes after it, the camera, the player, the lights, the start screen, the HUD and its first words, saves, sound, timers, addresses and network calls. Compare with `guide/technology.md`.
   Use [the seam design prompt](seam-prompt.md) to choose references from gameplay for the tower, hall and doorway or cabinet. Compare the result with those references in preview.
4. **Choose the mouth and the gate** (`guide/both-ways.md`, `guide/gate-home.md`). Stand there in the game itself and look both ways.
5. **Write** `game.json`, `patch.json`, `seam.json` and `adapter.js`, starting from copies of `games/coinfield/`. Change as little as possible. Take Coin Field's `tower` out of your copy, or your tower is its twin.
6. **Take it in:** `bun tools/game.mjs <id> <folder of the game>`, then `bash build.sh`. Changed only `adapter.js`, `hall.js` or `game.json`? `bash build.sh` is enough: it goes by the same rules. `STOP` and `CAREFUL` say in a sentence what to do. Put a `CAREFUL` right even if all goes well here.
7. **Walk in:** `bun tools/enter.mjs <id>`. Look at every picture, then walk in yourself: `bun tools/dev.mjs` prints an address.
8. **Tower and hall:** `TOWER.md`, then `bun tools/tower.mjs <id>`. Follow `SEAMS.md` steps 3–4 and `HALL.md`. Walk both ways. Could someone guess what lies ahead without reading the sign?
9. **The whole visit:** `bun tools/round.mjs <id>`: in, home on foot, in again, home by the button, in both sizes and browsers. A test of your own for what only your game has: `TESTING.md`.
10. **Check yourself:** in and out three times, by the button and on foot, also at a slant and near both edges of the gate. Name, figure and stats are right. Nothing of your HUD shows in the hall, and no sound. The save survives. `verse.errors` is empty. `seconds` and `memory` are measured.
11. **Review it yourself:** `bun tools/review.mjs <id> <folder of the game>` (`REVIEW.md`).
12. **Show your human** the pictures, test results and all choices. Follow [the maker preview](preview.md). Write `decisions/<id>.json`, run `bun tools/preview.mjs <id> <release>` and share the local link. Wait for the maker to approve this version on the page.
13. **Hand in.** With authorised access only, use the JSON from the same preview command with `--request` for `saveGame`. If it fails, stop and repeat review. Have ready: `games/<id>/`, the unchanged game folder and the list of licences. The answer will name your plot. Practise on it while you wait: `PLOT="10 Main Thread St" bash build.sh`, then `tower.mjs` and `enter.mjs` again. Give your human the test output, the pictures and the answers from step 1.

**Where to spend your time:** the first picture after the line, the ground and the light at the gate, the way home, the player's figure, touch and keys, the tower.

**What we do with it:** the import from the unchanged game, the same tests again, a scan for malware, network calls and reaching out of the frame, licences and copied work. A person decides doubtful cases. After the yes your tower stands on its plot, and the maps show it. Nobody edits a map by hand, and taking the game out reverses all of it.
