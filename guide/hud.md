# HUD

**With `where()` the street moves your HUD for you.** Its own pieces fly out as the player nears the line, yours fly in behind it, and the other way round on the way home, over about 8 m. Whoever stands still for half a second gets the whole HUD, also right behind the line. You hide nothing and move nothing, apart from what `except` names (below). It takes every element in sight on your page beside the canvas; what is as large as the page counts as a frame, and the pieces in it fly. While a piece isn't whole, nothing in it can be tapped.

If it finds the wrong things, say so in `game.json`:
```json
"hud": { "pieces": "#score, #bag", "except": "#stick", "map": "#radar" }
```
- `pieces`: only these fly.
- `except`: this stays as it is, for example a stick: whoever walks in with a thumb needs it from the first step (`guide/controls.md`). The street neither shows nor hides it: hide it yourself until the first `enter` and after `leave`. **It has to be a direct child of the page's `body`** (or of an element around the canvas). Deeper down it is hidden together with the element it lies in, unless you name `pieces`.
- `map`: your own map. The street's map flies to its place and turns into it.

**Your first words are lost if their time starts in `enter`.** The HUD is still outside then, and "Gather 7 sun shards" for five seconds is over before anybody has seen it. Start the time once the HUD can be seen: when `getComputedStyle(words).visibility` is `visible` and the class `verse-flying` is gone from `<html>`. Or put the words into the box that `except` names. The same goes for a first voice or a first arrow.

**If your game moves its picture aside for an open panel**, so that the player stands in the middle of what is left, do it with three.js's `camera.setViewOffset(innerWidth, innerHeight, px, 0, innerWidth, innerHeight)`. The street then lets it come in with your HUD and go out with it. Moved in any other way, for example by turning the camera, the picture jumps when control changes.

**Without `where()`** hide all of yours until `enter` and again after `leave`.

**The street's things.** One of them stays: the "Street" button, at the left edge, from 36 % of the height, about 100 x 44 px. Keep that spot free. **Say who made the game:** the street's credits show `maker` and `licence`. If the original asks for credit inside the game, add a line to its own menu.
