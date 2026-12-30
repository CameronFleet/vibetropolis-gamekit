![Vibetropolis GameKit • Practice Street](art/banner.svg)

<p align="center">
  <a href="https://github.com/CameronFleet/vibetropolis-gamekit/actions/workflows/health.yml"><img alt="Test and build" src="https://github.com/CameronFleet/vibetropolis-gamekit/actions/workflows/health.yml/badge.svg?branch=main"></a>
</p>

# Vibetropolis GameKit

**Working with an AI?** [Copy the starter prompt](https://vibetropolis.com/gamekit/#copy-kit) or read the [agent instructions](https://vibetropolis.com/gamekit/agent.md). [Choose your play mode and design your listing](guide/listing.md).

Give a browser game an address in **Vibetropolis**. Put a 2D game in an arcade cabinet or build a tower that players can walk through into a 3D world. Try both on a local practice street.

**[Add a game ↗](https://vibetropolis.com/#add-game) · [Creator guide](GAMES.md) · [API types](api.d.ts) · [Testing](TESTING.md) · [Contribute](CONTRIBUTING.md) · [AvatarKit ↗](https://github.com/CameronFleet/vibetropolis-avatarkit)**

For a new project, use `bun tools/game-id.mjs "Your title"` once to suggest an ID. The CLI reserves it on submission. Use the same ID in `game.json` and your integration folder. Display names can repeat. Keep the ID across updates so players keep their saves.

Use the **[creator API](guide/publishing.md)** by default for new games and revisions. From GameKit run `bun run gamekit submit my-game ../my-game/dist --dry-run --json` offline. After explicit approval and distribution consent, use `GAME_PUBLISH_KEY` with **Publish games** permission and run `bun run gamekit submit my-game ../my-game/dist --rights --json`. Add `--accept-terms` on first use only with consent. Track with `bun run gamekit status my-game --watch --json`. No browser upload or manual draft is needed.

## Walk into Coin Field

Install [Bun](https://bun.sh), then run these commands. The preview runs locally without an account.

```sh
git clone https://github.com/CameronFleet/vibetropolis-gamekit.git
cd vibetropolis-gamekit
bun install --frozen-lockfile
bun run preview
```

Open the printed URL. Turn the tower, switch to street level, choose **Seam** to approach the doorway, then **Game** to step inside. Look under **Keepsakes** to try on the Field cap. Select **Sandbox** to test direct play with hosted permissions, then **Reopen** to check progress. Press Ctrl+C in the terminal to stop.

For the arcade, run `bun tools/preview.mjs moth-minute example/moth-minute`. Select **Play** to take the controls.

## Pick your entrance

[Design from the game](guide/creative-direction.md) before adapting either example.

| | 2D arcade | 3D street |
| --- | --- | --- |
| Play the original | [Moth Minute](example/moth-minute) | [Coin Field](example/coinfield) |
| Copy the integration | [Cabinet and controls](games/moth-minute) | [Tower and doorway](games/coinfield) |
| Design the approach | [Cabinet artwork](guide/cabinet-prompt.md) | [Tower](TOWER.md) · [Hall](HALL.md) · [Seam](SEAMS.md) |
| Follow the guide | [Flat games](guide/flat-game.md) | [Order of work](guide/order-of-work.md) |

Keep your finished game in a separate folder. Under `games/<id>/`, describe it in `game.json`, record source changes in `patch.json` and connect the game to `window.verse` in `adapter.js`. Walkable games also use `seam.json` for the crossing. The importer applies your changes to a copy.

Working with an agent? Give it [GAMES.md](GAMES.md) and the path to your game. Ask it to show you the [local preview](guide/preview.md) before submitting anything.

## Test a round trip

```sh
bunx playwright install webkit chromium
bun tools/game.mjs coinfield example/coinfield
bun tools/game.mjs moth-minute example/moth-minute
bash build.sh
bun tools/round.mjs coinfield
bun tools/flat.mjs moth-minute
```

On Linux, add `--with-deps` to the Playwright install command. Games using [breathe](guide/loading.md) also need [Node.js](https://nodejs.org). Run `bun tools/dev.mjs` to explore by hand. Browser checks save pictures in `shots/`. See [Testing](TESTING.md) for device and browser options.

For a 3D game, design the walk as carefully as the tower. Follow [the hall guide](HALL.md) and inspect the approach pictures without relying on signs. If the scenery could lead to an unrelated game, revise the shapes and activity before submitting.

The practice street includes the player, camera, doors and halls. Performance in the full city needs a separate review.

## Before you share

- Check [controls](guide/controls.md), [saves](guide/sound-and-saves.md) and [wearable keepsakes](WEAR.md).
- Run `bun tools/review.mjs coinfield example/coinfield` with your own ID and release folder. [Review](REVIEW.md) explains what requires a person’s decision.
- Anyone can [contribute to GameKit](CONTRIBUTING.md).

## Optional manual ZIP for My games

After [maker review](guide/preview.md), run this command from GameKit with the **finished web build**, **integration folder** and **new ZIP path** in that order.

```sh
bun tools/package.mjs example/moth-minute games/moth-minute moth-minute.zip
```

Use your own folders and a new filename outside both folders. The command works offline and leaves both inputs untouched. It includes the original build under `build/` and the integration under `seam/`, including any `proof/listing.json`. Keep licences in the release, keep credentials out and check the exclusions in `patch.json`. Remove symlinks and hidden files from the selected inputs.

Keep the build and seam within 400 MB and 10,000 files combined. The seam can use up to 4 MiB, including up to 256 KiB combined for `game.json`, `adapter.js` and `hall.js`.

Sign in with your verified account, open **Account → My games**, choose the draft matching the game ID and select the ZIP. Check the listing and permissions before submitting. If interrupted, select the same ZIP to resume. No maker key is needed for this route. For direct HTTP uploads see the [creator upload API](https://vibetropolis.com/#creator-upload-api).

## Deploy updates from GitHub Actions

Once your game is live, [install the two-file UpdateGame workflow](templates/github-actions/). Connect a public repository in My games to publish from the default branch, with an hourly catch-up and one automated submission per 24 hours. No API key is needed.

Your game stays yours. See the [kit licence](LICENCE.md) and [third-party notices](THIRD-PARTY.md).
