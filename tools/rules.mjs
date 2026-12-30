import { canvasSelector } from './package-files.mjs';
// Everything in game.json that has a rule, in one call. For the import, the review and the store, so all three say the same.
//   bad: it can't come in like this. say: no mistake, but players miss something.
import { controlsRules, controlsMissing } from './controls.mjs'; import { mouthRules, mouthMissing } from './gate.mjs'; import { towerRules, towerMissing } from '../tower/format.js'; import { lineRules } from '../tower/sign.words.js'; import { fieldRules, fieldsMissing, meant } from './fields.mjs';
export const gameRules = g => !g || typeof g !== 'object' || Array.isArray(g) ? { bad: ['game.json must be one object: { "id": ... }'], say: [] } : ({
  bad: [...fieldRules(g), ...lineRules(g), ...controlsRules(g.controls), ...towerRules(g.tower, g.name), ...(typeof g.tower === 'string' ? ['"tower" is a word, but has to be your tower as data: { "shape": ... } (TOWER.md)'] : []), ...mouthRules(g.mouths)],
  say: [...(g.view === '3d' && g.players === undefined ? ['Choose "players" in game.json. Omission means solo. Use "single" for a solo game or {} with a shared-world listing for nearby visitors. See guide/listing.md.'] : []), ...fieldsMissing(g), ...controlsMissing(g.controls), ...(flat(g) ? [] : [...towerMissing(g.tower), ...mouthMissing(g.mouths)])] });
// Shared preflight for the creator site and upload API. The publishing worker
// checks these rules again against the frozen upload.
export function manifestIssues(game, id) {
  const { bad } = gameRules(game);
  if (game?.id !== id) bad.unshift('Set the ID to ' + id + ' to match this draft.');
  if (game?.canvas && !canvasSelector(game.canvas)) bad.push('Choose a simple canvas tag, class or ID.');
  if (game?.way?.file !== undefined && (game.view !== '3d' || game.way.file !== 'hall.js'))
    bad.push('Custom halls require a 3D game and way.file set to hall.js.');
  return bad.map(reason => ({ file:'seam/game.json', rule:'game-json', severity:'critical', owner:'creator',
    blocking:true, reason, action:'Correct the field in game.json and reselect the package.' }));
}
import { flat } from './view.mjs';
/** The list of licences that comes with a game: fields nobody knows, as sentences. What each may hold, the store checks itself */
export const licenceRules = L => Array.isArray(L) ? L.flatMap((l, i) => Object.keys(l && typeof l === 'object' ? l : {}).filter(k => !['what', 'licence', 'by'].includes(k)).map(k => `"licences", ${i + 1}: unknown "${k.slice(0, 40)}"${meant(k, ['what', 'licence', 'by']) || '. Known here: what, licence, by'}`)) : [];
