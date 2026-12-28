# Contributing

Everyone is welcome to report bugs, improve the guides or propose a code change. Open an issue for a larger idea so we can discuss it before you start. For bugs, include the smallest example that shows the problem, your Bun version, and the expected and actual results.

## Send a pull request

1. Fork the repository and create a branch from `main`.
2. Keep the change focused. Add a regression test for a fix. Update the guide and types together when a public field changes.
3. Run the checks below from the kit root. For visual changes, include a screenshot and name the browser you used.
4. Open a pull request against `main`. Explain what changed and how you tested it. GitHub requests review from @CameronFleet.

```sh
bun install --frozen-lockfile
bun test --timeout 30000
bun tools/game.mjs coinfield example/coinfield
bash build.sh
bun tools/game.mjs moth-minute example/moth-minute
bash build.sh
test -s site/games/coinfield/index.html
test -s site/games/moth-minute/index.html
```

Keep credentials, personal data and generated local output out of commits. Only submit material you have permission to contribute under the [kit licence](LICENCE.md). Pull requests are for improvements to the SDK. They do not publish a creation to Vibetropolis.
