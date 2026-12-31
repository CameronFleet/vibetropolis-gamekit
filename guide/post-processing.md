# Post-processing

**three's add-ons aren't in the kit** (`FullScreenQuad`, `TexturePass`, `EffectComposer` and so on). Take them from `examples/jsm/` of the npm package `three`, in the very version your game has (the example has r187, `three@0.187`), put them beside your game's files and make their imports point at your one three.js.

## WebGPU gates

The gate uses the depth of the scene to keep foreground objects visible. Give `verse.unlens` the raw `GPUTexture` that holds that depth, even when a final full-screen pass draws the colour. GameKit reads the depth on the GPU and cuts the opening into the current canvas texture. Keep the entire draw synchronous, including `unlens`.

Initialize the renderer before joining as described in [loading](loading.md). A WebGPU-only game should stop loading and call `verse.fail` if Three.js falls back to its WebGL backend. Set the camera coordinate system before the first `verse.lens` so Three.js keeps the gate's oblique projection.

```js
// Once, after await renderer.init()
if (!renderer.backend.isWebGPUBackend) throw Error('This game requires WebGPU');
camera.coordinateSystem = renderer.coordinateSystem;
camera.updateProjectionMatrix();
```

### Explicit scene target

For Three.js r187, attach a depth texture to a full-size scene target. Resize it with the canvas in drawing-buffer pixels. The quad below is a simple colour pass. Replace it with your own post-processing chain as needed.

```js
const main = new THREE.RenderTarget(4, 4, {
  depthTexture: new THREE.DepthTexture(4, 4), samples: 4,
});
const quad = new THREE.QuadMesh(new THREE.MeshBasicMaterial({ map: main.texture }));

function draw() {
  main.setSize(renderer.domElement.width, renderer.domElement.height);
  verse.lens(camera, [hero]);
  renderer.setRenderTarget(main);
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  quad.render(renderer);
  verse.unlens(renderer.backend.get(main.depthTexture).texture);
}
```

### Direct scene rendering

With r187's default sRGB output, Three renders the scene to an internal target first. These private fields may change between versions. Use the explicit target above when changing versions or output settings.

```js
verse.lens(camera, [hero]);
renderer.render(scene, camera);
const target = renderer._getFrameBufferTarget();
const depth = renderer._textures.get(target).depthTexture;
verse.unlens(renderer.backend.get(depth).texture);
```

Both paths use a full-size 2D, single-layer depth texture with `GPUTextureUsage.TEXTURE_BINDING`, 1 or 4 samples and conventional depth in [0, 1]. Keep the depth stored through the last pass. Reversed and logarithmic depth and effects that move pixels without moving depth are unsupported. With a custom renderer, configure the canvas for premultiplied alpha and pass the matching raw scene depth to `unlens`. Run `bun test/webgpu.mjs` on a WebGPU-capable Chromium system to check the arch, floor, resize and foreground occlusion.

## WebGL2 canvas depth

The street's part of the picture is cut out of yours by depth. After bloom, a film pass or any full-screen pass the canvas has none or a wrong one, and on the way home the street is missing from the opening, or shines through whatever stands before it, your player too. So draw the scene into a target of your own that keeps its depth, let the passes start from its picture, and put the depth onto the canvas last. This is the whole of it, tried with r188 and bloom in both browsers:
```js
const main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4) });   // main.setSize(w, h) wherever you call composer.setSize, in pixels
composer.addPass(new TexturePass(main.texture));   // in place of RenderPass; then bloom, OutputPass and the others as before
const depth = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { t: { value: main.depthTexture } }, colorWrite: false, depthFunc: THREE.AlwaysDepth,   // FullScreenQuad: three/addons/postprocessing/Pass.js
  vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: 'uniform sampler2D t; varying vec2 u; void main() { gl_FragColor = vec4(1.); gl_FragDepth = texture2D(t, u).r; }' }));
// each picture
verse.lens(camera, [hero]);
renderer.setRenderTarget(main); renderer.render(scene, camera); renderer.setRenderTarget(null); composer.render();
if (verse.view) { renderer.autoClear = false; depth.render(renderer); renderer.autoClear = true; }
verse.unlens();   // after the last pass, never before: the opening is cut here
```
Passes that need depth or normals of their own (GTAO, SSR) go on drawing the scene themselves, between `lens` and `unlens`. A logarithmic depth buffer: not tried, and don't expect it to work; the cut reckons with an ordinary one.

## WebGL2 passes and distances worked out from depth

Fog, water, outlines, trees drawn as cards, a renderer of your own. While the street looks in, `verse.lens` gives your camera a projection that begins at the mouth, aslant: `camera.near` and `far` say nothing about it, and a pass that works out distances from them gets wrong ones. Then let your passes draw with an ordinary projection of your own, cut off yourself what lies before the mouth, and convert the depth at the end:
```js
const own = new THREE.PerspectiveCamera(), cut = new THREE.Plane(), P = new THREE.Matrix4(); renderer.clippingPlanes = [cut];   // always there: another number of planes would build every shader anew
verse.lens(camera, [hero]);
own.copy(camera, false); own.updateProjectionMatrix(); own.matrixWorld.copy(camera.matrixWorld); own.matrixWorldInverse.copy(camera.matrixWorldInverse); own.matrixAutoUpdate = own.matrixWorldAutoUpdate = false;
const e = camera.projectionMatrix.elements;   // where the lent picture begins, as a plane of the world; without the street it is the ordinary near plane
cut.setComponents(e[3] + e[2], e[7] + e[6], e[11] + e[10], e[15] + e[14]).normalize().applyMatrix4(camera.matrixWorld);
// ... all your passes, with `own` ...
P.multiplyMatrices(camera.projectionMatrix, own.projectionMatrixInverse);   // for the last pass, as `again`
verse.unlens();
```
In the pass that puts the depth onto the canvas (above), instead of the last line of its shader:
```glsl
float d = texture2D(t, u).r; vec4 p = again * vec4(vec3(u, d) * 2. - 1., 1.);
gl_FragDepth = d >= 1. ? 1. : clamp(p.z / p.w * .5 + .5, 0., 1.);
```
- The cut has to happen before a thing writes its depth. A tree before the mouth that is only left out afterwards has already hidden the sky behind it, and its black outline stays. three's own materials do it by themselves; a `ShaderMaterial` needs `clipping: true` and three's `clipping_planes` chunks, or a line of its own: `if (dot(world, cut.xyz) + cut.w < 0.) discard;`.
- Everything has to use it: ground, trees, props and their depth passes, but not shadow maps.
- A pass that is drawn only once (a baked texture, a stamp on a window) may have been left out while its shader wasn't ready. Draw it, wait for one picture, look at `verse.skipped`, and draw it again until that is 0.
- Look at `shots/enter-before20.png` to `enter-before2.5.png` for black edges. No test finds them.

The sums are tried, and the way as such in a game with its own renderer. These very lines are not tried in a browser yet.


## Check the return view

Look back from near the door and well inside the game, straight on and obliquely. Walk backwards, reverse immediately and cross each edge with the foreground model visible. Compare frames on both sides at player height. A pale rectangle cutting through a weapon can mean a later pass erased the depth the portal needs.

With conventional WebGL depth, try reserving a narrow near interval for the foreground and drawing the world in the remainder. Set the ranges before the respective draws with `gl.depthRange`. Preserve the world depth buffer, disable automatic clears between passes and restore the previous range and renderer state in `finally`. Check the target used by the compositor. Reversed depth and post-processing need their own mapping. Test the view again with effects enabled.
