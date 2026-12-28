// The game's own controls, as game.json lists them: "controls": [{ "does": "Move", "keys": ["W", "A", "S", "D"], "touch": "Left stick" }, ...]
import { meant } from './fields.mjs';
// The street shows them on a signpost before the turn and on a card as the player takes over. One to five, the most important first.
// One check for the import, the review and the store. Returns what is wrong, as sentences; an empty list means it is fine.
export const MOST = { controls: 5, does: 16, keys: 6, key: 12, touch: 24 };
const plain = (t, most) => typeof t === 'string' && t.trim() === t && t.length > 0 && [...t].length <= most && !/[<>&\p{C}\p{Zl}\p{Zp}]/u.test(t);
// "keys" may also be one text with commas ("Left, Right"), as the first examples had it
export const keyList = k => typeof k === 'string' ? k.split(',').map(s => s.trim()) : k;
export function controlsRules(L) {
  if (L === undefined) return [];
  if (!Array.isArray(L) || !L.length || L.length > MOST.controls) return [`"controls" must be a list of one to ${MOST.controls}`];
  const bad = [];
  L.forEach((c, i) => {
    const no = t => bad.push(`"controls", ${i + 1}: ${t}`); if (!c || typeof c !== 'object' || Array.isArray(c)) return no('must be { does, keys, touch }');
    for (const k in c) if (!['does', 'keys', 'touch'].includes(k)) no(`unknown "${k.slice(0, 20)}"${meant(k, ['does', 'keys', 'touch'])}`);
    if (!plain(c.does, MOST.does)) no(`"does" must be plain text, up to ${MOST.does} signs`);
    if (c.keys !== undefined && !(L => Array.isArray(L) && L.length && L.length <= MOST.keys && L.every(k => plain(k, MOST.key)))(keyList(c.keys))) no(`"keys" must be one to ${MOST.keys} names of keys, each up to ${MOST.key} signs of plain text`);
    if (c.touch !== undefined && !plain(c.touch, MOST.touch)) no(`"touch" must be plain text, up to ${MOST.touch} signs`);
    if (c.keys === undefined && c.touch === undefined) no('needs "keys", "touch" or both');
  });
  return bad;
}
// what is no mistake but leaves players without a word
export function controlsMissing(L) {
  if (L === undefined) return ['game.json has no "controls": players see no signpost and no card with the controls (guide/controls.md)'];
  return [['keys', 'on a computer'], ['touch', 'on a phone']].filter(([k]) => Array.isArray(L) && !L.some(c => c?.[k])).map(([k, where]) => `"controls" names no ${k}: nothing is shown ${where}`);
}
