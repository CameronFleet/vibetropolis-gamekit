# Deploy a live game from GitHub Actions

Merge into the default branch of a **public game repository** to submit its standalone site through UpdateGame. The existing Vibetropolis integration and listing stay in place. Publish your first version through [My games](https://vibetropolis.com/) before connecting. Use My games for changes to your integration.

## 1. Install two files

From this GameKit checkout, point `game` at your own repository. These commands leave existing files untouched. If either file already exists, compare it with the template before proceeding.

```sh
game=../my-game
mkdir -p "$game/.github/workflows"
cp -n templates/github-actions/deploy-vibetropolis.yml "$game/.github/workflows/deploy-vibetropolis.yml"
cp -n templates/github-actions/publish.mjs "$game/.github/publish.mjs"
```

You can also copy the [workflow](deploy-vibetropolis.yml) and [publisher](publish.mjs) by hand. Keep both paths exactly as shown. Vibetropolis checks the workflow filename, repository identity, linked branch and current commit.

## 2. Test your build locally

From your game repository, run the same steps as the workflow with Node 26 and an npm lockfile.

```sh
npm ci
npm test --if-present
npm run build
node .github/publish.mjs validate
```

Edit the **build** job for other tools. For a static game, replace the three npm steps with `- run: cp -R public dist` if your standalone site lives in `public/` and `dist/` starts absent. Leave validation and both publishing jobs intact.

- Put a nonempty `index.html`, relative assets and required notices directly under `dist/`. Open the site locally to check that it works on its own.
- Everything in that folder can become public. Exclude credentials, source maps you want private, hidden files, symlinks and the integration folder. Keep the package including the integration within 400 MB and 10,000 files.
- Validation runs offline. It checks the build layout and upload limits. Server review still applies.

## 3. Connect and enable

1. Review and merge both files. Protect your default branch and restrict changes to the workflow and publisher to trusted maintainers. Only the eligibility and publish jobs request GitHub identity tokens. The build runs separately.
2. Sign in with your verified Vibetropolis account. In **My games → GitHub Actions**, enter `owner/repository` and choose **Connect and authorize updates** only if you have distribution rights for future builds. Each submission confirms those rights and the publishing terms.
3. In GitHub **Settings → Secrets and variables → Actions → Variables**, add two **repository variables**. No API key or account token is needed.

| Variable | Value |
| --- | --- |
| `VIBETROPOLIS_GAME_ID` | The live game ID from My games, e.g. `coinfield`. |
| `VIBETROPOLIS_ENABLED` | `true` to start automatic submissions. Set this last. |

4. Choose **Actions → Deploy game to Vibetropolis → Run workflow** on the default branch to submit now, or wait for the next push or hourly check. This is a real submission.

## Read the run summary

The server allows one automated submission per game in a rolling 24 hours. The hourly check picks up the newest default branch commit when eligible. Several merges can ship together.

| Summary or error | What to do |
| --- | --- |
| All jobs skipped | Check the enable variable and that you selected the default branch. |
| Deferred / waiting | The next check will try again. See My games for any outstanding review. |
| Skipped | This commit or identical package was submitted before. A green skip does **not** verify publication. Check My games for that submission. |
| HTTP 403 | Check the connected repository, exact workflow path and branch head. If another merge landed, let the latest run proceed. Reconnect after a default branch rename. |
| Review held, escalated, changes needed or timed out | Check My games before retrying. The server can keep working after Actions stops. Address requested changes in a new commit. |
| Verified public v… | The candidate became active and the public catalogue lists that exact game and version. |

Set `VIBETROPOLIS_ENABLED` to `false` to pause future runs. Use **Disconnect repository** in My games to revoke the connection. Check My games separately for any submission already in review.
