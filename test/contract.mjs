// Shared checks for declarations, guides and the game frame.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path';
export const all = (s, re) => new Set([...s.matchAll(re)].map(m => m[1]));

// A small reader for our .d.ts files: { Name: Map(member -> { mark, host }) }. A comment counts for what follows on its line, or on the next.
export function types(s) {
  const out = {}, mark = d => ({ mark: d.match(/\[(works|next|proposed)/)?.[1], host: /\[host\]/.test(d) }), before = i => { const t = s.slice(0, i).trimEnd(); return t.endsWith('*/') ? t.slice(t.lastIndexOf('/**')) : ''; };
  for (const m of s.matchAll(/^\s*(?:export )?interface (\w+)(?: extends ([\w, <>]+?))? \{/gm)) {
    const M = out[m[1]] = new Map(), own = mark(before(m.index + m[0].search(/\S/))); let i = m.index + m[0].length, doc = '', fresh = false, depth = 0, start = -1; if (m[2]) for (const [k, v] of out[m[2]] || []) M.set(k, v);
    for (; i < s.length; i++) {
      if (s.startsWith('/*', i)) { const e = s.indexOf('*/', i); if (!depth && start < 0) { doc = s.slice(i, e); fresh = true; } i = e + 1; continue; } if (s.startsWith('//', i)) { i = s.indexOf('\n', i); if (!depth && start < 0) doc = ''; continue; }
      const c = s[i]; if (c === "'") { if (start < 0) start = i; i = s.indexOf("'", i + 1); continue; } if (c === '\n' && start < 0 && !fresh) doc = ''; if (start < 0 && /[\w[]/.test(c)) { start = i; }
      if ('({['.includes(c)) depth++; else if (')}]'.includes(c) && depth) depth--; else if ((c === ';' || c === '}') && !depth && start < 0 && c === '}') break; else if ((c === ';' || c === '}') && !depth && start >= 0) { const n = s.slice(start, i).match(/^(?:readonly )?(\w+)/)?.[1], q = mark(doc); if (n && !(M.has(n) && !fresh && !q.mark)) M.set(n, { mark: q.mark || own.mark, host: q.host, text: s.slice(start, i) }); start = -1; fresh = false; if (c === '}') break; }
    } }
  return out;
}
// The guide is a start page (GAMES.md) and one page per subject in guide/. What is planned stands in NEXT.md and guide/next-*.md, the seam in SEAMS.md and guide/seam-*.md. All of them are read as one text, so a table may move from page to page.
export const pages = K => { const own = fs.readdirSync(K).filter(f => f.endsWith('.md')).sort(), D = path.join(K, 'guide'); return [...own, ...(fs.existsSync(D) ? fs.readdirSync(D).filter(f => f.endsWith('.md')).sort().map(f => 'guide/' + f) : [])]; };
export const guide = K => pages(K).filter(f => f === 'GAMES.md' || /^guide\/(?!next-|seam-)/.test(f)).map(f => read(K, f)).join('\n');
export const planned = K => pages(K).filter(f => f === 'NEXT.md' || f.startsWith('guide/next-')).map(f => read(K, f)).join('\n');
// Where a part begins: a heading of any depth, or the bold words before the table of game.json. Every place, because a part has to be there once
export const heads = (md, head) => [...md.matchAll(new RegExp((head.startsWith('**') ? '^' : '^#+ ') + head.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'gm'))];
// Are all pages there, short enough, and named by another page? Do the pages, types and messages of the tools send people to pages and headings that exist?
export const LIMIT = { page: 10000, start: 6000 };
export function linked(K) {
  const bad = [], L = pages(K), T = Object.fromEntries(L.map(f => [f, read(K, f)])), size = f => Buffer.byteLength(T[f]), all = Object.values(T).join('\n');
  for (const f of L) { const most = f === 'GAMES.md' ? LIMIT.start : LIMIT.page; if (size(f) > most) bad.push(`${f} has ${size(f)} bytes, but a page has at most ${most}: split it.`); if (f.startsWith('guide/') && !L.some(p => !p.startsWith('guide/') && T[p].includes('`' + f + '`'))) bad.push(`${f} is named by no page outside guide/, so nobody finds it.`); }
  const from = [...L, 'api.d.ts', 'wear.d.ts', 'wear.js', 'frame.js', 'tower/format.js', ...fs.readdirSync(path.join(K, 'tools')).map(f => 'tools/' + f)].filter(f => fs.existsSync(path.join(K, f)));
  for (const f of from) for (const [, p, part] of (T[f] ?? read(K, f)).matchAll(/(?<![\w/.])((?:guide\/)?[\w-]+\.md)`?(?:, "([^"\n]+)")?/g)) { if (!T[p]) { if (p.startsWith('guide/') || /^[A-Z]+\.md$/.test(p) && !['CLAUDE.md', 'KITLOG.md'].includes(p)) bad.push(`${f} sends people to ${p}, which isn't there.`); continue; } if (!part) continue; const t = part.replace(/[,.]$/, ''); /* GAMES.md or NEXT.md with a part: that part may stand on a page of its own */ if (!(p === 'GAMES.md' ? guide(K) : p === 'NEXT.md' ? planned(K) : T[p]).split('\n').some(l => /^(#+ |[-*]{0,2}\s?\*\*)/.test(l) && l.replaceAll('`', '').includes(t.replaceAll('`', '')))) bad.push(`${f} sends people to ${p}, "${t}", but there is no such part.`); }
  return bad;
}
// The rows of the table that follows `head` in a guide: name -> works, next or proposed
export function table(md, head) {
  const at = heads(md, head)[0], out = new Map(); if (!at) return null; let on = false;
  for (const l of md.slice(at.index + at[0].length).split('\n')) { if (!l.startsWith('|')) { if (on) break; continue; } on = true; const [, a, b] = l.split('|'), k = b?.trim().match(/^(Works|Next|Proposed)$/)?.[1].toLowerCase(); if (k) for (const m of a.matchAll(/`([\w.]+)[^`]*`/g)) out.set(m[1], k); } return out;
}
export const read = (K, f) => fs.readFileSync(path.join(K, f), 'utf8'), WORD = { works: 'Works', next: 'Next', proposed: 'Proposed', undefined: 'nothing' };

// window.verse as a game finds it
export function verse(frame, overrides = {}) {
  const win = { requestAnimationFrame() { }, cancelAnimationFrame() { }, performance, setTimeout, clearTimeout, setInterval, clearInterval, MessageChannel: class { port1 = {}; port2 = { postMessage() { } }; }, console, document: { querySelectorAll: () => [] }, addEventListener() { }, HTMLMediaElement: class { play() { } }, HTMLCanvasElement: class { getContext() { } }, dispatchEvent() { }, Event };
  Object.assign(win, overrides); win.window = win; vm.runInNewContext(frame, win); return win.verse;
}
// the street reads a game.json as g, and as c.g or best.g; what it calls (g.fill()) is something else
export const fields = (s, name = 'g') => all(s, new RegExp(`\\b${name}\\??\\.([a-z]\\w*)\\b(?!\\s*\\()`, 'g'));
export const missing = (names, M, say) => [...names].filter(n => !M.has(n)).map(say);
