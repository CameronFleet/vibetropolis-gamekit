// What a stranger got wrong and nobody told him: every slip below has to be named, at the import, in build.sh and in the review.
import { test } from './plain.mjs'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { FIELDS, LISTED, PLANNED, near } from '../tools/fields.mjs'; import { gameRules, licenceRules } from '../tools/rules.mjs'; import { json, syntax } from '../tools/parse.mjs'; import { answers, keys, ANSWERS } from '../tools/lacks.mjs'; import { types } from './contract.mjs';
const K = new URL('..', import.meta.url).pathname, read = f => fs.readFileSync(K + f, 'utf8'), G = JSON.parse(read('games/coinfield/game.json')), AT = 'games/coinfield/';
// a bare copy of the kit, as a maker has it
const bare = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'gamekit-')) + '/'; for (const f of ['games', 'example', 'tools', 'tower', 'front', 'practice', 'build.sh', 'frame.js', 'package.json']) fs.cpSync(K + f, d + f, { recursive: true }); return d; };
const go = (d, ...c) => { const r = spawnSync(c[0], c.slice(1), { cwd: d, encoding: 'utf8', env: { ...process.env, PATH: path.dirname(process.execPath) + ':' + process.env.PATH } }); return { ...r, all: r.stdout + r.stderr }; }, take = d => go(d, 'bun', 'tools/game.mjs', 'coinfield', 'example/coinfield'), build = d => go(d, 'bash', 'build.sh'), review = d => go(d, 'bun', 'tools/review.mjs', 'coinfield', 'example/coinfield');
test('the list of fields is the one in api.d.ts, and so is what is only planned', () => {
  const D = read('api.d.ts'), T = types(D), same = (a, b, what) => assert.deepEqual([...a].sort(), [...b].sort(), what); same(FIELDS[''], T.Manifest.keys(), 'Manifest'); same([...FIELDS[''], ...LISTED], T.Listed.keys(), 'Listed'); same(FIELDS.hud, T.Hud.keys(), 'Hud'); same(FIELDS.hall, T.Hall.keys(), 'Hall'); same(FIELDS.plot, T.Plot.keys(), 'Plot');
  for (const k of T.Style.keys()) assert.ok(FIELDS.style.includes(k), k); same(FIELDS.mouths, new Set(['id', 'side', 'kind', ...T.Mouth.keys()]), 'Mouth'); same(ANSWERS, T.Game.keys(), 'Game'); same([...PLANNED, 'kit', 'kind', 'memory', 'source'], [...T.Manifest].filter(([, q]) => q.mark !== 'works').map(([k]) => k), 'planned');
  const inside = (at, text) => { const all = [...text.matchAll(/(\w+)\??:/g)].map(m => m[1]); for (const k of FIELDS[at]) assert.ok(all.includes(k), `${at}.${k}`); assert.ok(all.every(k => FIELDS[at].includes(k) || k === at.split('.').at(-1)), at); }; inside('hall.floor', T.Hall.get('floor').text); inside('way', T.Manifest.get('way').text); inside('screen', T.Manifest.get('screen').text);
  const L = read('HALL.md'); for (const [row, at] of [['light', 'hall.light'], ['sound', 'hall.sound']]) { const l = L.split('\n').find(l => l.startsWith(`| \`${row}\` |`)); for (const k of FIELDS[at]) assert.ok(l.includes('`' + k + '`'), k); } });
test('an unknown field is named, with the nearest right word; ours all pass; what is planned gets a "not yet"', () => {
  for (const [more, says] of [[{ huds: {} }, '"huds" is unknown: did you mean "hud"?'], [{ hud: { exept: '#s' } }, '"hud.exept" is unknown: did you mean "except"?'], [{ hall: { woood: [1, 1, 1] } }, '"hall.woood" is unknown: did you mean "wood"?'], [{ hall: { floor: { shad: 1 } } }, '"hall.floor.shad" is unknown: did you mean "shade"?'], [{ style: { grund: [1, 1, 1] } }, '"style.grund" is unknown: did you mean "ground"?'], [{ mouths: [{ ...G.mouths[0], widht: 14 }] }, '"mouths[0].widht" is unknown: did you mean "width"?'], [{ controls: [{ does: 'Go', keys: ['W'], tuch: 'x' }] }, '"controls", 1: unknown "tuch": did you mean "touch"?']]) assert.deepEqual(gameRules({ ...G, ...more }).bad, [says]);
  assert.match(gameRules({ ...G, spaceship: 1 }).bad[0], /^"spaceship" is unknown\. Known in game\.json: id, name/); assert.equal(near('constructor', FIELDS['']), ''); assert.deepEqual(gameRules(G), { bad: [], say: [] }); assert.deepEqual(gameRules([]).bad.length, 1);
  assert.match(gameRules({ ...G, picture: 'frames' }).say[0], /^"picture": not yet/); assert.deepEqual(gameRules({ ...G, picture: 'frames', servers: ['wss://a.example.com'], road: [] }).bad, []);
  assert.deepEqual(licenceRules([{ what: 'code', licence: 'MIT', by: 'A' }, { what: 'art', license: 'MIT', by: 'A' }]), ['"licences", 2: unknown "license": did you mean "licence"?']);
  const O = path.join(K, '../../games/'); if (fs.existsSync(O)) for (const id of fs.readdirSync(O)) if (fs.existsSync(`${O}${id}/game.json`)) assert.deepEqual(gameRules(JSON.parse(fs.readFileSync(`${O}${id}/game.json`, 'utf8')), true).bad, [], id); });
test('exactly one skill and up to five reviewed cosmetics, never a reward amount', () => {
  const errors = more => gameRules({ ...G, ...more }).bad;
  for (const skill of ['combat', 'intelligence', 'adventure', 'agility']) assert.deepEqual(errors({ skill }), []);
  for (const skill of [undefined, null, '', 'Agility', 'athletics', ['combat'], ['agility', 'combat']])
    assert.match(errors({ skill })[0], /"skill"/);
  const item = G.keepsakes[0], five = Array.from({ length: 5 }, (_, i) => ({ ...item, id: 'cap-' + i, limit: 1 }));
  for (const keepsakes of [undefined, [], five]) assert.deepEqual(errors({ keepsakes }), []);
  for (const keepsakes of [null, item, [null], [...five, item], [item, item]])
    assert.match(errors({ keepsakes })[0], /keepsakes/);
  for (const bad of [{ id: '../hat' }, { name: ' ' }, { name: '<hat>' }, { price: 0 }, { price: '25' },
      { slot: 'sword' }, { colour: 'red' }, { limit: 0 }, { limit: 1.5 }, { limit: 2 ** 53 }, { after: 10 }])
    assert.match(errors({ keepsakes: [{ ...item, ...bad }] })[0], /keepsakes/);
  for (const field of ['vtbits', 'xp', 'multiplier']) assert.match(errors({ [field]: 100 })[0], /unknown/);
});
test('keepsake models accept bounded parts and reject unknown fields or malformed curves', () => {
  const errors = art => gameRules({ ...G, keepsakes: [{ ...G.keepsakes[0], art }] }).bad;
  const base = { colour: '#fedcba', mat: 'metal' };
  const ball = { ...base, shape: 'ball', size: [2, 3, 1] };
  const tube = { ...base, shape: 'tube', path: [[0,0,1], [1,2,3]], r: [1, 0] };
  const plate = { ...base, shape: 'plate', outline: [[0,0],[1,0],[0,1]], thick: 1 };
  const box = { ...base, shape: 'box', size: [1,2,3], edge: .2, both: true };
  for (const art of [undefined, [ball, tube, plate, box, ...G.keepsakes[0].art], Array(120).fill(ball)])
    assert.deepEqual(errors(art), []);
  for (const art of [null, [], [null], Array(121).fill(ball), [{ ...ball, run: 'x' }], [{ ...ball, mat: 'glass' }],
    [{ ...ball, turn: [0,Infinity,0] }], [{ ...ball, size: [-1,1,1] }], [{ ...ball, seg: 49 }],
    [{ ...tube, r: [2] }], [{ ...tube, loop: true }], [{ ...tube, smooth: 6 }], [{ ...plate, thick: 0 }],
    [{ ...box, edge: -1 }], [{ ...ball, shape: 'toString' }], [{ ...base, shape: 'loft', rings: [[0,2],[1,3]] }]])
    assert.match(errors(art)[0], /keepsakes\[0\]\.art/);
});
test('who made the game must be there, and the line over the door only writes the name otherwise', () => {
  const says = o => gameRules({ ...G, ...o }).bad; for (const [o, re] of [[{ maker: undefined }, /^"maker" is missing: say who made the game/], [{ maker: ' ' }, /^"maker" is " ", but has to be the name/], [{ maker: 'x'.repeat(61) }, /1 to 60 signs/], [{ plate: 'Coin Meadow' }, /^"plate" is "Coin Meadow", but has to be the game's name, "Coin Field"/]]) { assert.equal(says(o).length, 1); assert.match(says(o)[0], re); }
  assert.deepEqual(says({ plate: 'COIN-Field', maker: 'Zoë 山田' }), []); });
test('build.sh goes by the rules of the import, with the same sentences', { timeout: 60000 }, () => {
  const d = bare(), write = o => fs.writeFileSync(d + AT + 'game.json', JSON.stringify({ ...G, ...o })); assert.equal(take(d).status, 0); let r = build(d); assert.equal(r.status, 0, r.all); assert.ok(!/CAREFUL|STOP/.test(r.all), r.all); const list = fs.readFileSync(d + 'site/games/list.json', 'utf8');
  for (const o of [{ tower: { ...G.tower, crown: 'hat' } }, { mouths: [{ ...G.mouths[0], gate: { ...G.mouths[0].gate, width: 8 } }] }, { controls: [{ does: 'Walk about in the whole field', keys: ['W'] }] }, { huds: {} }, { maker: undefined }, { way: { file: 'hall.js' } }]) { write(o); const a = take(d), b = build(d); assert.equal(a.status, 1); assert.equal(b.status, 1); assert.match(b.stderr, /^STOP: games\/coinfield\/game\.json\n  \S/); assert.equal(b.stderr, a.stderr); }
  write({}); r = build(d); assert.equal(r.status, 0, r.all); assert.equal(fs.readFileSync(d + 'site/games/list.json', 'utf8'), list); fs.rmSync(d, { recursive: true }); });
test('a script that can\'t be read stops the import and build.sh, and the review tells of it, with file and line', { timeout: 60000 }, () => {
  assert.equal(syntax('const a = await x;\nexport default h => { h.gate(() => { }); };'), null); for (const [s, line] of [['a = {\n  b: 1\n  c: 2 };', 3], ['let a;\nlet a;', 2], ['f(;', 1], ['x();\nreturn 1;', 2], ['x(() => {\n', 1]]) assert.equal(syntax(s)?.line, line, s);
  const d = bare(), A = read(AT + 'adapter.js'); assert.equal(take(d).status, 0); for (const [f, s, line] of [['adapter.js', A.replace('  pause(on)', '  pause(on))'), A.slice(0, A.indexOf('  pause(on)')).split('\n').length], ['hall.js', 'export default h => {\n  h.gate(() => { );\n};\n', 2]]) { fs.writeFileSync(d + AT + f, s); const says = new RegExp(`games/coinfield/${f.replace('.', '\\.')}:${line}: can't be read as a script`); for (const r of [take(d), build(d)]) { assert.equal(r.status, 1); assert.match(r.stderr, says); } const r = review(d); assert.match(r.stdout, /can't be read as a script, so it will never run/); assert.ok(r.stdout.includes(`games/coinfield/${f}:${line}`), r.stdout); fs.writeFileSync(d + AT + 'adapter.js', A); } fs.rmSync(d, { recursive: true }); });
test('what goes wrong only for players is told: answers, the street\'s camera, names of saves', { timeout: 60000 }, () => {
  const A = read(AT + 'adapter.js'), P = JSON.parse(read(AT + 'patch.json')), why = (s, f = answers) => f(s, 'coinfield').map(q => q.why.split(/[:(]/)[0].trim()); assert.deepEqual(answers(A), []); assert.deepEqual(why(A.replace('  steer: push,', '')), ['has no steer']); assert.match(answers(A.replace('  where:', '  whre:'))[0].why, /"whre": did you mean "where"\?/);
  assert.deepEqual(why('const g = { anchor() { return { x: 1, y: 2 }; }, enter: (a, b) => { a(b); }, async leave() { }, where };\ng.steer = () => { };\nwindow.verse.join(g);'), []); assert.deepEqual(why('verse.join({ ...rest, enter() { } }); const rest = { anchor, leave, where, steer };'), []); assert.deepEqual(why('go();'), ['never calls verse.join']); assert.equal(answers('verse.join({ stats() { return { where: 1 }; } });').length, 5);
  for (const [s, n] of [["localStorage.setItem('best', 1)", 1], ["localStorage.setItem('coinfield.best', 1); localStorage.getItem(`coinfield.${n}`)", 0], ["const KEY = 'save';\nlocalStorage.getItem(KEY); localStorage[KEY] = 1;", 1], ['localStorage.best = 1; localStorage.length; localStorage.key(0)', 1], ["const S = window.localStorage; S.getItem('a'); S.getItem(name)", 1], ["// localStorage.setItem('best', 1)", 0], ["localStorage.setItem('coinfields', 1)", 1]]) assert.equal(keys(s, 'coinfield').length, n, s);
  const d = bare(), both = [take, d => { assert.equal(take(d).status, 0); return build(d); }, review], seen = says => { for (const f of both) { const r = f(d); assert.match(r.all, says); if (f !== review) { assert.equal(r.status, 0, r.all); assert.match(r.stderr, /CAREFUL: /); } } }; { const r = review(d); assert.ok(!/without a prefix|called nowhere|has no \w+\(\)/.test(r.all), r.all); }
  const patch = L => fs.writeFileSync(d + AT + 'patch.json', JSON.stringify({ ...P, changes: L })); patch(P.changes.filter(c => !c.put.includes('verse.lens'))); seen(/verse\.lens and verse\.unlens are called nowhere/); patch(P.changes.filter(c => !c.find.includes('localStorage'))); assert.match(review(d).all, /keeps "coins" in localStorage without a prefix.*"coinfield\.coins"/); assert.match(take(d).all, /Prefixed localStorage keys/); assert.match(fs.readFileSync(d + 'site/games/coinfield/game.js', 'utf8'), /coinfield\.coins/); patch(P.changes); fs.writeFileSync(d + AT + 'adapter.js', A.replace('  where:', '  whre:')); seen(/did you mean "where"\?/); fs.rmSync(d, { recursive: true }); });
test('broken JSON: file and line', { timeout: 60000 }, () => {
  for (const [s, line, why] of [['{\n "a": 1\n "b": 2 }', 2, /comma/], ['{ "a": 1,\n}', 2, /comma too many/], ["{\n 'a': 1 }", 2, /double quotes/], ['{ "a": [1, 2,\n ] }', 2, /comma too many/], ['{ "a": 1 // x\n}', 1, /missing/], ['{\n"a": "x\n" }', 2, /never ends/], ['{ "a":\n', 2, /too early/], ['{}\n{}', 2, /after the end/], ['{ "a": 01 }', 1, /value/]]) assert.throws(() => json(s, 'x.json'), e => e.line === line && why.test(e.message) && e.message.startsWith(`x.json is not JSON, line ${line}: `), s);
  const d = bare(); assert.equal(take(d).status, 0); for (const f of ['game.json', 'patch.json']) { const was = read(AT + f), n = was.indexOf(',\n') + 1; fs.writeFileSync(d + AT + f, was.slice(0, n) + ',' + was.slice(n)); const line = was.slice(0, n).split('\n').length, says = new RegExp(`${f.replace('.', '\\.')} is not JSON, line ${line}: `); for (const r of [take(d), review(d), ...(f === 'game.json' ? [build(d)] : [])]) { assert.notEqual(r.status, 0); assert.match(r.all, says); } fs.writeFileSync(d + AT + f, was); } fs.rmSync(d, { recursive: true }); });
test('Coin Field makes its figure anew when the player becomes somebody else', async () => {
  const THREE = await import('../example/coinfield/three.module.js'), hero = new THREE.Group();
  let asked = 0, gone = 0, game;
  hero.add(new THREE.Mesh(new THREE.BoxGeometry()));
  const win = { verse: { room: {}, inside: { THREE, scene: new THREE.Scene(), hero, push() {}, state: {}, save() {} }, mouth: { x: 0, z: 0, yaw: 0, gate: G.mouths[0].gate }, join: g => { game = g; } } };
  const parent = { verseBody: () => ({ skin: ++asked }) };
  function avatar({ skin }) {
    const g = new THREE.Group();
    g.name = String(skin);
    return { g, dispose() { g.removeFromParent(); gone++; } };
  }
  const run = Object.getPrototypeOf(async () => {}).constructor;
  const adapter = read(AT + 'adapter.js').replace("import { avatar } from '../avatar.js';", '');
  await new run('window', 'parent', 'document', 'requestAnimationFrame', 'avatar', adapter)(win, parent, {}, () => {}, avatar);
  assert.equal(win.verse.room.scene, win.verse.inside.scene);
  assert.equal(win.verse.room.avatar, avatar);
  assert.deepEqual(hero.children.map(o => o.name), ['1']);
  win.verse.body = () => ({ skin: ++asked });
  Object.defineProperty(parent, 'verseBody', { get() { throw Error('Cross-origin parent'); } });
  game.changed({ body: 2 });
  assert.deepEqual(hero.children.map(o => o.name), ['2']);
  assert.equal(gone, 1);
});
test('every rule of the review has a kind of its own to stand under', () => { const d = bare(); fs.writeFileSync(d + AT + 'hall.js', 'export default h => { };'); const r = review(d); assert.match(r.stdout, /our machine \[runs-in-the-street\]/); assert.ok(!r.stdout.includes('undefined'), r.stdout); fs.rmSync(d, { recursive: true }); });
test('only supported renderer names may be declared', () => {
  for (const renderer of [undefined, 'webgl2', 'webgpu'])
    assert.deepEqual(gameRules({ ...G, renderer }).bad, []);
  for (const renderer of [null, 'webgl', 'WebGPU', ['webgpu'], {}])
    assert.match(gameRules({ ...G, renderer }).bad[0], /renderer/);
});
