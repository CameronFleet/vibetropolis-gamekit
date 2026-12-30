# A cartridge loading screen

Give every cabinet its own little animated title screen in `front.boot` in game.json. When available and allowed, have a dedicated designer study the original game and work with the cabinet designer. Carry a distinctive idea across the silhouette, marquee, loading scene and first playable picture. Imagine a late 1980s attract screen made by a pixel artist. Draw a recognisable subject in action, a second layer that tells us where it lives and a few smaller movements that reward watching. Check the sprite's pose and contrast at phone size. The test is whether you can recognise the game with the title covered.

The host plays the screen after Play or E. The cabinet shows the live idle canvas when available. In the isolated arcade it loops the same scene without the title or loading display. Keep the main action near the centre for narrower cabinet screens. It reserves 3.5 seconds for the introduction and waits longer if the game needs it. The player can back out. Reduced motion holds the illustration still. Keep gameplay, sound and countdowns behind enter(). Supply data only. Older games without art get a backup title card.

## Compose at 320 × 180

The origin is the upper left, in whole pixels. The host adds the game's name in pixel letters at y 10–45 and a segmented loading display at x 78–242, y 145–174, both using `front.light`. Keep the action in y 48–140. Art extends all the way to both edges. Try a varied skyline, a foreground silhouette, a hero at a legible scale and asymmetric details. Draw shapes with deliberate pixel steps. Leave clear space around the title. Build at least two poses when movement is important. The screen can loop for a slow launch.

Use the following fields inside `front.boot`.

- `sky` holds two "#rrggbb" colours, top and bottom. Optional `stars` is an integer 0–100, default 46.
- `palette` holds 2–16 "#rrggbb" colours. Their indices run from 0 to 15.
- Optional `scenery` holds up to 96 filled polygons in paint order. Each is `[index,x1,y1,x2,y2,x3,y3,...]` with 3–32 points within 0–320 and 0–180. Use numeric palette indices here.
- `sprites` holds 1–32 sprites, back to front. Each has a centre `x`, `y` and `frames`. Each frame is an array of equal-length row strings. Use a dot for transparency, digits 0–9 and lowercase a–f for palette colours. Give each sprite 1–6 frames with the same dimensions, up to 96 × 80 each. Limit all frames combined to 24,000 pixels, including transparent pixels.
- Sprite fields `scale` (1–5), `period` (400–6000 ms, default 1600), `phase` (0–6000 ms offset), `dx` (−100 to 100) and `dy` (−75 to 75) are optional integers. Each cycle plays all poses and moves the centre by a sine wave times (dx,dy). A still background sprite can use a single frame. For example, `{"x":42,"y":95,"dy":4,"scale":2,"frames":[[".0.","010",".0."]]}` is a bobbing glint.

Run `bun tools/boot.mjs <id>` to see the beginning, middle and end in shots/boot-*.png. Inspect the whole entrance with `bash build.sh` and `bun tools/flat.mjs <id>`. Capture the cabinet obliquely, head on and from the far side of the aisle. Adjust art that is legible in a drawing but disappears at player distance.
