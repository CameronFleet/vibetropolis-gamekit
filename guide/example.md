# The example: what the agent writes

For the game in `guide/example-game.md`. These files lie in `games/coinfield/`; start from copies of them.

`games/coinfield/game.json`
```json
{ "id": "coinfield", "name": "Coin Field", "maker": "Example", "canvas": "#view",
  "players": {},
  "skill": "adventure",
  "resumePosition": true,
  "keepsakes": [
    {"id": "cap", "name": "Field cap", "slot": "hat", "colour": "#ffd24f", "price": 25,
     "art": [
       {"shape":"loft","mat":"cloth","colour":"#ffd24f","rings":[[0,15,15],[7,15,15],[12,13,13],[15,8,8],[16,0,0]],"seg":32,"smooth":3},
       {"shape":"loft","mat":"leather","colour":"#774529","rings":[[1,15.4,15.4],[5,15.4,15.4]],"seg":32},
       {"shape":"ball","mat":"cloth","colour":"#ffb435","at":[0,1,12],"size":[14,1,9],"seg":24},
       {"shape":"ball","mat":"metal","colour":"#fff4a0","at":[0,6,15],"size":[3,3,1]}
     ]}
  ],
  "kit": 1, "view": "3d", "kind": "open-world", "seconds": 1, "memory": 60, "licence": "MIT",
  "mouths": [{ "id": "street", "side": "south", "x": 0, "z": 0, "yaw": 0, "width": 14, "gate": { "width": 11, "spring": 2, "height": 7.5, "depth": 3 } }], "air": "#87b7e8",
  "controls": [{ "does": "Walk", "keys": ["↑"], "touch": "Stick up" }, { "does": "Turn", "keys": ["←", "→"], "touch": "Stick left, right" }],
  "tower": { "shape": "slab", "height": "middle", "size": [32, 13], "material": "tile", "trim": "metal", "colours": ["#1f6f78", "#e0a83a", "#f3e2b0"], "light": "#ffd24f",
    "windows": { "shape": "square", "bay": 2.2, "size": 0.5, "lit": 0.35, "colour": "#ffe2a0" }, "crown": "ring", "sign": { "made": "painted", "letters": "block", "colour": "#fff1cf", "ground": "#14505a", "outline": "lamps", "at": "street" }, "entrance": { "frame": "canopy" },
    "ornaments": [{ "kind": "coins", "wide": 5, "rows": 6, "size": 2.1 }, { "kind": "lanterns", "gap": 6 }, { "kind": "fins", "on": "foot", "gap": 4 }] } }
```
`games/coinfield/patch.json`
```json
{ "format": 1,
  "changes": [
    { "file": "index.html", "find": "\"./three.module.js\"", "put": "\"./{{base}}three.module.js\"", "why": "the page is put into a frame of the street's page, so its addresses start there" },
    { "file": "index.html", "find": "src=\"game.js\"", "put": "src=\"{{base}}game.js\"", "why": "the same. Imports inside .js files stay as they are" },
    { "file": "game.js", "find": "localStorage.getItem('coins')", "put": "(await verse.load())?.data?.coins", "why": "the hosted frame cannot read browser storage" },
    { "file": "game.js", "find": "localStorage.setItem('coins', state.coins)", "put": "verse.save({ coins: state.coins }).catch(e => console.warn('Coin Field save', e.code))", "why": "keep the coin count in the player save" },
    { "file": "game.js", "find": "keys.ArrowUp = Math.max(0, y)", "put": "keys.ArrowUp = y", "why": "support walking back out with the stick" },
    { "file": "game.js", "find": "Math.min(.05, (t - last) / 1000)", "put": "Math.max(0, Math.min(.05, (t - last) / 1000))", "why": "a step is never below 0" },
    { "file": "game.js", "find": "  renderer.render(scene, camera);", "put": "  verse.lens(camera, [hero]); renderer.render(scene, camera); verse.unlens();" },
    { "file": "game.js", "find": "\nrequestAnimationFrame(frame);", "put": "\nverse.inside = { THREE, scene, hero, push, state, save };\nrequestAnimationFrame(frame);" }
  ] }
```
`games/coinfield/seam.json`
```json
{ "patient": ["three.module.js"] }
```
`games/coinfield/adapter.js`
```js
import { avatar } from '../avatar.js';
const V = window.verse, wait = f => new Promise(y => { const n = () => { const v = f(); v ? y(v) : setTimeout(n, 60); }; n(); });
const { THREE, scene, hero, push, state, save } = await wait(() => V.inside); state.playing = false; V.progress?.(.8);
// The player's own figure instead of the capsule. Made again when they become somebody else in the street (changed, below).
hero.traverse(o => o.geometry?.dispose());
hero.clear();
let player;
function figure() {
  player?.dispose();
  player = avatar(window.verse.body?.() ?? parent.verseBody());
  hero.add(player.g);
}
figure();
if (V.room) Object.assign(V.room, { THREE, scene, avatar });
// The gate the way home stands in: a wall with a round arch, exactly as wide, high and deep as `gate` in game.json says. The street shows in the arch and nowhere else.
const { width, spring, height, depth } = V.mouth.gate, w = width / 2, out = w + 2, wall = new THREE.Shape();
wall.moveTo(-w, 0).lineTo(-w, spring).absarc(0, spring, w, Math.PI, 0, true).lineTo(w, 0).lineTo(out, 0).lineTo(out, height + 1.5).lineTo(-out, height + 1.5).lineTo(-out, 0);
const gate = new THREE.Mesh(new THREE.ExtrudeGeometry(wall, { depth, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, -depth / 2), new THREE.MeshLambertMaterial({ color: 0xd8b36a })); gate.visible = false; scene.add(gate);
// Its two piers are solid: whoever comes from the front or the back stops before them, whoever is under the arch glides along them.
const solid = (now, before) => {
  const p = gate.worldToLocal(now.clone()), q = gate.worldToLocal(before.clone()), deep = depth / 2 + .4, side = Math.abs(p.x); if (!gate.visible || Math.abs(p.z) >= deep || side <= w - .4 || side >= out + .4) return;
  if (Math.abs(q.z) >= deep) p.z = Math.sign(q.z) * deep; else p.x = Math.sign(p.x) * (Math.abs(q.x) > w + 1 ? out + .4 : w - .4); now.copy(gate.localToWorld(p));
};
// Use distance after collision so the feet stop when the walker meets a wall.
let last;
const was = hero.position.clone();
function walk(now) {
  requestAnimationFrame(walk);
  const dt = last === undefined ? 0 : Math.min(.05, (now - last) / 1000);
  last = now;
  solid(hero.position, was);
  const d = was.distanceTo(hero.position);
  was.copy(hero.position);
  player.update(dt, dt > 0 && d < .5 ? d / dt : 0);
}
requestAnimationFrame(walk);
V.join({
  anchor: () => ({ x: V.mouth.x, y: 0, z: V.mouth.z, yaw: V.mouth.yaw }),   // the mouth: `mouths` in game.json
  enter(me, mouth, at) {
    // On a return, check the saved spot against the 400 by 400 field.
    if (at) {
      const p = at.resume && Math.max(Math.abs(at.x), Math.abs(at.z)) >= 200 ? V.mouth : at;
      hero.position.set(p.x, 0, p.z);
      hero.rotation.y = p.yaw;
      was.copy(hero.position);
    }
    document.title = me.name || 'Coin Field';
    state.playing = true;
  },
  changed: figure,   // another character, chosen in the street while this game waits
  home(way) { gate.visible = !!way; if (way) { gate.position.set(way.x, 0, way.z); gate.rotation.y = V.mouth.yaw; gate.updateMatrixWorld(); } },   // said once, before anybody sees the first picture
  where: () => ({ x: hero.position.x, y: 0, z: hero.position.z, yaw: hero.rotation.y }),   // with this one can walk out again
  steer: push,   // whoever walks in goes on walking, with the thumb or key they came with
  pause(on) { state.playing = !on; },
  checkpoint: save,
  leave() { state.playing = false; push(0, 0); save(); return this.stats(); },
  stats: () => ({ minutes: Math.round(state.seconds / 60), coins: state.coins }),
});
```

## Two games that are in

These are the changes they needed, so expect about the same:

- **A large released game** (1,077 files): addresses; `location.reload()` to `verse.reload()`; `verse.inside`; `lens` and `unlens` around the picture; drawing also behind its title page while `verse.view` is set; loading in 12 ms slices; the hero's body swapped for the player's, with the game's helmets and cloaks still worn over it. Its adapter has 19 lines.
- **A small island** (three.js and a bundler): built first, then the same list; a state "alive, but nobody is in yet"; sound resumed at each touch; a tally of minutes, because it has no saves; the first drawing spread over many pictures.
