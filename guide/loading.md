# Loading in slices, and shaders

```js
for (const house of town) { build(house); if (verse.due?.()) await verse.turn(); }   // the street has drawn in between
```
- `due()` is true once this picture's time is used up. For quick loops `due(63)` looks at the clock only every 64th time. Once the player is in, it is always false.
- **`turn()` doesn't mean "after your next picture".** It only waits for time. To see a picture drawn, wait for `requestAnimationFrame`; and `verse.skipped`, how much was left out of the last picture, is only counted when the next one begins. So: draw, wait for one `requestAnimationFrame`, then read it.
- `"breathe"` in `seam.json` puts these questions into finished files for you: "Finished files", below.

## How far you are

The hall behind your tower's door builds itself up with this number, so count what is done, not the seconds that have passed:
```js
let told = 0; const far = (files, work, picture) => { const k = Math.min(.99, .3 * files + .65 * work + .05 * picture); if (k - told >= .01) verse.progress?.(told = k); };   // each 0 to 1
```
- If you cannot count the steps in advance, start with the number you measured locally. For repeat visits include that count in your existing `verse.save` snapshot. The hosted frame cannot read `localStorage`.
- Files by their size, then the steps in which your game builds itself, then its first picture. Weigh each share by the time it takes, best on a phone. The numbers above are an example.
- **Files a fixed share.** Whoever has them all from an earlier visit then starts at that share.
- **Never send 1 yourself.** 1 means "you may come in", and `join` says it.
- **One voice only.** The kit keeps the highest number it was ever told and never goes back. If a timer in your adapter runs beside the game's own count, the faster one wins, and then the number stands still.
- It may stand still while the browser starts your scripts. Only when for a minute and a half neither this, nor `verse.steps`, nor the number of files fetched has grown does the street give the game up.

## Shaders

### WebGPURenderer

Before `verse.join`, initialize the renderer and prepare the pipelines for the scene, including the player. Run this with the player visible and outside the `lens` / `unlens` pair. Report initialization or compilation failures with `verse.fail` and stop loading.

```js
await renderer.init();
await renderer.compileAsync(scene, camera);
```

Repeat compilation for later scenes before switching to them. The `patient` patch, the `verse.skipped` count and the shader budget below apply only to WebGLRenderer. WebGPURenderer handles pipeline creation itself.

### WebGLRenderer

three.js holds everything up while the browser builds one. With `"patient": ["three.module.js"]` in `seam.json` the import changes your copy of three.js so that whatever wears an unfinished shader keeps its last one, or comes a few pictures later. Tested with r180, r187 and r188. The import says of each file either "waits for its shaders" or that it doesn't know this three.js; then nothing was changed and the game works as it is. Files that a bundler has shortened can't be changed: name three.js as a file of its own.

What you give to `lens(camera, [...])` is made ready too, although nobody sees it before `enter`. What you hide yourself is not: its shaders are asked for only when you show it, and with `patient` it then comes a few pictures late. `enter.mjs` counts what was missing after the entry.

## The first picture in portions

It takes so long because everything in it happens for the first time. With `patient` the kit does part of that by itself: it has at most three new shaders built at a time, waits until each is ready, and has shadows that you draw only once drawn a second time as soon as none of their shaders is missing. What is left for you, before `join`:
1. **Shaders of what isn't in the scene yet:** another sky, passers-by, faded walls, a boss. Put them in early, or ask with `renderer.compile(thing, camera, scene)`, a few at a time: `compile` asks for all at once and doesn't know the kit's limit of three. Without `patient`, and in an engine of your own, you do all of it yourself: ask early, and use a shader only when it is ready (`renderer.compileAsync` in three.js, `KHR_parallel_shader_compile` otherwise).
2. **Shapes and textures** go to the graphics chip when they are first drawn. Send them in small groups: draw a group once into a render target of 1 x 1 pixel, with `frustumCulled` off, or it is left out. Do this after its shaders are ready: for targets up to 64 pixels wide the kit doesn't wait, and an unfinished shader holds everything up. One large game sends at most 192 KB or 12 shapes at a time.
3. **What your game makes on first use:** look for it in a profile of the first picture. In that game it was the figures of the passers-by, the names on the small map and the people of two quests. Make them one by one while loading.

After each portion: `if (verse.due?.()) await verse.turn();`

Points 1 and 2 for everything that is in the scene, as one function. Call it before `join`; `draw` is what you do for one picture, with `lens`, `render` and `unlens`:
```js
async function warm(scene, draw) {
  const all = [], next = () => new Promise(requestAnimationFrame); scene.traverse(o => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) all.push([o, o.layers.mask, o.frustumCulled]); });
  for (const [o] of all) { o.layers.mask = 0; o.frustumCulled = false; }
  for (let i = 0; i < all.length; i += 4) {   // four things a picture, each drawn until its shaders are there
    const some = all.slice(i, i + 4); for (const [o, mask] of some) o.layers.mask = mask;
    for (let k = 0; k < 90; k++) { draw(); await next(); if (!verse.skipped) break; }
    for (const [o] of some) o.layers.mask = 0;
  }
  for (const [o, mask, culled] of all) { o.layers.mask = mask; o.frustumCulled = culled; }
}
```
Your own loop must not draw meanwhile. With hundreds of things merge or sort them first, so that each new kind of material comes once: every four cost a picture.

## Work out once what comes out the same at every start

One large game worked out anew each time where one can walk. Now its build writes that down as a file of 260 KB, and that step takes 122 to 134 ms instead of 466 to 518, the longest standstill while loading 685 to 756 ms instead of 1,016 to 1,132 (one Mac, WebKit, phone size). Let the build make such a file from the game's own code, so that it can't go stale, in a process of its own, so that nothing else has changed the numbers before; and compare all of it with what the game works out itself.

**Before you believe that it got faster:** measure old and new in turn, several times, with nothing else running, and look at a film of the first seconds, old beside new. Does anything pop in? The last word has a real phone: test browsers don't show every standstill.

## Keep the number of lights the same

`visible = false`, or adding a lamp, gives the scene another number of lights, and three.js then builds every lit shader anew. Leave a light where it is and set its `intensity` to 0, and don't switch its `castShadow`. With `patient`, after a lamp has gone, everything that is lit stays away until its new shader is ready, because the old one asks for a light that is no longer there.

## Finished files that load in one piece

`"breathe"` in `seam.json` names start-up functions, and the import adds the questions `due()` and `turn()` to their loops. It only ever adds; nothing is reordered. It needs [Node](https://nodejs.org) on your computer.

```json
{ "patient": ["three.module.js"], "breathe": { "js/world.js": { "top": true, "deep": ["buildTown"], "copy": { "seal": "sealInTurns" } }, "js/view.js": { "gens": ["createView"] } } }
```

- `top`: what runs when the file is loaded asks. The file becomes one that others wait for (top-level `await`).
- `deep`: functions that only this file calls while loading. They ask too, and whoever calls them in this file waits. Refused if anybody else calls them.
- `copy`: a second, asking version under a new name, of a function that others also call.
- `gens`: generators that already say `yield`: they say it more often.

It can't turn a chain of functions across several files into ones that wait. There write `async`, `await` and the two questions yourself, with `patch.json` or in your source. In most games this is the largest part of the work.
