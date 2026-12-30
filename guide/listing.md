# Your game on the map

[Agent instructions](https://vibetropolis.com/gamekit/agent.md) · [Listing editor](https://vibetropolis.com/listing.html) · [Choices and examples](https://vibetropolis.com/gamekit/listings.json)

```mermaid
flowchart TD
  A[Will visitors play together?] -->|No| B[Solo]
  A -->|Yes| C[Does the game need a fixed group?]
  C -->|Yes| D[Match]
  C -->|No, shared 3D space| E[Shared world]
```

## Choose before preview

Use the first field in `game.json` and the second in the optional `proof/listing.json` inside your game's integration folder.

| Mode | game.json | proof/listing.json |
|---|---|---|
| Solo | `"players":"single"` | `"multiplayer":{"mode":"solo"}` |
| Shared 3D world | `"players":{}` | `"multiplayer":{"mode":"shared-world"}` |
| Four per match | `"players":{"room":4}` | `"multiplayer":{"mode":"match","maxPlayers":4}` |

Only the hosted listing selects one shared population. An unlisted room stays bounded. A shared world prioritises nearby visitors and companions in crowds. Scores, physics and saves stay independent unless your game implements more. [Connect the scene](verse.md#rooms).

Match capacity is 2–100 in 3D and 2–8 in 2D. Preserve existing share or turns integrations without a listing until supported. The offline practice street has no live roster. Use two independent profiles on a connected host to verify both sides of the seam. [Follow the walk test](https://vibetropolis.com/gamekit/multiplayer/).

## Design the board

Every build gets a board. Without a listing, GameKit uses a stable design based on the game ID. Compare the board under **Game & controls** with a playable scene. Would the symbol and styling lead a player to expect this experience? Keep the automatic design if it fits. Otherwise use the listing editor to bring it closer to the game. Check that the title and controls stay readable. The hosted street adds the frame, keyboard or touch instructions and a clickable sign that opens your game details. No custom JavaScript or click handler is needed. A 2D game gets a cabinet plaque instead.


1. Load the manifest in the listing editor. Choose one genre, up to three supporting tags and a typical session length. Describe tested controls, saves and accessibility.
2. Preview the board. Confirm credits and component licences. Publish a repository link only with permission. Include the actual notices with the game.
3. Save `games/ID/proof/listing.json` before [preview](preview.md). The hosted service validates the listing and displays it after approval. The city assigns the tower plot or arcade bay.

[See six examples](https://vibetropolis.com/gamekit/discovery/) · [Track a submission](https://vibetropolis.com/gamekit/publishing/)

## Credits and names

Under `provenance`, keep the exact licence credit in `originalAuthor`. List each component in `licences` with `what`, `by` and `licence`. Include libraries, fonts, audio and the code that generates procedural art. Keep required notices. Credit the porter separately.

If the author uses another name, include the public repository URL and full 40-character revision. Optional `aliases` entries take the form `{"credit":"handle","alias":"Display Name","evidence":"Upstream credits line 3 links both names"}`. Point to verifiable evidence. Repository ownership alone cannot establish authorship or grant third-party rights.
