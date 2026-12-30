# Publish through the creator API

Use this workflow for new games and revisions. Run commands from a trusted GameKit checkout with Bun. Publishing needs no browser, ZIP, session cookie, GitHub repository or operator access. Keep the game and kit in separate folders.

## Check the release offline

```sh
bun run gamekit submit my-game ../my-game/dist --dry-run --json
```

Replace `my-game` with the permanent ID in `games/my-game/game.json`. Supply the folder containing the finished `index.html`. Use `--seam <folder>` for an integration outside `games/<id>`. Include notices and any approved public `proof/listing.json` in the integration. Only the uploaded files determine the listing. Review the package for secrets. The local scan checks both folders and applies patch exclusions. Fix blockers and explain referrals. Run `bun tools/review.mjs my-game ../my-game/dist` for the full report in `out/review/my-game.json`. A dry run makes no requests and consumes no slots.

## Authorize once

Use an existing account key with **Publish games** permission. Otherwise the verified creator selects **Account → Games API key → Publish games** and creates or replaces the key after confirming identity. Replacement invalidates the old key immediately. Existing read-only keys and connected agent tokens cannot submit. Account publishing keys can list private drafts and submit across that account until replaced or revoked. A one-hour GameKit key works for a single existing draft only.

Inject `GAME_PUBLISH_KEY` from a secret manager only into the trusted publishing process. Never paste it into chat, a command argument, game files, the repo or logs. Keep it away from game builds, preview servers and untrusted scripts. Check access and remaining quota with `bun run gamekit list --json` using an account publishing key.

## Submit an approved release

Show the creator the preview, credits, findings and dry-run result. Get explicit approval of this version. Use `--rights` only when the creator confirms distribution rights to all code and assets in this version. On the first submission, get consent to submit only games they can distribute and to allow Vibetropolis to store, test and serve this release before adding `--accept-terms`. Preview approval alone does not grant these permissions. To bind approval to the exact scanned files, pass `--approved <handed>` using the digest from the approved dry run. A change stops submission before any network request.

```sh
bun run gamekit submit my-game ../my-game/dist --rights --accept-terms --json
bun run gamekit status my-game --watch --json
```

The first submission creates a private draft if needed. For an update, keep the same ID, test an old save, obtain fresh approval and rerun `bun run gamekit submit my-game ../my-game/dist --rights --json`. The CLI reads the active version, hashes files, resumes missing parts and submits once. The previous release stays live during review. Each account and IP has two submissions per rolling 24 hours.

- **Interrupted** Check status first. Repeat with identical files to resume within 24 hours. A duplicate or pending version stops the command. Respect retry times and quota resets.
- **Watching** Use `--watch` with status or submit. With `--json`, each stdout line is one JSON result. Errors go to stderr with nonzero exit. Read `status`, `activeVersion`, `candidateVersion`, `checks`, `findings` and `quota`. A successful request can still be in review. Only `live` confirms publication.
- **Held or escalated** Wait for the platform or a specialist. For changes requested, inspect the findings and review the corrected version with the creator before resubmitting.
- **Missing access** Ask the creator to configure the key privately. Use My games for manual upload only if they choose it. See the [HTTP contract](https://vibetropolis.com/game.md#creator-upload-api) for custom clients.
