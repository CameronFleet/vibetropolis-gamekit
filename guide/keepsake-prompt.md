# Keepsake design prompt

Give the designer a folder containing the game's code in `source/` and a copy of its `game.json`. Send the folder path and the prompt below. Copy back only the reviewed `keepsakes` array. Run `bash build.sh` to check the manifest. Use the Keepsakes tab of [the local preview](preview.md) to check the fit. The full Hub shows these pieces at Bits & Bobs.

## Reviewing the fit

The Hub uses the same measured body and [fitter](../WEAR.md) as in-game equipment. Each slot has one reference shape for all wearers.

- Keep the waist about 12 cm above the bottom of a top and the shoulders around 42 cm. Give long curves enough points to follow changes in body shape.
- Put a cap’s brim at the base. For an open helmet leave the centre of the face clear below the brow at 8 cm. A full-face visor should reach across both cheeks above the chin bar.
- Give wings a central mount between the blades. The tips can rise above the shoulders. Keep a cape’s broad hem at the bottom.
- Stand a glove on its cuff, fingers up. Put the ankle about 9 cm behind the centre of a shoe.

In Bits & Bobs, use **Inspect 3D** to turn the object and check its edges. Use **View on avatar** and **Try set** to check the fit alone and with other pieces. Select the back item to see the outfit from behind. Check wide coats, flat characters, tall hair, backpacks and a wearer with no feet. Items for missing limbs hang from the torso in miniature.

## Prompt

Work only in the supplied folder. Read `source/` and `game.json`. Change only `keepsakes` in `game.json`. You may generate the JSON with a temporary script.

Make up to five original, high-resolution 3D wearables for the Hub’s Bits & Bobs shop. Find objects, places or moments a player would recognise from this game’s code. Study the game’s own modelling and palette. Make every piece distinctive in silhouette, convincing from the side and back, and rewarding to inspect at 600 pixels. Model curved profiles, thickness, edges, fastenings, seams and relief where appropriate. Vary materials and shades. Avoid block models, flat symbols, floating trim and generic themed loot. Aim for one coherent outfit with different slots, an affordable piece and a showpiece.

Preserve existing listings and fields. Give every piece `art`. New listings need a unique permanent `id` of 1–40 lowercase letters, digits or dashes starting with a letter or digit, a short plain-text `name` of 1–60 characters, `slot`, `colour` in `#rrggbb`, `price` of 25, 50, 75, 100, 150 or 200 VTBITs, and `art`. Omit new supply limits. Cosmetics only. No outside assets, code in the manifest or changes to gameplay.

`art` is an array of up to 120 parts per piece. Each has `shape`, `colour` in `#rrggbb` and `mat` from `metal`, `leather`, `cloth`, `felt`, `plain` or `glaze`. Optional `at` is `[x,y,z]` and `turn` is `[rx,ry,rz]` in degrees around X then Y then Z before translation. `both:true` adds an X mirror. Use centimetres, Y up, X right, +Z towards the viewer, looking at the back for a cape.

Use `loft` with `rings` of `[y,xRadius,zRadius,xOffset,zOffset,squareness,wave]` from bottom to top. Offsets default to 0, squareness to 2 for round, wave to 0. Set `folds` for fluting. Use `tube` with `path` of XYZ points and `r` as one radius or one per point, optionally `loop:true`. Use `ball` with `size` as XYZ radii. Use `plate` with a simple XY `outline` and `thick` along Z. Use `box` sparingly with XYZ `size` and bevel `edge`. For curves use `seg` 6–48 around, `smooth` 1–5 between points. Use at most 48 points per part. Spend detail on visible craftsmanship.

Target overall width × height × depth in cm, bottom centre at the origin. `hat` 46×40×42 sits on the crown, `back` 78×82×24 hangs from the shoulders, `top` 54×48×38 wraps the torso, `mark` 22×22×8 sits on the chest, `hand` 18×26×20 covers a fist, `feet` 20×26×36 has toes towards +Z. Make one glove or shoe. The Hub mirrors the pair.

Check JSON, dimensions, IDs and prices. Report each item’s source file and how its detail appears on the wearer.
