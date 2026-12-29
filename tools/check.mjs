import { gameAvatar } from './avatar.mjs';
import { listingFor } from './listed.mjs';
// The files in games/<id>/ before anything is made of them, for the import (game.mjs) and for build.sh: both stop at the same things, with the same sentences.
import fs from 'node:fs'; import { json, syntax } from './parse.mjs'; import { gameRules } from './rules.mjs'; import { tryBuilding } from './building.mjs';
export async function check(R, id) {
  const at = `games/${id}/`, dir = R + at, info = json(fs.readFileSync(dir + 'game.json', 'utf8'), at + 'game.json'), stop = (f, L) => { if (L.length) throw Error(`${at}${f}\n` + L.map(t => '  ' + t.replace(/^game\.json: /, '')).join('\n')); };
  const { bad, say } = gameRules(info); stop('game.json', bad); const T = await tryBuilding(info); stop('game.json', T.bad); if (info.way?.file !== undefined && (info.way.file !== 'hall.js' || !fs.existsSync(dir + 'hall.js'))) stop('game.json', ['"way.file" is "hall.js", and that file lies beside game.json']);
  for (const f of ['adapter.js', 'hall.js']) if (fs.existsSync(dir + f)) { const e = syntax(fs.readFileSync(dir + f, 'utf8')); if (e) throw Error(`${at}${f}:${e.line}: can't be read as a script: ${e.why}`); }
  gameAvatar(dir);
  const presentation=listingFor(dir,info);
  return { info, presentation, say, tower: T.say.filter(t => /^(tower|front): /.test(t)) };
}
