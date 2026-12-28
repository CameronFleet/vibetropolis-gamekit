# Camera

Around the main picture, in the same callback:
```js
verse.lens(camera, [hero, shadow]);   // the player's own things: unseen until they are in. Leave them visible = true
renderer.render(scene, camera);
verse.unlens();                       // the game's camera is as it was
```
- WebGL, one canvas filling the frame, a `PerspectiveCamera` that hangs on nothing.
- While `verse.view` isn't null, draw every picture, also behind a title page or while paused.
- One unit is one metre. If not: `scale` in `anchor()`, your units per metre.
- `anchor()` returns `{ x, y, z, yaw }`: where the player stands. `y` is the ground under the feet. `yaw` 0 looks along +z, a quarter turn (1.571) along +x. A three.js object that looks along -z at rotation 0 has `yaw` = its `rotation.y` + 3.142. It has to be the mouth itself (`guide/both-ways.md`). Keep the player there until `enter`.

## How your world lies behind the hall

Your `anchor()` lies on the line, and your `yaw` goes straight on in the direction of the hall. All else follows: what is 10 m ahead of your anchor is seen 10 m behind the line. The hall is level and its floor lies at your anchor's `y`, so your ground has to be at that height there, and level from 3 m before it. Take the height of your player from your own ground wherever they stand, never from `anchor().y`.

**Post-processing** (bloom, a film pass, any full-screen pass): `guide/post-processing.md`. Without it the way home stays dark, or shines through your player.

## What covers the street

Where the street shows, your canvas is clear, and nothing behind it may be solid. While there is an opening the kit takes care of the page's background, also one painted in `::before` or `::after` of `html`, `body` and every element your canvas lies in, of elements that lie beneath the canvas (they are hidden that long), and of `color-scheme: dark`. What it doesn't know: an element of your own over the canvas with a background, a title page or a black fade that is still there, a second canvas, a last pass that writes over the picture after `verse.unlens()`. The sign is a dark or empty opening, and the player gone with it: on the way home, or when somebody turns round just before the line. Look there on a first visit too, because a page often has a background only until it is played. `round.mjs` does both, `enter.mjs` the way home: they compare the street's picture with the same one without your game.

## If your game turns its picture down by itself

On slow computers, judge only by pictures that were played: the middle time of at least 60 in a row, after `enter` (`verse.mode` is `free`) and not in the first two seconds. One long step while loading says nothing: a shader was built or a texture sent, and a good phone would get the plain picture for ever. Before `enter` the street decides when a picture is drawn, so the time between two of them isn't yours. And let it turn up again.

## Light, sun and sky are final before `join`

The way in shows both worlds side by side, so whatever still changes afterwards is seen: the sun's direction and brightness, exposure, fog, the sky, the first shadow. Set them for the hour the player will arrive in, draw the shadow once, then join. If your game has a time of day, let it stand still until the first `enter`.
