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
