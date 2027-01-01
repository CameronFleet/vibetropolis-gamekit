// 2D games: "view" in game.json, and the small front they stand in.   bun test test/front.test.mjs
import { test } from './plain.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LOT, TRIS, MACHINES, TOP, RIM, SHAPE, WALL, FIELDS, frontRules, frontOf } from '../front/format.js';
import { shape } from '../front/shape.js';
import { gameRules } from '../tools/rules.mjs';
import { tryBuilding } from '../tools/building.mjs';
import { answers } from '../tools/lacks.mjs';
import { lots } from '../tools/register.mjs';
import { order } from '../tower/plots.js';
import { types } from './contract.mjs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), G = JSON.parse(read('games/moth-minute/game.json')), C = JSON.parse(read('games/coinfield/game.json')), least = { id: 'x', name: 'X', maker: 'Y', view: '2d', skill: 'agility' }, bad = g => gameRules(g).bad;
test('view must be there and fit the camera, and one sentence says what to write', () => {
  const { view, ...none } = C;
  for (const [g, says] of [
    [none, /^"view" is missing: write "view": "3d" if .+, "view": "2d" if .+$/],
    [{ ...C, view: '3D' }, /^"view" is "3D": write "view": "3d" if/],
    [{ ...C, camera: 'plane' }, /^"view" is "3d", but "camera" is "plane": write "view": "2d", or take "camera" out$/],
    [{ ...least, camera: 'lens' }, /^"view" is "2d", but "camera" is "lens": write "view": "3d", or take "camera" out$/],
    [{ ...least, camera: 'side' }, /take "camera" out, it follows from "view"$/],
    [{ ...least, tower: C.tower, mouths: C.mouths }, /^"view" is "2d", but "tower", "mouths" belong to a game one walks into/],
    [{ ...C, front: {} }, /^"view" is "3d", but "front" belongs to a 2D game/],
  ]) { assert.equal(bad(g).length, 1, JSON.stringify(bad(g))); assert.match(bad(g)[0], says); }
  assert.deepEqual(bad({ ...C, camera: 'lens' }), []);
});
test('a flat game with a name, maker and skill gets a default front', async () => {
  assert.deepEqual(gameRules(least).bad, []);
  assert.ok(!gameRules(least).say.some(t => /tower|mouths/.test(t)));
  assert.deepEqual((await tryBuilding(least)).bad, []);
  assert.deepEqual(gameRules(G), { bad: [], say: [] });
  for (const id of ['a', 'bb', 'ccc', 'd4', 'e55', 'f']) assert.deepEqual(frontRules((({ name, maker, ...f }) => f)(frontOf({ ...least, id }))), []);
});
test('a slip in "front" is named', () => {
  for (const [f, says] of [[{ colour: '#fff' }, /^front\.colour is unknown/], [{ top: 'roof' }, /one of marquee, awning, sign/], [{ light: '#222222' }, /bright enough/], [{ word: 'TWO WORDS' }, /one word/], [{ colours: ['red'] }, /2 or 3 colours/], [[], /must be/]]) assert.match(frontRules(f)[0], says);
  assert.deepEqual([...types(read('api.d.ts')).Front.keys()].sort(), [...FIELDS].sort());
});
test('each machine has its own controls and fits the same permanent lot', () => {
  const lot = { width: 7.75, depth: 8 };
  const variants = MACHINES.map(machine => {
    const front = { machine, screen: 'square' };
    assert.deepEqual(bad({ ...least, front, ...(machine==='couch'?{players:{room:4},couch:{mode:'custom',minPlayers:2}}:{}) }), []);
    const s = shape(frontOf({ ...least, front }), lot);
    assert.ok(s.tris < TRIS && s.high <= LOT.high);
    return s;
  });
  assert.equal(new Set(variants.map(s => JSON.stringify(s.position))).size, MACHINES.length);
  assert.equal(new Set(variants.map(s => JSON.stringify(s.screen))).size, 1);
  assert.match(frontRules({machine:'unknown'})[0], /front.machine/);
});
test('every front stays in its lot, is low, light, and hides nothing of its screen', () => {
  for (const top of TOP) for (const frame of RIM) for (const screen of Object.keys(SHAPE)) for (const width of [LOT.least, 8, 12]) {
    const s = shape(frontOf({ ...least, front: { top, frame, screen, material: WALL[0] } }), { width, depth: 8 }), q = s.screen, P = s.position;
    assert.ok(s.tris <= TRIS && s.high <= LOT.high);
    // the camera's places to play: a wide window, and an upright phone far back
    const eyes = [[1.6, 42], [0.46, 58]].map(([a, fov]) => { const h = Math.tan((fov * Math.PI) / 360); return q.z + Math.max(q.h / 2 / h, q.w / 2 / (h * a)); });
    for (let i = 0; i < P.length; i += 3) {
      const [x, y, z] = [P[i], P[i + 1], P[i + 2]];
      assert.ok(Math.abs(x) <= Math.min(8, width) / 2 + 1e-6 && Math.abs(z) <= 4 + 1e-6 && y >= 0, `${top} ${x} ${y} ${z}`);
      for (const e of eyes) if (z > q.z + 0.01 && z < e) { const t = (e - z) / (e - q.z); assert.ok(Math.abs(x) >= (q.w / 2) * t - 1e-6 || Math.abs(y - q.y) >= (q.h / 2) * t - 1e-6, `${top} ${frame} ${screen}: ${x} ${y} ${z} stands before the screen`); }
    }
  }
});
test('the street asks a 2D game for less', () => {
  const s = 'window.verse.join({ enter() { }, leave() { } });';
  assert.deepEqual(answers(s, true), []);
  assert.ok(answers(s).length > 2);
  assert.deepEqual(answers(read('games/moth-minute/adapter.js'), true), []);
  assert.match(answers('verse.join({ enter() { } });', true)[0].why, /has no leave/);
});
test('the example is small', () => assert.ok(['index.html', 'game.js'].reduce((n, f) => n + read('example/moth-minute/' + f).length, 0) < 8192));
test('in the practice street the fronts stand side by side, never on a tower\'s plot', () => {
  const taken = [order()[0].key], L = lots(6, taken);
  assert.equal(new Set(L.map(l => l.at.join())).size, 6);
  for (const [i, a] of L.entries()) { assert.ok(!taken.includes(a.key)); for (const b of L.slice(i + 1)) assert.ok(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) >= 8); }
});
test('illustrated cabinets keep a live screen clear and reject malformed panels',()=>{
  const art=G.front.art;
  assert.deepEqual(frontRules({art}),[]);
  for(const bad of [{side:[[1]]},{apron:null},{fins:[['#ffae12',1,.3,35,0,78,0,36,122]]},{crown:Array(81).fill(art.crown[0])}])
    assert.ok(frontRules({art:{...art,...bad}}).length);
  for(const width of [.84,1.42]){
    const S=shape(frontOf(G),{width,depth:.84}),q=S.screen;
    assert.ok(S.wide<=width && S.tris<=TRIS);
    for(let i=0;i<S.position.length;i+=3){
      const [x,y,z]=S.position.slice(i,i+3);
      assert.ok(Math.abs(x)<=width/2 && Math.abs(z)<=.42 && y>=0);
      assert.ok(z<=q.z || Math.abs(x)>=q.w/2 || Math.abs(y-q.y)>=q.h/2);
    }
  }
});
test('couch games opt in, decorate both parts and keep decks bounded', async () => {
  const { BEZELS, SOFAS, consoleDesign } = await import('../front/couch.js');
  const g = { ...least, players:{ room:4 }, front:{ machine:'couch' } };
  const valid = { mode:'draw', minPlayers:2, cards:['moon','raccoon'] };
  const errors = couch => bad({ ...g, couch });
  for (const bezel of BEZELS) for (const sofa of SOFAS) {
    const design = { bezel, sofa, fabric:'#8855cc', accent:'#fffabc' };
    assert.deepEqual(errors({ ...valid, design }), []);
    assert.equal(consoleDesign('draw', design).sofa, sofa);
  }
  for (const design of [null, {bezel:'hologram'}, {sofa:7}, {accent:'red'}, {script:'foo'}])
    assert.ok(errors({ ...valid, design }).length);
  for (const couch of [undefined, {...valid,minPlayers:8}, {...valid,mode:'bluff'},
      {...valid,mode:'custom'}, {...valid,cards:['a', '<tag>']}, {...valid,cards:Array(65).fill('a')}])
    assert.ok(errors(couch).length);
  assert.deepEqual(errors({mode:'dial',minPlayers:2,cards:[['Hot','Cold'],['Short','Tall']]}),[]);
  assert.deepEqual(errors({mode:'estimate',minPlayers:3,cards:[['One plus one?',2],['Two plus two?',4]]}),[]);
  assert.ok(bad({...g,players:{room:8},couch:valid}).length);
});

test('each Party Games set fits a bay and supports four seated avatars', async () => {
  const { THREE: T } = await import('../tools/three.mjs');
  const { consoleDesign, seatX, CAPACITY } = await import('../front/couch.js');
  const { consoleGeometry } = await import('../front/console.js');
  assert.equal(CAPACITY, 4);
  for (const mode of ['draw', 'bluff', 'dial', 'estimate']) {
    const g = consoleGeometry(T, consoleDesign(mode));
    for (const attr of Object.values(g.attributes)) assert.ok(attr.array.every(Number.isFinite), mode);
    assert.ok((g.index?.count ?? g.attributes.position.count) / 3 < 45000, mode);
    g.computeBoundingBox();
    const { min, max } = g.boundingBox;
    assert.ok(min.x >= -3.2 && max.x <= 3.2 && min.z >= -1.8 && max.z <= 1.8 && min.y >= 0 && max.y <= 4.85, mode);
    const mesh = new T.Mesh(g);
    for (let i = 0; i < CAPACITY; i++) {
      const ray = new T.Raycaster(new T.Vector3(seatX(i), 2, .91), new T.Vector3(0, -1, 0));
      const height = ray.intersectObject(mesh)[0]?.point.y;
      assert.ok(height >= .53 && height <= .65, mode + ' seat ' + i + ' height ' + height);
    }
  }
});
