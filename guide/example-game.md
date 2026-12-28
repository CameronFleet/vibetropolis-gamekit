# The example: the game as it came

"Coin Field": one canvas, a red capsule, some coins, a stick for the thumb. It lies in `example/coinfield/`. What brings it in: `guide/example.md`.

`index.html`
```html
<!doctype html><html><head><meta charset="utf-8"><title>Coin Field</title>
<style>body{margin:0;overflow:hidden}canvas{display:block;width:100vw;height:100vh}#hud{position:fixed;top:12px;right:16px;font:600 18px system-ui;color:#fff}
#stick{position:fixed;left:24px;bottom:32px;width:112px;height:112px;border-radius:50%;background:#fff3;border:2px solid #fff8;touch-action:none}@media (pointer:fine){#stick{display:none}}</style>
<script type="importmap">{"imports":{"three":"./three.module.js"}}</script></head>
<body><canvas id="view"></canvas><div id="hud"></div><div id="stick"></div><script type="module" src="game.js"></script></body></html>
```
`game.js`
```js
import * as THREE from 'three';
const canvas = document.querySelector('#view'), hud = document.querySelector('#hud'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, .1, 400), hero = new THREE.Group(), keys = {}, coins = [];
const state = { coins: Number(localStorage.getItem('coins')) || 0, seconds: 0, playing: true };
const thing = (geometry, color) => new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color }));
const ground = thing(new THREE.PlaneGeometry(400, 400), 0x7fae5a); ground.rotation.x = -Math.PI / 2;
const body = thing(new THREE.CapsuleGeometry(.4, 1), 0xcc4444); body.position.y = .9; hero.add(body);
scene.background = new THREE.Color(0x87b7e8); scene.add(new THREE.HemisphereLight(0xffffff, 0x556644, 3), ground, hero);
for (let i = 0; i < 40; i++) { const c = thing(new THREE.SphereGeometry(.3), 0xf2c230); c.position.set(Math.sin(i * 2.4) * (6 + i), .6, Math.cos(i * 2.4) * (6 + i)); scene.add(c); coins.push(c); }
onkeydown = e => keys[e.key] = 1; onkeyup = e => keys[e.key] = 0;
const stick = document.querySelector('#stick'), push = (x, y) => { keys.ArrowUp = Math.max(0, y); keys.ArrowLeft = Math.max(0, -x); keys.ArrowRight = Math.max(0, x); };
const thumb = e => { const r = stick.getBoundingClientRect(), to = v => Math.max(-1, Math.min(1, v * 2)); push(to((e.clientX - r.x) / r.width - .5), to(.5 - (e.clientY - r.y) / r.height)); };
stick.onpointerdown = e => { stick.setPointerCapture(e.pointerId); thumb(e); }; stick.onpointermove = e => { if (stick.hasPointerCapture(e.pointerId)) thumb(e); }; stick.onpointerup = stick.onpointercancel = () => push(0, 0);
const save = () => localStorage.setItem('coins', state.coins);
let last = 0;
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000); last = t;
  if (state.playing) {
    state.seconds += dt; hero.rotation.y += ((keys.ArrowLeft || 0) - (keys.ArrowRight || 0)) * 2.5 * dt; hero.translateZ((keys.ArrowUp || 0) * 6 * dt);
    for (const c of coins) if (c.visible && c.position.distanceTo(hero.position) < 1.2) { c.visible = false; state.coins++; save(); }
  }
  hud.textContent = state.coins + ' coins';
  const w = innerWidth, h = innerHeight; if (canvas.width !== w || canvas.height !== h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  camera.position.set(0, 3, -7).applyQuaternion(hero.quaternion).add(hero.position); camera.lookAt(hero.position.x, 1.2, hero.position.z);
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);
```
