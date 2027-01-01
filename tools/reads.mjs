// Does an adapter read something of `verse` at its top that isn't promised to be there yet? Such a value is null or missing there, on every computer or only on some.
//   bun tools/reads.mjs <id>     ends with 1 if it finds something. build.sh and round.mjs ask too.
// It reads the file and runs nothing. It looks at what runs by itself: the lines outside every function, functions called right there, and functions those call by name. Not seen: a callback, another file, a part of verse taken by a name made at run time.
import fs from 'node:fs'; import { lex } from './review.mjs';
// there from the first line on, because frame.js makes it, or because the street fills it in while frame.js still runs (STREET). test/kit.test.mjs compares both lists with their sources
export const STREET = ['mouth', 'me', 'stats', 'lean', 'chose', 'save', 'load'];
export const THERE = ['kit', 'room', 'join', 'progress', 'due', 'turn', 'slice', 'mode', 'reload', 'leave', 'fail', 'lens', 'unlens', 'skipped', 'unseen', 'full', 'late', 'errors', 'steps', ...STREET];
// what comes later, and what to do about it
const ENTER = 'comes with enter(): use it there', LATER = { couch: 'comes with the first couch event', view: 'is null until the street looks in: ask at every picture', jumped: ENTER, hold: ENTER, ...Object.fromEntries(['home', 'ways', 'moved', 'gate', 'body', 'sprites', 'portrait'].map(k => [k, 'is planned and not there yet: call or read it with ?.'])) };
// a name that is in neither list is one the game itself has put there (verse.inside)
export const LATE = Object.keys(LATER);
export function early(src) {
  const { T } = lex(src), v = i => T[i]?.v, p = (i, s) => T[i]?.t === 'p' && T[i].v === s, id = i => T[i]?.t === 'id', found = new Map(), names = new Set(['verse']), bodies = new Map(), named = new Map();
  // the functions: where each body begins and ends, and its name if it has one
  const end = i => { if (p(i, '{')) return T[i].close ?? T.length; for (let k = i; k < T.length; k++) { if (T[k].t !== 'p') continue; if (/^[([{]$/.test(T[k].v)) k = T[k].close ?? T.length; else if (/^[)\]},;]$/.test(T[k].v)) return k; } return T.length; };
  const own = (from, first, name) => { bodies.set(first, end(first)); if (name) named.set(name, first); return from; };
  for (let i = 0; i < T.length; i++) {
    if (p(i, '=>')) { let a = i - 1; if (p(a, ')')) a = T[a].open ?? a; if (id(a - 1) && v(a - 1) === 'async') a--; own(a, i + 1, p(a - 1, '=') && id(a - 2) ? v(a - 2) : ''); }
    else if (p(i, ')') && p(i + 1, '{') && T[i].open !== undefined) { const o = T[i].open; let n = o - 1; if (id(n) && /^(?:if|for|while|switch|with|catch|await)$/.test(v(n))) continue; let name = ''; if (id(n) && v(n) !== 'function') { if (v(n - 1) === 'function' || p(n - 1, '*')) name = v(n); } else { let e = n; if (v(e) === 'function' && v(e - 1) === 'async') e--; if (p(e - 1, '=') && id(e - 2)) name = v(e - 2); } own(o, i + 1, name); }
    // other names for verse: const V = window.verse
    if (id(i) && v(i) === 'verse' && !p(i + 1, '.') && !p(i + 1, '?.') && !p(i + 1, ':')) { let k = i; while (p(k - 1, '.') && id(k - 2)) k -= 2; if (p(k - 1, '=') && id(k - 2)) names.add(v(k - 2)); }
  }
  const say = (i, k) => { if (!Object.hasOwn(LATER, k) || waited.has(k)) return; const key = k + ':' + T[i].line; if (!found.has(key)) found.set(key, { line: T[i].line, name: k, why: LATER[k] }); }, done = new Set(), waited = new Set();
  const walk = (a, b) => { for (let i = a; i < b; i++) {
    if (bodies.has(i) && i !== a) { const e = bodies.get(i), inside = i; let k = e + (p(i, '{') ? 1 : 0); if (p(k, ')') && p(k + 1, '(') || p(k, '(')) walk(inside, e); /* called where it stands */ else if (p(i - 1, '=>') && p(i - 2, ')') && p(T[i - 2].open - 1, '(') && v(T[i - 2].open - 3) === 'await') for (let j = i; j < e; j++) if (id(j) && names.has(v(j)) && p(j + 1, '.')) waited.add(v(j + 2)); /* await wait(() => verse.mouth): from here on it is there */ i = Math.max(i, e - (p(inside, '{') ? 0 : 1)); continue; }
    if (!id(i)) continue; const after = p(i - 1, '.') || p(i - 1, '?.');
    if (!after && p(i + 1, '(') && named.has(v(i)) && v(i - 1) !== 'function' && !done.has(v(i))) { done.add(v(i)); const f = named.get(v(i)); walk(p(f, '{') ? f + 1 : f, bodies.get(f)); }
    if (!names.has(v(i)) || after && !(v(i) === 'verse' && /^(?:window|self|globalThis)$/.test(v(i - 2) || ''))) continue;
    if ((p(i + 1, '.') || p(i + 1, '?.')) && id(i + 2)) { const q = v(i + 3), k = v(i + 2); if (T[i + 3]?.t === 'p' && (q === '=' || q === '?.' || /^(?:\?\?|\|\||&&|\?)$/.test(q))) continue; /* set here, or asked whether it is there */ if (p(i - 1, '!') || p(i - 1, '(') && v(i - 2) === 'if') continue; say(i + 2, k); }
    else { let k = i; while (p(k - 1, '.')) k -= 2; if (p(k - 1, '=') && p(k - 2, '}')) for (let j = T[k - 2].open + 1; j < k - 2; j++) if (id(j) && (p(j - 1, '{') || p(j - 1, ','))) say(j, v(j)); } // const { mouth } = verse
  } };
  walk(0, T.length); return [...found.values()].sort((a, b) => a.line - b.line);
}
export const told = (file, name = file) => fs.existsSync(file) ? early(fs.readFileSync(file, 'utf8')).map(f => `${name}:${f.line}: verse.${f.name} ${f.why} (guide/a-visit.md, "What is there from the first line on")`) : [];
if (import.meta.main) { const id = process.argv[2]; if (!id || !fs.existsSync(`games/${id}/adapter.js`)) { console.error(`STOP: ${id ? `there is no games/${id}/adapter.js` : 'which game? bun tools/reads.mjs <id>'}`); process.exit(2); } const L = told(`games/${id}/adapter.js`); console.log(L.length ? L.map(t => 'WRONG ' + t).join('\n') : 'the adapter reads nothing too early'); process.exit(L.length ? 1 : 0); }
