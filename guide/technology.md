# Does your technology fit?

"Tried" means that somebody walked in and home with it. "Not tried" means just that: it may work, and you'd be the first.

| | |
|---|---|
| **three.js** | Tried: r180, r187, r188. Only these are known to `patient`; it recognises any other whose inside is the same and otherwise leaves it alone, and then the picture stops while shaders are built. three.js has to be a file of its own, not shortened: `guide/files-and-addresses.md`. Older than r180: not tried |
| **WebGL** | WebGL2 supports the walk-through gate. WebGL1 lacks the depth integration. |
| **WebGPU** | Tested with Three.js r187 on Chromium. Use HTTPS or localhost. Set `"renderer": "webgpu"` in game.json for games that require it. Await renderer initialization before joining, draw synchronously between `verse.lens` and `verse.unlens`, and provide scene depth for a 3D gate. See `guide/post-processing.md`. The city still uses WebGL2. The GameKit avatar keeps its colours and skeletal animation. GLSL effects such as fur shells, neon halos and ink outlines are omitted with the WebGPU module. |
| **Canvas** | One, filling the frame. A second one lying over it (labels, map) counts as HUD |
| **Post-processing** | Tried with `EffectComposer` (bloom, tone mapping) in both browsers. It needs one more pass that puts the scene's depth onto the canvas: ready to copy in `guide/post-processing.md`. The passes themselves are add-ons of three.js and not in the kit: the same page says where from. Without that pass the way home stays invisible, or shines through your player. Passes that need the picture before (motion blur, TAA): not tried; the camera jumps at the line, so call their reset in `enter` |
| **WebAssembly** | Refused, including Wasm physics and Draco, Meshopt and KTX2/Basis Wasm decoders. Choose JavaScript physics such as cannon-es. Plain GLB is also outside the current package formats. Check the actual export with the importer before building an integration. Renaming files does not convert them. |
| **Workers** | Hosted community games cannot start Web Workers, including module and blob workers. Split physics or generation into small steps on the main thread. Test your fallback in **Sandbox** even if the Worker constructor exists. The street runs custom hall drawings in its own isolated worker. |
| **Physics** | Only with the step from `requestAnimationFrame`, 0 to 0.05 s. For a fixed step keep an accumulator and at most three steps per picture. Until `enter` the player's body rests; in `enter` put the body, not only the mesh, to `at` |
| **Pointer lock** | The 3D player delegates pointer lock. Request it from a click inside the game. Handle thrown errors, rejected promises and `pointerlockerror`. Support drag and keys when capture fails and call `document.exitPointerLock?.()` in `leave`. Test mouse turning in **Sandbox** on a focused desktop and touch steering on a phone. |
| **Large models** | The import has no limit of its own; tried with 1,077 files and 383 MB. What hurts is the moment something goes to the graphics chip: one picture stands still for it. Send things there in small groups before `join`, and use `loader.loadAsync` with `await verse.turn()` between two models |
| **Large textures** | Decode them off the thread (`ImageBitmapLoader`; `GLTFLoader` does so by itself), then `renderer.initTexture(t)`, one per picture. 4096 x 4096 with mipmaps takes 85 MB in graphics memory, whatever the file weighs; on a phone take 2048 or less. Compressed textures (KTX2): the decoder is refused, see WebAssembly |
| **Memory on a phone** | No limit is known: no iPhone has been measured yet. The street and your game share what one page may have. The largest game so far holds 1,200 MB, page and graphics together, and that is too much. Less is better, and `memory` in `game.json` should be a measured number |
| **Loading time** | Any. It starts when the player walks towards your tower's door, and the hall grows until you are ready. Shorter is better all the same: tell how far you are (`guide/loading.md`). On the maker's own computer all files are there at once, so for a real player add the download |
| **Large worlds** | The mouth has to be one level place (`guide/both-ways.md`). If your world moves its origin, do so only while the player is far from the mouth, and let `where()` and `anchor()` answer in the same coordinates |


## Checking WebGPU

Run `bun test/webgpu.mjs` with Playwright Chromium installed and a WebGPU adapter available. This checks the gate against rendered pixels. For your own game, run `B=chromium SIZE=laptop bun tools/enter.mjs <id>`, then walk out through the gate and check the view from both sides. A game with a WebGL2 fallback should also be tested with WebGPU unavailable. Declaring a required renderer never converts a game or selects its fallback.
