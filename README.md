![Vibetropolis GameKit • Practice Street](art/banner.svg)

<p align="center">
  <a href="https://github.com/CameronFleet/vibetropolis-gamekit/actions/workflows/health.yml"><img alt="Test and build" src="https://github.com/CameronFleet/vibetropolis-gamekit/actions/workflows/health.yml/badge.svg?branch=main"></a>
</p>

# Vibetropolis GameKit

**Working with an AI?** [Copy the starter prompt](https://vibetropolis.com/gamekit/#copy-kit) or read the [agent instructions](https://vibetropolis.com/gamekit/agent.md). [Choose your play mode and design your listing](guide/listing.md).

Give a browser game an address in **Vibetropolis**. Put a 2D game in an arcade cabinet or build a tower that players can walk through into a 3D world. Try both on a local practice street.

**[Add a game ↗](https://vibetropolis.com/#add-game) · [Creator guide](GAMES.md) · [API types](api.d.ts) · [Testing](TESTING.md) · [Contribute](CONTRIBUTING.md) · [AvatarKit ↗](https://github.com/CameronFleet/vibetropolis-avatarkit)**

## Walk into Coin Field

Install [Bun](https://bun.sh), then run these commands. The preview runs locally without an account.

```sh
git clone https://github.com/CameronFleet/vibetropolis-gamekit.git
cd vibetropolis-gamekit
bun install --frozen-lockfile
bun run preview
```

Open the printed URL. Turn the tower, switch to street level, choose **Seam** to approach the doorway, then **Game** to step inside. Look under **Keepsakes** to try on the Field cap. Press Ctrl+C in the terminal to stop.

For the arcade, run `bun tools/preview.mjs moth-minute example/moth-minute`. Select **Play** to take the controls.

## Pick your entrance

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

The practice street includes the player, camera, doors and halls. Performance in the full city needs a separate review.

## Before you share

- Check [controls](guide/controls.md), [saves](guide/sound-and-saves.md) and [wearable keepsakes](WEAR.md).
- Run `bun tools/review.mjs coinfield example/coinfield` with your own ID and release folder. [Review](REVIEW.md) explains what requires a person’s decision.
- Anyone can [contribute to GameKit](CONTRIBUTING.md). Publishing a game in the city currently requires an invitation and human review.

Your game stays yours. See the [kit licence](LICENCE.md) and [third-party notices](THIRD-PARTY.md).
