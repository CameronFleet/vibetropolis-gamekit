// What is no mistake for a computer, but goes wrong for players: an adapter without one of the answers the street asks for, or with a misspelt one; a game that never draws with the street's camera; saves under a name another game may use too.
// The import, build.sh and the review say the same sentences. It reads files and runs nothing.
import fs from 'node:fs'; import path from 'node:path'; import { lex } from './review.mjs'; import { near } from './fields.mjs';
export const ANSWERS = ['anchor', 'enter', 'leave', 'stats', 'changed', 'home', 'mouth', 'where', 'steer', 'pause', 'checkpoint', 'hallMusic', 'close']; // Game in api.d.ts
export const NEEDED = { anchor: 'the street does not know where the player arrives', enter: 'nobody tells the game that the player is in', leave: 'the game never hears that the player has gone', where: 'nobody can walk home, and the HUD does not fly', steer: 'whoever walks in stops dead at the line' };
const T_ = src => { const { T } = lex(src); return { T, p: (i, ...s) => T[i]?.t === 'p' && s.includes(T[i].v), id: i => T[i]?.t === 'id' }; };
/** What the street asks a flat game for ("view": "2d", view.mjs): it has no line to walk over */
export const FLAT = ['enter', 'leave'];
/** What the object given to verse.join() lacks: [{ line, why }]. flat: a 2D game */
export function answers(src, flat = false) {
  const { T, p, id } = T_(src), j = T.findIndex((t, i) => t.t === 'id' && t.v === 'join' && p(i + 1, '(') && p(i - 1, '.', '?.') && (/^(?:verse|V)$/.test(T[i - 2]?.v || '') || p(i + 2, '{'))); if (j < 0) return T.some((t, i) => t.t === 'id' && t.v === 'join') ? [] : [{ line: 1, why: 'never calls verse.join({ ... }), so the game is never ready (guide/a-visit.md)' }];
  let o = j + 2, all = false; const have = new Map();
  if (id(o) && p(o + 1, ')', ',')) { const n = T[o].v, at = T.findIndex((t, i) => t.t === 'id' && t.v === n && p(i + 1, '=') && p(i + 2, '{')); for (let i = 0; i < T.length; i++) if (id(i) && T[i].v === n && p(i + 1, '.') && p(i + 3, '=')) have.set(T[i + 2].v, T[i + 2].line); o = at < 0 ? -1 : at + 2; }
  if (p(o, '{')) for (let i = o + 1, e = T[o].close ?? T.length; i < e; i++) { // at the beginning of each entry
    while (id(i) && /^(?:async|get|set)$/.test(T[i].v) && !p(i + 1, ':', '(', ',', '}') || p(i, '*')) i++; if (p(i, '...')) all = true; else if (id(i) || T[i].t === 'str') have.set(T[i].v, T[i].line);
    for (; i < e && !p(i, ','); i++) if (p(i, '(', '[', '{')) i = T[i].close ?? e;
  } else all = true;
  if (all) /* put together elsewhere: any word of the file may be it */ for (const t of T) if (t.t === 'id' || t.t === 'str') have.has(t.v) || have.set(t.v, 0);
  const out = [], lost = ANSWERS.filter(k => !have.has(k)), told = new Set(); if (!all) for (const [k, line] of have) if (!ANSWERS.includes(k)) { const n = near(k, lost); if (n) { told.add(n); out.push({ line, why: `the street never asks for "${k}": did you mean "${n}"?` }); } }
  for (const k of lost) if (NEEDED[k] && !told.has(k) && (flat !== true || FLAT.includes(k))) out.push({ line: T[j].line, why: `has no ${k}(): ${NEEDED[k]} (guide/answers.md)` }); return out;
}
/** Keys in localStorage without the game's own prefix: [{ line, why }]. A key that is only made at run time isn't seen. */
export function keys(src, id) {
  if (!src.includes('localStorage')) return []; const { T, p, id: name } = T_(src), out = [], names = new Set(['localStorage']), mine = k => k.startsWith(`games/${id}/`) || k.startsWith(id) && !/^[a-z0-9]/i.test(k.slice(id.length));
  T.forEach((t, i) => { if (t.t === 'id' && t.v === 'localStorage' && !p(i + 1, '.', '?.', '[')) { let k = i; while (p(k - 1, '.')) k -= 2; if (p(k - 1, '=') && name(k - 2)) names.add(T[k - 2].v); } });
  const text = i => T[i]?.t === 'str' || T[i]?.t === 'tpl' ? T[i].v : null, of = i => { if (text(i) !== null) return text(i); if (!name(i) || p(i + 1, '.', '?.', '(', '[')) return null; const at = T.findIndex((t, k) => t.t === 'id' && t.v === T[i].v && p(k + 1, '=') && text(k + 2) !== null && !p(k - 1, '.')); return at < 0 ? null : text(at + 2); };
  T.forEach((t, i) => { if (t.t !== 'id' || !names.has(t.v) || p(i - 1, '.') && !/^(?:window|self|globalThis)$/.test(T[i - 2]?.v || '')) return; let k = null; if (p(i + 1, '[')) k = of(i + 2); else if (p(i + 1, '.', '?.') && name(i + 2)) { const w = T[i + 2].v; if (/^(?:get|set|remove)Item$/.test(w)) k = p(i + 3, '(') ? of(i + 4) : null; else if (t.v === 'localStorage' && !/^(?:clear|key|length)$/.test(w) && !p(i + 3, '(')) k = w; }
    if (k && !mine(k)) {
      const target = id + '.' + k;
      const hint = new TextEncoder().encode(target).length <= 64
        ? 'GameKit can prefix simple literal keys as "' + target + '".'
        : 'This key would exceed 64 UTF-8 bytes after prefixing. Choose a shorter key for all reads and writes.';
      out.push({ line: t.line, why: 'keeps "' + (k.length > 64 ? k.slice(0, 60) + '…' : k) +
        '" in localStorage without a prefix of its own. ' + hint + ' Use verse.save for hosted progress (guide/sound-and-saves.md)' });
    }
  });
  return out.filter((q, i) => out.findIndex(r => r.why === q.why) === i);
}
/** Which of lens and unlens a script calls */
export const lent = src => { if (!/\b(?:un)?lens\b/.test(src)) return []; const { T, p } = T_(src); return ['lens', 'unlens'].filter(k => T.some((t, i) => t.t === 'id' && t.v === k && (p(i - 1, '.', '?.') || p(i + 1, '(', '?.')) /* three.js has a list of that name */)); };
export const unlent = has => { const no = ['lens', 'unlens'].filter(k => !has.has(k)); return no.length ? `${no.map(k => `verse.${k}`).join(' and ')} ${no.length > 1 ? 'are' : 'is'} called nowhere: put both around the game's render call, or the street and the game never become one picture (guide/camera.md)` : ''; };
/** The scripts of a page, each with its lines where they are in the page */
export const scripts = s => [...s.matchAll(/<script\b[^>]*>([^]*?)<\/script/gi)].filter(m => !/\btype\s*=\s*["']?(?:importmap|application\/json|x-shader)/i.test(m[0].slice(0, m[0].indexOf('>')))).map(m => s.slice(0, m.index + m[0].indexOf('>') + 1).replace(/[^\n]/g, '') + m[1]);
/** A game that is taken in, as sentences with file and line. dir: site/games/<id>/, with its adapter.js */
export function lacks(dir, id, flat = false) {
  const out = [], has = new Set(), say = (f, L) => { for (const q of L) out.push(`${f}:${q.line}: ${q.why}`); };
  for (const f of fs.readdirSync(dir, { recursive: true }).map(f => f.split(path.sep).join('/')).filter(f => /\.(?:m?js|html?)$/i.test(f) && f !== 'hall.js').sort()) { const s = fs.readFileSync(path.join(dir, f), 'utf8'), at = f === 'adapter.js' ? `games/${id}/adapter.js` : f; for (const q of /\.html?$/i.test(f) ? scripts(s) : [s]) { say(at, keys(q, id)); for (const k of lent(q)) has.add(k); } if (f === 'adapter.js') say(at, answers(s, flat)); }
  const t = flat ? '' : unlent(has); if (t) out.push(t); return out;
}
