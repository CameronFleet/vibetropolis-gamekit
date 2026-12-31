// Long start-up work learns to stop when its time is up, so that the world can draw in between. For any game; nothing in here knows one.
// It reads a file as code (not as text), so it goes on working when a new release moves things about, and it only ever ADDS a question:
//   "is this picture's time used up? then wait for the next one". Nothing is reordered or left out.
//
// In a game's port.mjs:  export function port({ change, breathe, build, base }) { ...
//   breathe('js/', { 'world.js': { top: true, deep: ['linkStreets'], copy: { seal: 'sealInTurns' } }, 'view.js': { gens: ['createView'] } });
//
//   top    what runs when the file is loaded (its loops and its statements) asks. The file becomes one that others wait for (top-level await).
//   deep   functions that only the file itself calls while loading: they ask too, and whoever calls them waits. Refused if anybody else calls them.
//   copy   { name: newName }: a second, asking version of a function that others also call and that has to stay as it is. It is exported.
//   gens   generators that already say `yield` wherever they could stop: they say it more often. Refused if their yields carry values.
//
// At run time the questions go to the clock in frame.js (verse.due, verse.turn). Without it, as in the game on its own, nobody asks and nothing waits.
// The parser is the one inside Node, so there is nothing to install: this file calls itself with node.
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export function breathe(folder, plan) {
  const r = spawnSync('node', ['--expose-internals', fileURLToPath(import.meta.url), folder, JSON.stringify(plan)], { encoding: 'utf8' });
  if (r.status) throw Error('breathe: ' + (r.stderr || r.stdout || r.error)); return JSON.parse(r.stdout);
}

// Three.js stops everything the first time it draws with a shader that isn't built yet: in WebKit a tenth of a second for each, several seconds for a first picture.
// With these changes to the game's three.module.js it asks the kit instead (verse.late in frame.js). Plain find and replace; without the kit nothing changes.
//   patient('vendor/three.module.js');   in a game's port.mjs. All of it or nothing: a version of three.js that doesn't have these words stays as it is, and the import says so.
export function patience(s) { // each change in the first wording that this three.js has; if one has none, nothing is changed at all
  const L = PATIENT.map(([was, now, ...or]) => [[was, now], ...or].find(([w]) => s.split(w).length === 2)); return L.every(Boolean) ? L.reduce((t, [was, now]) => t.replace(was, () => now), s) : null; }
// WebGPURenderer uses native pipelines even when the game bundles WebGLRenderer too.
// Keep its module intact. A separate three.module.js can still opt into patient.
export function patientModule(file, source, warn = console.warn) {
  if (/\bclass WebGPURenderer extends Renderer\b/.test(source) || /(?:^|\/)three\.(?:webgpu(?:\.nodes)?|tsl|nodes)\.js$/.test(file)) {
    warn(`${file}: patient only patches WebGLRenderer. Leave this module out of patient and await renderer.compileAsync(scene, camera) before join.`);
    return null;
  }
  const changed = patience(source);
  if (!changed) warn(`${file}: a three.js that the kit doesn't know. The game works, but each new shader holds everything up for a moment (PATIENT in breathe.mjs).`);
  return changed;
}
export const PATIENT = [
  ['\t\t\tconst program = setProgram( camera, scene, geometry, material, object );\n', '\t\t\tconst program = setProgram( camera, scene, geometry, material, object );\n\t\t\tif ( program === null || globalThis.verse?.unseen?.( object ) ) return; // unseen: what belongs to the player, before they are in. Everything is made ready, only not drawn\n'],
  ['\t\t\tconst p_uniforms = program.getUniforms(),\n', `\t\t\tif ( globalThis.verse?.late && ! ( _currentRenderTarget !== null && _currentRenderTarget.width <= 64 ) ) {
\t\t\t\tif ( materialProperties.needsLights && materialProperties.verseLit !== lights.state.version ) { // fewer lights than before: the last shader can't be lent, because it asks for all of them
\t\t\t\t\tconst many = Object.values( lights.state.hash ); if ( materialProperties.verseMany?.some( ( n, i ) => n > many[ i ] ) ) materialProperties.verseHad = null;
\t\t\t\t\tmaterialProperties.verseMany = many; materialProperties.verseLit = lights.state.version;
\t\t\t\t}
\t\t\t\tconst now = verse.late( program, materialProperties, _this, scene === _emptyScene );
\t\t\t\tif ( now === null ) return null;
\t\t\t\tif ( now !== program ) ( materialProperties.uniformsList = WebGLUniforms.seqWithValue( now.getUniforms().seq, materialProperties.uniforms ) ), ( materialProperties.verseOld = true ), ( program = now );
\t\t\t\telse if ( materialProperties.verseOld ) ( materialProperties.uniformsList = null ), ( materialProperties.verseOld = false );
\t\t\t}\n\t\t\tconst p_uniforms = program.getUniforms(),\n`],
  // a first picture wants dozens of shaders at once, and then the graphics chip answers nobody for a second: what is quite new waits its turn
  ['\t\t\tlet program = materialProperties.currentProgram;\n\n\t\t\tif ( needsProgramChange === true || needsProgramVariant === true ) {\n', `\t\t\tlet program = materialProperties.currentProgram;\n
\t\t\tif ( program === undefined && globalThis.verse?.full && ! ( _currentRenderTarget !== null && _currentRenderTarget.width <= 64 ) && globalThis.verse.full() ) { materialProperties.__version = undefined; return null; }\n
\t\t\tif ( needsProgramChange === true || needsProgramVariant === true ) {\n`,
    // older ones, r180 for example, know no variants
    ['\t\t\tlet program = materialProperties.currentProgram;\n\n\t\t\tif ( needsProgramChange === true ) {\n', `\t\t\tlet program = materialProperties.currentProgram;\n
\t\t\tif ( program === undefined && globalThis.verse?.full && ! ( _currentRenderTarget !== null && _currentRenderTarget.width <= 64 ) && globalThis.verse.full() ) { materialProperties.__version = undefined; return null; }\n
\t\t\tif ( needsProgramChange === true ) {\n`]],
];

const DEEP = 3; // loops this far down turn quickly, so they only ask every 64th time
const HEAD = 'function $due(m) { return globalThis.verse?.due?.(m) } function $turn() { return verse.turn() }\n';

export function rework(src, { top = false, deep = [], copy = {}, gens = [] }, acorn, file = '') {
  const no = why => { throw Error(`${file}: ${why}`); }, tree = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module', allowAwaitOutsideFunction: true });
  if (/\$due|\$turn/.test(src)) no('it has been through here already');
  const isFn = n => /Function/.test(n.type), kids = n => { const L = []; for (const k in n) { if (k === 'type' || k === 'start' || k === 'end') continue; const v = n[k]; for (const q of Array.isArray(v) ? v : [v]) if (q && typeof q.type === 'string') L.push(q); } return L; };
  const named = new Map(), all = [];
  (function look(n, up) { all.push([n, up]); if (isFn(n)) { const name = n.id?.name || (up.at(-1)?.type === 'VariableDeclarator' ? up.at(-1).id.name : up.at(-1)?.type === 'AssignmentExpression' ? up.at(-1).left.property?.name || up.at(-1).left.name : up.at(-1)?.type === 'MethodDefinition' || up.at(-1)?.type === 'Property' ? up.at(-1).key.name : ''); if (name) (named.get(name) || named.set(name, []).get(name)).push({ n, up }); } for (const k of kids(n)) look(k, [...up, n]); })(tree, []);
  const one = name => { const L = named.get(name) || []; if (L.length !== 1) no(`${L.length || 'no'} functions called ${name}`); return L[0]; };
  // every place that wants something added: [where, text]
  const loops = (n, ask, put, depth = 0) => { // walks one body, never into functions inside it
    if (!n || isFn(n) || /^Class/.test(n.type)) return;
    if (/^(For|ForIn|ForOf|While|DoWhile)Statement$/.test(n.type)) { const b = n.body, q = ask(depth + 1); if (b.type === 'BlockStatement') put(b.start + 1, q); else if (b.type === 'EmptyStatement') { /* all its work is in its head */ } else { put(b.start, '{' + q); put(b.end, '\n}', true); } loops(b, ask, put, depth + 1); return; }
    for (const k of kids(n)) loops(k, ask, put, depth);
  };
  const steps = (body, ask, put) => { for (const s of body) if (!/^(Import|ExportAll)|^FunctionDeclaration$/.test(s.type) && !(s.type === 'ExportNamedDeclaration' && (!s.declaration || isFn(s.declaration))) && !(s.type === 'ExportDefaultDeclaration' && isFn(s.declaration)) && !(s.type === 'ExpressionStatement' && s.directive)) put(s.start, ask(0)); };
  const waits = d => d >= DEEP ? ';if ($due(63)) await $turn();' : ';if ($due()) await $turn();', says = d => d >= DEEP ? ';if ($due(63)) yield;' : ';yield;';
  const edits = [], put = (at, text, after) => edits.push([at, text, after ? 0 : 1]), told = {};
  if (top) { steps(tree.body, waits, put); for (const s of tree.body) loops(s.type.startsWith('Export') ? s.declaration : s, waits, put); told.top = tree.body.length; }
  for (const name of deep) {
    const { n, up } = one(name); if (n.async || n.generator) no(`${name} is async or a generator already`); if (up.some(u => u.type.startsWith('Export'))) no(`${name} is exported: use copy`);
    let calls = 0; for (const [m, over] of all) { if (m.type !== 'Identifier' || m.name !== name) continue; const p = over.at(-1); if (p === n || (p.type === 'VariableDeclarator' && p.id === m) || (p.type === 'MemberExpression' && p.property === m && !p.computed) || (p.type === 'Property' && p.key === m && !p.shorthand)) continue;
      if (p.type !== 'CallExpression' || p.callee !== m) no(`${name} is handed on, not only called`); const f = over.filter(isFn).at(-1); if (f ? !deep.some(d => named.get(d)?.[0].n === f) : !top) no(`${name} is called where nobody can wait for it`); put(p.start, '(await '); put(p.end, ')', true); calls++; }
    if (!calls) no(`nobody calls ${name}`); put(n.start, 'async '); if (n.body.type === 'BlockStatement') { steps(n.body.body, waits, put); loops(n.body, waits, put); } told[name] = calls;
  }
  for (const name of gens) { const { n } = one(name); if (!n.generator) no(`${name} is no generator`);
    (function own(m) { if (isFn(m) && m !== n) return; if (m.type === 'YieldExpression' && m.argument && !m.delegate) no(`${name} hands out values with yield`); for (const k of kids(m)) own(k); })(n); steps(n.body.body, says, put); loops(n.body, says, put); told[name] = 'yields'; }
  let tail = ''; for (const [name, now] of Object.entries(copy)) { const { n } = one(name); if (n.type !== 'FunctionDeclaration' || n.async || n.generator) no(`${name} can't be copied`); if (named.has(now) || new RegExp(`\\b${now}\\b`).test(src)) no(`${now} is taken`);
    const L = [], add = (at, text, after) => L.push([at, text, after ? 0 : 1]); steps(n.body.body, waits, add); loops(n.body, waits, add); L.push([n.start, 'export async ', 0]); L.push([n.id.start, now, 2]); tail += '\n' + weave(src, L, n.start, n.end).replace(now + name, now); told[now] = 'copy'; }
  const out = HEAD + weave(src, edits, 0, src.length) + tail + '\n'; acorn.parse(out, { ecmaVersion: 'latest', sourceType: 'module' }); return { out, told };
}
// puts the additions in; at the same place an ending comes before a beginning, and of several beginnings the outer one first
function weave(src, edits, a, b) { let out = '', at = a; for (const [i, text] of edits.map((e, n) => [...e, n]).filter(e => e[0] >= a && e[0] <= b).sort((p, q) => p[0] - q[0] || p[2] - q[2] || p[3] - q[3])) { out += src.slice(at, i) + text; at = i; } return out + src.slice(at, b); }

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv[2]) {
  const { createRequire } = await import('node:module'), acorn = createRequire(import.meta.url)('internal/deps/acorn/acorn/dist/acorn'), [, , folder, plan] = process.argv, told = {};
  try { const done = Object.entries(JSON.parse(plan)).map(([f, how]) => { const r = rework(readFileSync(folder + f, 'utf8'), how, acorn, f); told[f] = r.told; return [f, r.out]; }); for (const [f, out] of done) writeFileSync(folder + f, out); console.log(JSON.stringify(told)); }
  catch (e) { console.error(e.message); process.exit(1); }
}
