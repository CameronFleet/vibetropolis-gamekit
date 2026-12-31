# Files and addresses

```
games/<id>/game.json    what it is (guide/manifest.md)
games/<id>/patch.json   the changes to the game's own files, as data
games/<id>/seam.json    which three.js files learn to wait for their shaders, which start-up functions learn to pause (guide/loading.md)
games/<id>/adapter.js   its side of the contract (guide/a-visit.md)
games/<id>/hall.js      your own things in the hall, if you want any (HALL.md)
games/<id>/add/         new files for the game, if it needs any
games/<id>/proof/       pictures and numbers of your tests, if you want to hand them in
site/games/<id>/        the result, made by tools/game.mjs. Never edit it
```

Nothing else may lie in `games/<id>/`, apart from licence files: the import stops at "games/<id>/ has a file nobody asked for". Put your own tests into `tests/` and your notes beside this folder.

## Three ways to change the game

| | For | How |
|---|---|---|
| **In your own source** | You can edit and build the game | Put the calls in the source with a guard, `window.verse?.lens(camera, [hero])`, so that it still runs alone. Build it, and hand in the finished folder. `patch.json` then only has the addresses |
| **`patch.json`** | Finished files, or a game you'd rather not touch | Exact words and what replaces them. Below |
| **`port.mjs`** | Only games of our own | Code instead of data. Anyone else's is refused, because we never run a stranger's code |

A game that needs packages or a bundler is built by you, before the import. We take only finished folders with an `index.html`: no symbolic links, and no names that begin with a dot, such as `node_modules/.package-lock.json`. Best hand in a folder with only the files the game loads; otherwise name the others under `skip`.

**`patch.json`**, all of it:
```
{ "format": 1,
  "skip": ["maps", "readme.txt"],                                  leave these files or folders out
  "add": [{ "file": "seam.js", "from": "seam.js" }],               a new file, taken from games/<id>/add/
  "changes": [{ "file": "game.js", "find": "exact words", "put": "new words", "times": 1, "why": "for whoever reads it" }] }
```
- **`skip`** takes names with a dot in front too (`.gitignore`). What it names is left out everywhere: import, review and store.
- `find` is plain text, never a pattern, and has to be there exactly `times` times (1 if left out). Otherwise the import stops and says which. So a new version of the game either fits or tells you.
- `"find": ""` puts the text in front of the file. New lines are `\n`, as always in JSON.
- Several changes to one file are made one after the other, in the order of the list.
- `{{base}}` stands for `games/<id>/`, where the files lie seen from the page. `{{build}}` stands for the one folder inside `b/`, if the game has one.

## Addresses

The page is put into a frame of the street's page, so **every address the page or a script gives as text starts at the street, not at your folder**. Put `{{base}}` in front of each: `src` and `href` in `index.html`, the import map, and in scripts `fetch('level.json')`, `loader.load('tree.webp')`, `img.src = 'a.png'`.

These stay as they are: `import './b.js'` inside a `.js` file, `new URL('a.png', import.meta.url)`, and `url()` in a `.css` file. A `<base>` tag is refused.

After the changes the import looks for addresses that still lack it and prints them with `CAREFUL`. It finds the usual ways to write one, not an address that is put together while the game runs. A file that isn't found stands in the output of `enter.mjs` as `404`.

`index.html` needs `<head>` and `</body>` written out: the kit puts its library first in the one and your adapter last in the other.

## three.js as a file of its own

Keep the original readable files and the Three.js licence in the build. Use one release for every module and add-on.

### WebGLRenderer

The kit can patch this renderer to wait for its shaders (`guide/loading.md`). If your game imports `three` by name:

1. Copy `three.module.js` and `three.core.js` from `node_modules/three/build/` into your folder, side by side. Not the `.min.js` files.
2. Copy the add-ons you use from `node_modules/three/examples/jsm/` into a folder `jsm/`, with the same folders inside (`jsm/postprocessing/Pass.js`). Add-ons import each other: follow their imports.
3. Say where they are, before the first module script:
```html
<script type="importmap">{"imports":{"three":"./three.module.js","three/addons/":"./jsm/"}}</script>
```
4. In `patch.json` put `{{base}}` into both addresses: `"./{{base}}three.module.js"`, `"./{{base}}jsm/"`.
5. In `seam.json`: `{ "patient": ["three.module.js"] }`.

### WebGPURenderer and TSL

For r187, copy `three.webgpu.js`, `three.core.js` and `three.tsl.js` from `node_modules/three/build/` side by side. For r188 also copy `three.nodes.js`. Keep the file names intact because Three.js resolves its internal imports by relative path. Copy any add-ons you use as for WebGL.

Map `three` and `three/webgpu` to the same renderer so the game and its add-ons share one Three.js instance. Put this before the first module script in `index.html` and omit the add-ons entry if unused.

```html
<script type="importmap">
{
  "imports": {
    "three": "./three.webgpu.js",
    "three/webgpu": "./three.webgpu.js",
    "three/tsl": "./three.tsl.js",
    "three/addons/": "./jsm/"
  }
}
</script>
```

In `patch.json`, update the addresses in the import map. Adjust the counts to your page.

```json
{
  "format": 1,
  "changes": [
    { "file": "index.html", "find": "./three.webgpu.js", "put": "./{{base}}three.webgpu.js", "times": 2 },
    { "file": "index.html", "find": "./three.tsl.js", "put": "./{{base}}three.tsl.js" },
    { "file": "index.html", "find": "./jsm/", "put": "./{{base}}jsm/" }
  ]
}
```

If the game requires WebGPU, set `"renderer": "webgpu"` in `game.json`. Omit `patient` for this renderer and warm its pipelines as described in `guide/loading.md`. For custom WGSL, use readable template literals in JavaScript or load a local `.txt` file. See `guide/post-processing.md` for supplying scene depth.

### With a bundler

Keep Three.js and its add-ons external so the import map resolves them. Use `bun build src/main.js --external three --outdir dist`. For Vite, try `base: './'` and `build: { minify: false, rollupOptions: { external: [/^three/] } }`. The review blocks minified code.

bun and others read the `tsconfig.json` or `jsconfig.json` of the folders above yours, and may put another three.js into your bundle than the one you installed. An empty `tsconfig.json` (`{}`) beside your sources stops that.
