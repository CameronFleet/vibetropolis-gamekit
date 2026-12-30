import fs from 'node:fs';
import { lex } from './review.mjs';

// Apply after the creator's patches, only to generated files. No new browser
// permission. Never split a read/write pair or truncate a key to make it fit.
export function scopeStorage(files, id, warn = console.warn) {
  const edits = new Map(), existing = new Set(), targets = new Set(), affected = [];
  let ambiguous = false;
  function script(source, offset, positions) {
    if (!source.includes('localStorage')) return;
    const { T, doubts } = lex(source);
    if (doubts.length) ambiguous = true;
    const at = i => T[i]?.v;
    for (let i = 0; i < T.length; i++) {
      if (at(i) !== 'localStorage') continue;
      if (T[i].t !== 'id') {
        if (at(i - 1) === '[') ambiguous = true;
        continue;
      }
      if (['.', '?.'].includes(at(i - 1)) &&
          (!['window', 'self', 'globalThis'].includes(at(i - 2)) || ['.', '?.'].includes(at(i - 3)))) continue;
      const key = T[i + 4];
      if (!['.', '?.'].includes(at(i + 1)) ||
          !['getItem', 'setItem', 'removeItem'].includes(at(i + 2)) || at(i + 3) !== '(' ||
          key?.t !== 'str' || key.v.includes('\\') || ![',', ')'].includes(at(i + 5))) {
        ambiguous = true;
        continue;
      }
      existing.add(key.v);
      if (key.v.startsWith('games/' + id + '/') ||
          (key.v.startsWith(id) && !/^[a-z0-9]/i.test(key.v.slice(id.length))) ||
          /^(?:threejsverse|vibetropolis|verse)/i.test(key.v)) continue;
      const target = id + '.' + key.v;
      // A bound for automatic edits only. Longer user-defined keys remain valid.
      if (Buffer.byteLength(target) > 64) ambiguous = true;
      targets.add(target);
      positions.push(offset + key.pos + 1);
    }
  }
  const read = o => o.text ?? fs.readFileSync(o.path, 'utf8');
  for (const [name, o] of files) {
    if (!/\.(?:m?js|html)$/i.test(name)) continue;
    const text = read(o);
    if (!text.includes('localStorage')) continue;
    const positions = [];
    const before = ambiguous;
    ambiguous = false;
    if (/\.html$/i.test(name)) {
      // Inline event handlers can share keys with code in script tags.
      if (/\son\w+\s*=\s*(?:"[^"]*localStorage|'[^']*localStorage|[^\s>]*localStorage)/i.test(text))
        ambiguous = true;
      const tags = /<!--[\s\S]*?-->|(<script\b[^>]*>)([\s\S]*?)<\/script\s*>/gi;
      for (const m of text.matchAll(tags)) {
        if (!m[1] || /\bsrc\s*=/i.test(m[1])) continue;
        const type = /\btype\s*=\s*["']?([^"'\s>]*)/i.exec(m[1])?.[1];
        if (!type || /^(?:module|(?:text|application)\/javascript)$/i.test(type))
          script(m[2], m.index + m[1].length, positions);
      }
    } else script(text, 0, positions);
    if (positions.length || ambiguous) affected.push(name);
    if (before || (positions.length && (name === 'adapter.js' || name === 'hall.js'))) ambiguous = true;
    if (positions.length) {
      if (text.includes('\ufffd') || Buffer.byteLength(text) + positions.length * (id.length + 1) > 16 * 1024 * 1024)
        ambiguous = true;
      edits.set(o, positions);
    }
  }
  if (!affected.length) return;
  if (ambiguous || [...targets].some(k => existing.has(k))) {
    warn('Storage keys left unchanged. Check dynamic or overlapping keys and keep prefixed keys within 64 UTF-8 bytes for automatic edits. Use verse.save for progress.');
    return { files: affected, changed: false };
  }
  if (!/^[a-z0-9][a-z0-9-]{0,38}[a-z0-9]$/.test(id)) throw Error('Invalid game ID.');
  for (const [o, positions] of edits) {
    const text = read(o);
    let start = 0, result = '';
    for (const pos of positions) {
      result += text.slice(start, pos) + id + '.';
      start = pos;
    }
    o.text = result + text.slice(start);
  }
  warn('Prefixed localStorage keys with ' + id + '. in the generated build. Use verse.save for hosted progress.');
  return { files: affected, changed: true };
}
