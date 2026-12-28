// Can a file be read at all? With the line where it breaks. For the import, build.sh, the review and the store. Nothing is run.
const lineAt = (s, i) => s.slice(0, i).split('\n').length;
/** What is wrong with a script, as { line, why }, or null. It is read as the browser will read it: as a module. */
export function syntax(src) {
  try { new Bun.Transpiler({ loader: 'js' }).transformSync(src + '\nexport {};'); return null; } catch (e) { const f = e.errors?.[0] || e; return { line: Math.min(f.position?.line || 1, src.trimEnd().split('\n').length), why: String(f.message).split('\n')[0] }; }
}
/** Where JSON breaks: { line, why }. Only asked once JSON.parse has refused it. */
export function slip(s) {
  let i = 0; const stop = (why, at = i) => { throw { at, why: at >= s.length ? 'the file ends too early' : why }; }, gap = () => { while (/[ \t\r\n]/.test(s[i] || '')) i++; }, take = r => { r.lastIndex = i; const m = r.exec(s); if (m) i += m[0].length; return !!m; };
  const text = () => { if (!take(/"(?:[^"\\\x00-\x1f]|\\(?:["\\/bfnrt]|u[0-9a-f]{4}))*"/iy)) stop('a text that never ends, or has a line break or a wrong \\ in it'); };
  const list = (end, one) => { i++; gap(); if (s[i] === end) { i++; return; } for (;;) { gap(); if (s[i] === end) stop(`a comma too many before the ${end}`); one(); const at = i; gap(); if (s[i] === ',') i++; else if (s[i] === end) { i++; return; } else if (i >= s.length) stop(''); else stop(`a comma or a ${end} is missing`, at - 1); } };
  const value = () => { gap(); const c = s[i]; if (c === '{') list('}', () => { if (s[i] !== '"') stop('a name in "double quotes" has to stand here'); text(); gap(); if (s[i] !== ':') stop('a : is missing after the name'); i++; value(); }); else if (c === '[') list(']', value); else if (c === '"') text(); else if (!take(/(?:-?(?:0|[1-9]\d*)(?:\.\d+)?(?:e[-+]?\d+)?|true|false|null)(?![\w.])/iy)) stop(s.startsWith('//', i) || s.startsWith('/*', i) ? 'JSON has no comments' : 'a value has to stand here: a "text", a number, true, false, [ or {'); };
  try { value(); gap(); if (i < s.length) stop('something follows after the end'); return { line: 1, why: 'it cannot be read' }; } catch (e) { if (e.at === undefined) throw e; return { line: lineAt(s, e.at), why: e.why }; }
}
/** JSON.parse that says where: "games/x/game.json is not JSON, line 3: a comma or a } is missing" */
export function json(s, name) { try { return JSON.parse(s); } catch { const { line, why } = slip(s); throw Object.assign(Error(`${name} is not JSON, line ${line}: ${why}`), { line, why }); } }
