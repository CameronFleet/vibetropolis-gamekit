// The files of Coin Field as the guide shows them. kit.test.mjs compares them with the real ones.   bun test/example.mjs   writes the real ones into the guide: run it after every change to example/coinfield/ or games/coinfield/.
import fs from 'node:fs'; import path from 'node:path';
const PAGES = ['guide/example-game.md', 'guide/example.md'], BLOCK = /(`([^`\n]+)`\n```\w+\n)([\s\S]*?)```/g, where = f => f.includes('/') ? f : 'example/coinfield/' + f;
// every file shown: { page, file, text }. A page that is gone is an error
export const shown = K => PAGES.flatMap(page => [...fs.readFileSync(path.join(K, page), 'utf8').matchAll(BLOCK)].map(m => ({ page, file: where(m[2]), text: m[3] })));
if (import.meta.main) { const K = path.resolve(import.meta.dir, '..'); for (const page of PAGES) { const f = path.join(K, page), s = fs.readFileSync(f, 'utf8'), t = s.replace(BLOCK, (_, head, name) => head + fs.readFileSync(path.join(K, where(name)), 'utf8') + '```'); if (t !== s) { fs.writeFileSync(f, t); console.log('written anew: ' + page); } } }
