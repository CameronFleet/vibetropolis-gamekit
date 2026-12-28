// Addresses that would look in the wrong place. A game's page stands in a frame of the street's page, so an address given as text starts at the street: it needs {{base}} in front (patch.json).
// forgotten(files, read, base): files: the names in the finished game, read(name): its text, base: games/<id>/. Returns one sentence for each address that names a file of the game and lacks the base.
// It reads the text only, so it finds the usual ways to write an address and never one that is put together while the game runs.
const PAGE = [/\b(?:src|href|poster|data-src)\s*=\s*["']([^"'<>]+)["']/g], CODE = [/\b(?:fetch|load|loadAsync|loadFile|importScripts)\(\s*["'`]([^"'`$]+)["'`]/g, /\bnew\s+(?:Shared)?(?:Worker|Audio|Request)\(\s*["'`]([^"'`$]+)["'`]/g, /\.(?:src|href)\s*=\s*["'`]([^"'`$]+)["'`]/g, /\.open\(\s*["']GET["']\s*,\s*["'`]([^"'`$]+)["'`]/g];
export function forgotten(files, read, base) {
  const has = new Set(files), out = [], look = (f, s, L) => { for (const re of L) for (const [, a] of s.matchAll(re)) { const n = a.replace(/^(\.\/)+|[?#].*$/g, ''); if (!a.startsWith(base) && has.has(n)) out.push(`${f} asks for "${a}", which the browser looks for in the street and not in the game. In patch.json put {{base}} in front: "${'{{base}}'}${n}"`); } };
  for (const f of files) {
    if (f === 'index.html') { const s = read(f); look(f, s, PAGE); for (const [, m] of s.matchAll(/<script[^>]*type\s*=\s*["']importmap["'][^>]*>([\s\S]*?)<\/script>/g)) { let I; try { I = JSON.parse(m).imports || {}; } catch { continue; } for (const a of Object.values(I)) { const n = String(a).replace(/^(\.\/)+/, ''); if (!n.startsWith(base) && (has.has(n) || (n.endsWith('/') && files.some(x => x.startsWith(n))))) out.push(`${f}, import map: "${a}" is looked for in the street and not in the game. In patch.json: "./{{base}}${n}"`); } } }
    if (f === 'index.html' || /\.m?js$/.test(f)) look(f, read(f), CODE);
  }
  return [...new Set(out)];
}
