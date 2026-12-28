// What stands on every sign, the same for every game: the game's name large and right under it "by <maker>", in this order, this wording, this proportion. A maker chooses material, letters, light and outline (sign.looks.js), never this.
// arrange() lays out the two for any kind of sign and any letters: it only asks how wide a word is. Nothing here needs a page.
/** The fixed proportions, in heights of the title's letters: how high the maker's letters are, the free space between two rows of the title, between title and maker, above and below, and at the sides */
export const SIGN = { by: .43, row: .34, gap: .4, edge: .36, side: .6, rows: 3, most: 60 }; // rows: a title has at most so many; most: signs a name or a maker may have

const tidy = s => String(s ?? '').trim().replace(/\s+/g, ' '), letters = s => tidy(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, '');
/** The two halves, from game.json or an entry of the register: ['Coin Field', 'by Example']; null without a maker */
export const lineOf = g => tidy(g?.maker) ? [tidy(g.plate ?? g.name), 'by ' + tidy(g.maker)] : null;
/** Both in one, for the map and wherever else it is said */
export const lineText = g => lineOf(g)?.join(' ') ?? tidy(g?.name);

const plain = v => typeof v === 'string' && !!v.trim() && [...v].length <= SIGN.most && !/[<>&\p{Cc}‪-‮⁦-⁩]/u.test(v), show = v => (JSON.stringify(v) ?? 'nothing').slice(0, 70);
/** What is wrong with `maker` and `plate`, as sentences */
export function lineRules(g) {
  const bad = []; if (g.maker === undefined) bad.push('"maker" is missing: say who made the game, for example "maker": "Your Name". It stands on your tower\'s sign, under the name (TOWER.md)'); else if (!plain(g.maker)) bad.push(`"maker" is ${show(g.maker)}, but has to be the name of who made the game: plain text, 1 to ${SIGN.most} signs, no <, > or &`);
  if (g.plate !== undefined) if (!plain(g.plate)) bad.push(`"plate" is ${show(g.plate)}, but has to be plain text, 1 to ${SIGN.most} signs, no <, > or &`); else if (letters(g.plate) !== letters(g.name)) bad.push(`"plate" is ${show(g.plate)}, but has to be the game's name, ${show(g.name)}, with the same letters: only spaces, capitals and punctuation may differ`);
  return bad;
}

/** Where everything stands on a sign: { rows: [{ text, by, x, y, size }], ratio, size }. In shares of the sign's height, from its upper left corner: x the middle of a row, y the foot of its letters, size how high its capitals are; ratio: width by height, just as wide as the words need.
 *  wide(text): how wide it is with letters 1 high. shape: the width by height one would like; the title breaks into rows (or into `rows`) so that its letters come out as large as they can in it */
export function arrange([title, by], wide, shape = 3, rows = 0) {
  const W = title.split(' '), B = SIGN, cuts = (n, from = 0) => n === 1 ? [[W.slice(from).join(' ')]] : Array.from({ length: Math.max(0, W.length - from - n + 1) }, (_, i) => cuts(n - 1, from + i + 1).map(r => [W.slice(from, from + i + 1).join(' '), ...r])).flat(); let best = null;
  for (let n = 1; n <= Math.min(B.rows, W.length); n++) { if (rows && n !== Math.min(rows, W.length)) continue; const high = 2 * B.edge + n + (n - 1) * B.row + B.gap + B.by; for (const R of cuts(n)) { const w = Math.max(...R.map(wide), wide(by) * B.by) + 2 * B.side, size = Math.min(shape / w, 1 / high) * (R.slice(0, -1).some(r => /[,:;.!?–-]$/.test(r)) ? 1.3 : 1); /* a title breaks after its comma if it can */ if (!best || size > best.size + 1e-6 || size > best.size - 1e-6 && w < best.w) best = { R, w, size, high }; } }
  const { R, w, high } = best, s = 1 / high, x = w * s / 2; return { ratio: w * s, size: s, rows: [...R.map((text, i) => ({ text, by: false, x, y: (B.edge + 1 + i * (1 + B.row)) * s, size: s })), { text: by, by: true, x, y: (high - B.edge) * s, size: B.by * s }] };
}
