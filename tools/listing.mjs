// The local preview, upload form and publication worker share this vocabulary.
// The companion lives in GameKit's proof folder, outside the served game.
export const vocabulary = {
  genre:
    'action shooter fighting hack-and-slash survival adventure exploration rpg open-world narrative puzzle logic physics word matching maze strategy tower-defence rts turn-based management racing driving flying stunt sports football basketball golf skateboarding simulation building farming life-sim sandbox platformer runner parkour arcade rhythm idle party card board'.split(
      ' ',
    ),
  setting: ['fantasy', 'historical', 'sci-fi', 'modern', 'space', 'nature', 'abstract'],
  experience: ['relaxing', 'challenging', 'creative', 'fast-paced', 'story-rich'],
  session: ['under-5', '5-15', '15-30', '30-plus', 'open-ended'],
  devices: ['keyboard', 'touch', 'controller'],
  saves: ['none', 'local', 'synced', 'progress'],
  style: ['tablet', 'crystal', 'circuit', 'track', 'neon', 'enamel'],
  material: ['marble', 'stone', 'metal', 'glass', 'enamel', 'wood'],
  trim: ['bronze', 'silver', 'cyan', 'gold', 'coral', 'mint'],
  lighting: ['warm', 'cool', 'natural'],
  ornament: ['laurel', 'star', 'grid', 'flag', 'wings', 'flame'],
};
export const label = (s) =>
  ({
    rpg: 'RPG',
    rts: 'RTS',
    'sci-fi': 'Sci-fi',
    'under-5': 'Under 5 min',
    '5-15': '5–15 min',
    '15-30': '15–30 min',
    '30-plus': '30+ min',
    'open-ended': 'Open-ended',
    solo: 'Solo',
    match: 'Match',
    'shared-world': 'Shared world',
    synced: 'Synced saves',
    local: 'Local saves',
    progress: 'Progress saved',
    none: 'No saves',
  })[s] ||
  String(s)
    .replaceAll('-', ' ')
    .replace(/^./, (c) => c.toUpperCase());
export const publicRepo = (s) =>
  typeof s === 'string' &&
  /^https:\/\/github\.com\/[a-zA-Z0-9][a-zA-Z0-9-]{0,38}\/[a-zA-Z0-9_][a-zA-Z0-9._-]{0,99}$/.test(s);
function check(ok, field) {
  if (!ok) throw Error('Check ' + field + ' in proof/listing.json. Use the GameKit listing editor.');
}
function record(o, keys) {
  check(
    o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).every((k) => keys.includes(k)),
    keys.join(', '),
  );
}
function text(s, n) {
  return (
    typeof s === 'string' &&
    s.trim() === s &&
    s.length > 0 &&
    [...s].length <= n &&
    !/[<>\p{C}\p{Zl}\p{Zp}]|https?:|www\./iu.test(s)
  );
}
function choice(key, v) {
  check(vocabulary[key].includes(v), key);
}
function many(key, vs, max, min = 0) {
  check(Array.isArray(vs) && vs.length >= min && vs.length <= max && new Set(vs).size === vs.length, key);
  for (const v of vs) choice(key, v);
}
export function validateListing(l, g) {
  record(l, ['discovery', 'multiplayer', 'capabilities', 'board', 'provenance']);
  const { discovery: d, multiplayer: m, capabilities: c, board: b, provenance: p } = l;
  record(d, ['summary', 'genre', 'tags', 'setting', 'experience', 'session']);
  check(text(d.summary, 150), 'summary');
  choice('genre', d.genre);
  many('genre', d.tags, 3);
  check(!d.tags.includes(d.genre), 'tags');
  many('setting', d.setting, 2);
  many('experience', d.experience, 3);
  choice('session', d.session);
  record(m, ['mode', 'maxPlayers']);
  check(['shared-world', 'solo', 'match'].includes(m.mode), 'multiplayer');
  if (m.mode === 'match')
    check(
      Number.isInteger(m.maxPlayers) && m.maxPlayers >= 2 && m.maxPlayers <= (g.view === '3d' ? 100 : 8),
      'match size',
    );
  else check(m.maxPlayers === undefined, 'maxPlayers');
  check(m.mode !== 'shared-world' || g.view === '3d', 'shared world');
  if (g.players !== undefined)
    check(
      (g.players === 'single') === (m.mode === 'solo') &&
        !g.players.turns &&
        !g.players.share &&
        (m.mode !== 'match' || !g.players.room || g.players.room === m.maxPlayers),
      'players and multiplayer',
    );
  record(c, ['devices', 'saves', 'accessibility']);
  many('devices', c.devices, 3, 1);
  choice('saves', c.saves);
  if (c.accessibility !== undefined) check(text(c.accessibility, 120), 'accessibility');
  const parts = ['style', 'material', 'trim', 'lighting', 'ornament'];
  record(b, parts);
  for (const k of parts) choice(k, b[k]);
  record(p, ['originalAuthor', 'portedBy', 'repository', 'revision', 'licences', 'aliases']);
  check(text(p.originalAuthor, 80), 'original author');
  if (p.portedBy !== undefined) check(text(p.portedBy, 80), 'porter');
  if (p.repository !== undefined) check(publicRepo(p.repository), 'public repository');
  if (p.revision !== undefined)
    check(
      p.repository && typeof p.revision === 'string' && /^[0-9a-f]{7,40}$/.test(p.revision),
      'source revision',
    );
  if (p.aliases !== undefined) {
    check(p.repository && p.revision?.length === 40 && Array.isArray(p.aliases) && p.aliases.length <= 12, 'alias sources');
    for (const a of p.aliases) {
      record(a, ['credit', 'alias', 'evidence']);
      check(text(a.credit, 80) && text(a.alias, 80) && text(a.evidence, 200), 'author alias');
    }
  }
  check(Array.isArray(p.licences) && p.licences.length >= 1 && p.licences.length <= 24, 'component credits');
  for (const item of p.licences) {
    record(item, ['what', 'licence', 'by']);
    for (const k of ['what', 'licence', 'by']) check(text(item[k], 200), k);
  }
  check(new TextEncoder().encode(JSON.stringify(l)).length <= 16384, 'listing size');
  return l;
}

// A stable host-owned design even without a public listing. Never infer
// authorship, play mode, controls, rights or discovery tags from the design.
export function boardFor(game) {
  if (game.board) return game.board;
  const styles =
    game.view === '2d'
      ? [
          ['neon', 'glass', 'mint', 'cool', 'wings'],
          ['enamel', 'enamel', 'gold', 'warm', 'flame'],
        ]
      : [
          ['tablet', 'marble', 'bronze', 'warm', 'laurel'],
          ['crystal', 'glass', 'silver', 'cool', 'star'],
          ['circuit', 'metal', 'cyan', 'cool', 'grid'],
          ['track', 'metal', 'coral', 'natural', 'flag'],
        ];
  let hash = 0;
  for (const c of game.id) hash = (Math.imul(31, hash) + c.charCodeAt(0)) >>> 0;
  const [style, material, trim, lighting, ornament] = styles[hash % styles.length];
  return { style, material, trim, lighting, ornament };
}
