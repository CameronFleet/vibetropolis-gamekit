# Controls

Every game keeps its own controls. The way in only works if players can use them from the first step.

## Touch

- **Touch for everything the player does.** If your game has only keys, build a touch control first. Coin Field's `#stick` is ready to copy: a round element and three lines in `game.js` (`guide/example-game.md`).
- **Whoever walks in with a thumb needs your stick at once,** before the HUD has flown in. So name it under `except`: `"hud": { "except": "#stick" }`. The street then leaves it alone: it stands there whole as soon as the player is in. Hide it yourself until the first `enter`, and again after `leave`. It has to be a direct child of the page's `body`; if it lies deeper, move it up, or name your HUD's `pieces` (`guide/hud.md`).
- **`steer(x, y, run)`** carries them on until they let go of the thumb or key they came with (`guide/answers.md`). After that your own stick and keys count. So a player who holds W through the line walks on, lets go, and presses your own key next.
- Until the first `enter`, and again after `leave`, take no input.
- Keep touch controls off the "Street" button: left edge, from 36 % of the height, about 100 x 44 px.

## The list in game.json

List the most important ones under `controls`, one to five, in short plain words: `does` up to 16 signs, `keys` a list of one to six names of keys, `touch` up to 24 signs.

```json
"controls": [{ "does": "Move", "keys": ["W", "A", "S", "D"], "touch": "Left stick" }, { "does": "Jump", "keys": ["Space"], "touch": "Arrow button" }]
```

The world shows them in the same style for every game: on a signpost before your tower, and the first time also on a small card as the player takes over.

- The card stays about four seconds and goes as soon as one of the controls is used. It keeps off your HUD and dialogue, as long as those are ordinary page elements and not painted into the canvas.
- Give both `keys` and `touch`. Players see the half that fits what they used last, and nothing if that half is missing.
- Without `controls` the import warns and nothing is shown. The practice street shows neither signpost nor card.
