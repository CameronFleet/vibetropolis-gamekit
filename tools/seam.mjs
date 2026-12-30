import { scopeStorage } from './storage-keys.mjs';
import { gameAvatar } from './avatar.mjs';
// The seam's half of a version, as plain data, and what it does to a finished game. Nothing from a game or a seam is ever run here.
//   game.json    what it is                            patch.json   plain find and replace, new files, files to leave out (patch.mjs)
//   adapter.js   its side of the contract (GAMES.md)   seam.json    what plan.mjs has to watch, and which start-up functions learn to pause ("breathe")
//   start.json   what it asks for at its start         add/  files patch.json adds     art/  the seam's own art, served as <address>/seam/...
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto';
import { json as parse } from './parse.mjs'; import { patchRules, patchFill, patchText } from './patch.mjs'; import { gameRules } from './rules.mjs'; import { tryBuilding } from './building.mjs'; import { breathe as pauses, patience } from './breathe.mjs';
export const sha = b => createHash('sha256').update(b).digest('hex');
export const inside = f => typeof f === 'string' && f.length > 0 && f.length < 300 && !/[\\\0-\x1f]/.test(f) && !path.posix.isAbsolute(f) && path.posix.normalize(f) === f && !f.split('/').some(x => x.startsWith('.') || !x);

// every file of a folder, in the order the review reads them; no links, nothing hidden. skip: files or folders that aren't even looked at
export function files(dir, skip = []) {
  const out = [], top = fs.realpathSync(dir), go = d => { for (const e of fs.readdirSync(path.join(top, d), { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)) { if (e.name === '.DS_Store') continue; const f = d ? `${d}/${e.name}` : e.name; if (skip.includes(f)) continue; if (e.isDirectory()) go(f); else if (!e.isFile() || !inside(f)) throw Error(`${f} can't be taken: ${e.isSymbolicLink() ? 'it is a link to somewhere else' : 'names must not begin with a dot'}. Hand in a finished folder, or name it, or its folder, under "skip" in patch.json`); else out.push(f); } }; go(''); return out;
}
// What "skip" in patch.json names, as plain names. The one rule for import, review and store: these files are not read, not stored and not in any sum, as if they had never been handed in
export function leftOut(dir, patch) { const b = path.join(dir, 'b'), some = fs.existsSync(b) ? fs.readdirSync(b, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort() : []; return (Array.isArray(patch?.skip) ? patch.skip : []).map(String).flatMap(s => s.includes('{{build}}') ? some.map(b => fill(s, b)) : [s]).map(s => s.replace(/\/$/, '')); }
// One number for a folder: the same sum as review.mjs makes, so what a person has read is what is stored. L: [[name, sha of the file], ...]
export const digest = L => { const h = createHash('sha256'); for (const [f, s] of L) h.update(`${f}\0${s}\n`); return h.digest('hex'); };
export const buildName = L => L.find(f => /^b\/[^/]+\//.test(f))?.split('/')[1] || '';

export function readSeam(dir, id) {
  const L = files(dir), json = (f, or) => { if (!L.includes(f)) { if (or !== undefined) return or; throw Error(`the seam has no ${f}`); } return parse(fs.readFileSync(path.join(dir, f), 'utf8'), f); };
  const S = { dir, avatar: gameAvatar(dir), files: L, game: json('game.json'), patch: json('patch.json', { format: 1, changes: [] }), start: json('start.json', null), seam: json('seam.json', {}) };
  if (S.game.id !== id) throw Error(`game.json says "${S.game.id}", the game is "${id}"`); if (!L.includes('adapter.js')) throw Error('the seam has no adapter.js'); { const { bad } = gameRules(S.game); if (bad.length) throw Object.assign(Error('game.json: ' + bad[0]), { all: bad.map(t => 'game.json: ' + t) }); } patchRules(S.patch); seamRules(S.seam);
  if (S.game.way?.file !== undefined && (S.game.way.file !== 'hall.js' || !L.includes('hall.js'))) throw Error('game.json: "way.file" is "hall.js", and that file lies beside game.json');
  for (const f of L) if (!/^(game|avatar|patch|seam|start)\.json$|^(adapter|hall)\.js$|^(add|art|proof)\/|^(licences?|LICENSE|NOTICE)[^/]*$/i.test(f)) throw Error(`games/${id}/ has a file nobody asked for: ${f}. Only game.json, avatar.json, patch.json, seam.json, start.json, adapter.js, hall.js, add/, art/ and licence files may lie there: put your notes and tests somewhere else (guide/files-and-addresses.md)`); return S;
}
const word = /^[A-Za-z_$][\w$]*$/;
export function seamRules(S) { // throws on anything unknown, so a slip of the pen isn't taken for "nothing to watch"
  const no = w => { throw Error('seam.json: ' + w); }, list = (L, what, ok = inside) => { if (!Array.isArray(L) || !L.every(ok)) no(what); };
  for (const k in S) if (!['format', 'mouth', 'look', 'needs', 'made', 'breathe', 'patient'].includes(k)) no(`unknown "${k}"`);
  if (S.mouth) { for (const k in S.mouth) if (!['files', 'text'].includes(k)) no(`mouth: unknown "${k}"`); list(S.mouth.files || [], 'mouth.files: names of files'); list(S.mouth.text || [], 'mouth.text: [{ file, find }]', t => inside(t.file) && typeof t.find === 'string' && t.find); }
  if (S.look) list(S.look, 'look: names of files'); if (S.needs) list(S.needs, 'needs: [{ file, names or find }]', n => inside(n.file) && (Array.isArray(n.names) && n.names.every(x => word.test(x)) || typeof n.find === 'string' && n.find));
  if (S.made) list(S.made, 'made: [{ from, of }]', m => inside(m.from) && Array.isArray(m.of) && m.of.every(inside));
  if (S.patient) list(S.patient, 'patient: names of the three.js files that learn to wait for their shaders');
  for (const [f, h] of Object.entries(S.breathe || {})) { if (!inside(f)) no('breathe: ' + f); for (const k in h) if (!['top', 'deep', 'copy', 'gens'].includes(k)) no(`breathe, ${f}: unknown "${k}"`); if (h.top !== undefined && typeof h.top !== 'boolean') no('breathe: top is true or false'); for (const n of [...(h.deep || []), ...(h.gens || []), ...Object.entries(h.copy || {}).flat()]) if (!word.test(n)) no(`breathe, ${f}: "${n}" is no name of a function`); } return S;
}
export const fill = (s, build) => s.replaceAll('{{build}}', build);

// ---- the second kind of change: long start-up work learns to pause. The tool reads the game's code and adds questions; it is ours and runs on our side.
// VERSE_BREATHE: the tool somewhere else, for tests.
export const canBreathe = () => true;
export async function breathe(folder, list) { return (process.env.VERSE_BREATHE ? await import(process.env.VERSE_BREATHE) : { breathe: pauses }).breathe(folder, list); }

// The files as players get them. Returns { build, files: Map(name -> { path } as it came, or { text | bytes }) }; every misfit is told, not only the first.
export async function make(dir, seam, { id, tmp, base = `games/${id}/`, warn = console.warn, limit }) {
  { const t = await tryBuilding(seam.game, limit); if (t.bad.length) throw Object.assign(Error(t.bad[0]), { all: t.bad }); } // limit: metres its plot allows
  patchRules(seam.patch); const L = files(dir, leftOut(dir, seam.patch)), build = buildName(L), out = new Map(), P = patchRules(patchFill(seam.patch, { base, build })), bad = []; if (!L.includes('index.html')) throw Error('the game has no index.html at its top');
  for (const f of L) out.set(f, { path: path.join(dir, f) });
  for (const f of ['adapter.js', 'hall.js', 'start.json']) if (out.has(f)) bad.push(`the game has a file named ${f} at its top: that name belongs to the seam`);
  for (const a of P.add || []) if (out.has(a.file)) bad.push(`patch.json adds ${a.file}, but the game has one`); else if (!seam.files.includes('add/' + a.from)) bad.push(`patch.json adds add/${a.from}, which isn't in the seam`); else out.set(a.file, { path: path.join(seam.dir, 'add', a.from) });
  P.changes.forEach((c, i) => { const o = out.get(c.file); if (!o) return void bad.push(`change ${i + 1}: there is no ${c.file}`); try { o.text = patchText(o.text ?? fs.readFileSync(o.path, 'utf8'), c); } catch (e) { bad.push(`change ${i + 1}: ${e.message}`); } }); if (bad.length) throw Object.assign(Error(bad[0]), { all: bad });
  const B = Object.entries(seam.seam.breathe || {}).map(([f, h]) => [fill(f, build), h]);
  if (B.length) { const d = path.join(tmp, 'breathe') + '/'; for (const [f] of B) { const o = out.get(f); if (!o) throw Error(`seam.json, breathe: there is no ${f}`); fs.mkdirSync(path.dirname(d + f), { recursive: true }); fs.writeFileSync(d + f, o.text ?? fs.readFileSync(o.path)); } await breathe(d, Object.fromEntries(B)); for (const [f] of B) out.get(f).text = fs.readFileSync(d + f, 'utf8'); }
  for (const q of seam.seam.patient || []) { const f = fill(q, build), o = out.get(f), t = o && patience(o.text ?? fs.readFileSync(o.path, 'utf8')); if (!o) throw Error(`seam.json, patient: there is no ${f}`); if (t) o.text = t; else warn(`${f}: a three.js that the kit doesn't know. The game works, but each new shader holds everything up for a moment (PATIENT in breathe.mjs).`); }
  for (const f of ['adapter.js', 'hall.js']) if (seam.files.includes(f)) out.set(f, { path: path.join(seam.dir, f) }); for (const f of seam.files) if (f.startsWith('art/')) { const to = 'seam/' + f.slice(4); if (out.has(to)) throw Error(`the game has a file ${to}: that folder belongs to the seam`); out.set(to, { path: path.join(seam.dir, f) }); }
  const storage = scopeStorage(out, id, warn);
  for (const o of out.values()) if (o.text !== undefined) delete o.path; // changed: the file it came from is not what is stored
  if (seam.start) out.set('start.json', { text: JSON.stringify({ files: seam.start.files.map(f => f.replace('b/*/', `b/${build}/`)).filter(f => out.has(f)) }) }); return { build, files: out, storage };
}
export const bytes = o => o.text !== undefined ? Buffer.from(o.text) : fs.readFileSync(o.path);
