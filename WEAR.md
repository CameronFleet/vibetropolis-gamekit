# Your game's clothes on anybody

Players walk into your game as themselves: a knight 75 cm tall, a crab with a soup pot, a snail with a block of flats on its back. Your swords, helmets and armour should be on them, and nobody should make a model for each pair of item and character. This page is how. It works in a large game: every item its hero shows, on all twenty characters, and no item or character is named in the fitting code.

**Works today** with `parent.verseBody()`. The types are in `wear.d.ts`.

## The idea

You modelled your clothes round one hero. Measure that hero once. The world measures the player's character. `wear.js` moves each corner of an item from your hero's surface to the same spot on the character's surface.

So you keep your own models, and an item you add later fits without more work.

| Item | Function | What happens |
|---|---|---|
| Armour, tunic, belt, sash, strap, bag | `trunk` | Bent round the body, over whatever it already wears |
| Hat, helmet, hood | `head` | Brow to brow, crown to crown, never under the skull. Without a head it is a lid on top |
| Glove, bracer, ring | `hand` | Along the forearm, round the fist |
| Boot, greave | `leg` | Along the shin, round the foot |
| Padded sleeve, thigh guard | `limb` | Along the upper arm or thigh, whichever way it points. Needs `upper` in your hero |
| Cloak | `cloak` | One straight fall, as wide as shoulders or luggage, behind whatever sticks out |
| Weapon, shield | `size`, and `sizes.sides[i].hand.at` | Not bent, only placed and made bigger or smaller |
| Scabbard, anything that hangs | `spot`, `size` | The same place on the other body |

## The steps

1. **Measure your hero** (`Hero` in `wear.d.ts`): heights of hip, shoulder, collar, chin, brow and crown, the body's radius at a few heights, the fist, the foot. Read them off your model. **Only what you need:** a hat needs `head` and nothing else, a weapon needs nothing at all. Whatever is missing is named when you call the function.
2. **Ask for the body with room for what is coming:** `parent.verseBody({ wears: ['head', 'rightHand', 'leftHand'] })`, only the places you will fill. The character's own hat, tall hair or bag there stays off. Leave a place out if nothing goes there, or a character loses its lamp for a pair of gloves.
3. **Draw the character's pieces in place of your hero's**, on your own joints, with `at`, `elbow` and `knee` from the body.
4. **Draw your items as you always do**, in your hero's coordinates, into plain lists. Then bend them:

```js
import { fitter } from './verse-wear.js'; // a copy of GameKit's wear.js in your game's folder
const fit = fitter(HERO, 1.33), W = parent.verseBody({ wears: ['head', 'rightHand'] });

fit.trunk(W, armour.p, armour.c, 0, armour.p.length);
fit.head(W, helmet.p, helmet.c, 0);
sword.position.set(...(W.sizes.sides[0].hand?.at || [0, -.3, 0])); // [0] is the right hand
sword.scale.setScalar(fit.size(W));
```

5. **Do it again when the player changes clothes**, not every frame.
6. **Look at all of them** (below).

For an indexed mesh with enough subdivisions already, pass `null` for the colour list. This preserves the vertex order so you can reuse the index and material attributes. Recompute normals after fitting. Keep the original positions for the next wearer.

## Which size

`parent.verseBody()` gives a figure 1.33 times the size the player has in the street. In a game where one unit is a metre you make the whole figure smaller, `scale.setScalar(1 / 1.33)`, and your items hang on it and shrink with it. So tell the fitter once, `fitter(HERO, 1.33)`: always the number you divide the figure by. Measurements and items stay in your own units, and `size` gives a sword back its right length. If you leave the figure at the size it comes in, because your people are 1.33 times as large as the street's (`"size": 1.33` in `game.json`), leave the number out.

## A hat and a tool

All it takes in a small game, here for Coin Field: a straw hat, fitted to any head, and a watering can in the right hand. Put a copy of `wear.js` into `games/coinfield/add/` and `"add": [{ "file": "wear.js", "from": "wear.js" }]` into `patch.json`. In `adapter.js`, `import { fitter } from './wear.js';` goes to the top, and these lines take the place of `const W = parent.verseBody(), skin = ...;` and go after the line with `put(W.torso)`:

```js
const W = parent.verseBody({ wears: ['head', 'rightHand'] }), skin = new THREE.MeshLambertMaterial({ vertexColors: true }); hero.clear(); hero.scale.setScalar(1 / 1.33);
```
```js
const fit = fitter({ head: { chin: 1.34, brow: 1.6, top: 1.76, half: .21 } }, 1.33);   // the head the hat was made for, in metres
const list = (geometry, colour, x, y, z) => { const g = geometry.translate(x, y, z).toNonIndexed(), k = new THREE.Color(colour), p = [...g.attributes.position.array]; return { p, c: p.map((_, i) => [k.r, k.g, k.b][i % 3]) }; };
for (const hat of [list(new THREE.CylinderGeometry(.4, .42, .04, 18), '#e8d6a0', 0, 1.68, 0), list(new THREE.CylinderGeometry(.2, .24, .17, 16), '#e8d6a0', 0, 1.77, 0)]) { fit.head(W, hat.p, hat.c, 0); put(hat); }
const can = put(list(new THREE.CylinderGeometry(.13, .15, .26, 12), '#6d8f9c', 0, -.13, 0), armR.low, W.sizes.sides[0].hand?.at || [0, -.3, 0]); can.scale.setScalar(fit.size(W));   // hangs from the fist and swings with the arm
```

## What the first game taught us

- **Bend, don't scale.** One factor for a whole helmet fits a round head and fails on a square one. Going from surface to surface works for both.
- **Points to hang things on are not enough.** They do for a sword. Armour, belts and hoods need the outline of the body at every height, which is what `sizes` gives.
- **Divide big flat faces before bending them.** A sash made of one long box cuts straight through a round belly. `trunk`, `head`, `hand` and `leg` do this for you, and it costs triangles: that game's fullest outfits come to 5,000 to 10,000 with the character, against about 3,000 for its own hero.
- **Keep layers in order.** Cloth, sash and buckle lie a few millimetres apart on your hero. The fitting keeps that order and widens the innermost gap, so that a coat underneath doesn't show through.
- **A cloak is not clothing for the back, it is a sheet behind it.** Bent round the body it wraps rucksacks and tails like foil. Straight, and further out where something sticks out, it looks right.
- **Weapons follow size only a little.** Small for somebody small, at most 1.3 times for somebody tall: in full proportion a giant's spear leaves the picture.
- **Your armour replaces your hero's shirt, not the player's.** Draw only what was really put on. A starting tunic over a character's own coat hides who they are.
- **Look for fixed heights in your animations too**, not only in the drawing. That game drew its dagger at a fixed place on the hip and put the shoulder back to 1.385 m in every frame with a weapon in hand.
- **And in your poses.** A pose that sits, kneels, falls or swims has your hero's leg length in it, as a number such as `0.645`. With another body the legs come off at the hip. Search for your own hip height in the whole game, take the character's instead (thigh + shin), and keep the angles. In a long dress bend the legs less, or the boots swing out in front of the skirt.
- **Your game may dress the player a second time.** The arena there has nine kits of its own, in another file, made after the hero was built. They need the same fitting. Search for everything that adds to the hero, not only for the inventory.
- **A character can lack a part.** One has no thighs under her skirt, another no legs at all. A measurement of nothing must not become infinity: then the whole figure vanishes.
- **Odd is fine, broken is not.** A pot lid as a helmet stays. Broken means the face is covered, something floats in the air, or an item can't be seen.
- **Looks only.** Reach, blows, speed and armour points stay your game's and never depend on the body.

## Look at it without a browser

`tools/look.mjs` runs your game's own drawing code outside a browser and makes one picture: a row for each character, a column for each outfit. A whole sheet takes seconds, walking into the game takes minutes, and it says which pairs threw an error or have broken corners. Put your own hero in the first row, to compare with.

Worth copying: besides standing, a sheet each for running and for being struck, one for every other place that dresses the hero, and a list of the items that are in none of the outfits, so that nothing is forgotten.

Then walk in **once** in the real game and change clothes through the game's own inventory. That finds what the sheet can't: light, shaders, and code that builds the hero a second time, as in a portrait or a story scene. (To find who asks for the body, wrap `parent.verseBody` for one run and log `new Error().stack`.) **Take the picture only when the walk-in is over** (`!verse.view`). Before that you see the street's figure, without your clothes, and it looks like a fault.

## Known limits

- Boots tear through wide trouser legs. The trousers belong to the character and are not taken off.
- Something long on the back can stick out over a cloak.
- Measuring a character with new places filled takes 0.1 to 0.2 seconds of a computer's time, not yet measured on a phone. The world keeps the last six, so changing back costs nothing.
- Poses that put a weapon at a fixed place in the air (a drill, a cutscene) still fit your own hero only.

## Next

- `verse.body({ without })` takes the place of `wears`, and `sizes` moves into its answer.
- **Dropped:** `holds`, a map of named places. For a game that only hangs things on, `spot` gives any place on the body and `size` how big the thing should be.
- **Items described as data**, for anybody's game to use: a trial that runs in the street. For a game with its own models, use this page.
