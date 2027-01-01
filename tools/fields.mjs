// Every field game.json may have, so that a slip of the pen ("huds", "hud.exept") is told and not quietly passed over. The same names as Manifest and what hangs on it in api.d.ts: test/fields.test.mjs compares the two.
// tower, controls and a mouth's gate have rules of their own (tower/format.js, controls.mjs, gate.mjs).
const RGBS = ['cool', 'warm', 'sun', 'sky', 'haze', 'exp', 'time'], SOUND = ['water', 'town', 'embers', 'hum', 'cicada', 'wind', 'surf', 'gulls'];
import { couchRules } from '../front/couch.js';
import { viewRules } from './view.mjs';
export const FIELDS = {
  '': ['id', 'name', 'maker', 'plate', 'canvas', 'controls', 'from', 'to', 'wide', 'load', 'screen', 'site', 'colour', 'tower', 'plot', 'style', 'state', 'test', 'kind', 'camera', 'picture', 'body', 'still', 'kit', 'mouths', 'seconds', 'air', 'size', 'hud', 'further', 'hall', 'way', 'line', 'memory', 'skill', 'keepsakes', 'reads', 'reports', 'players', 'servers', 'licence', 'source'],
  couch: ['mode', 'minPlayers', 'cards', 'design'],
  players: ['room', 'share', 'turns'],
  hud: ['pieces', 'except', 'map'], way: ['file', 'scenes', 'word', 'marks'], screen: ['at', 'turn', 'size'], plot: ['key', 'avenue', 'no', 'at', 'yaw', 'height', 'limit'],
  hall: ['arch', 'wood', 'bronze', 'stone', 'flame', 'room', 'stem', 'green', 'leaves', 'sky', 'light', 'sound', 'floor', 'roofs', 'cloth', 'shutter'], 'hall.floor': ['half', 'shade', 'tracks', 'worn', 'litter', 'mosaic', 'drains', 'litterColours', 'mosaicColours'], 'hall.light': RGBS, 'hall.sound': SOUND,
  style: ['ground', 'stone', 'top', 'lamp', 'plants', 'time', 'round', 'tall', 'sound', 'light', 'build', 'turn', 'look'], 'style.sound': SOUND, // light, build, turn, look: a full style, as our own places have it
  mouths: ['id', 'side', 'kind', 'x', 'y', 'z', 'yaw', 'width', 'free', 'gate'] };
FIELDS[''].push('view', 'front', 'couch', 'resumePosition', 'renderer'); // 2D and 3D games: view.mjs. What is in "front" has rules of its own, front/format.js
export const LISTED = ['lot', 'arcadeKey', 'here', 'build', 'stamp', 'road', 'place', 'closes', 'say', 'start', 'built']; // the register adds these; in game.json nobody reads them
export const PLANNED = ['screen', 'picture', 'body', 'still', 'servers']; // [next] or [proposed] in api.d.ts. kit, kind, memory and source are too, but the guide asks for them already
/** The word somebody may have meant, or ''. Counts letters that are missing, too many, other ones or swapped. */
export function near(word, known) {
  const far = (a, b) => { const D = [Array.from({ length: b.length + 1 }, (_, j) => j)]; for (let i = 1; i <= a.length; i++) { D[i] = [i]; for (let j = 1; j <= b.length; j++) { D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) D[i][j] = Math.min(D[i][j], D[i - 2][j - 2] + 1); } } return D[a.length][b.length]; };
  const w = String(word).slice(0, 40).toLowerCase(), [best] = known.map(k => [far(w, k.toLowerCase()), k]).sort((a, b) => a[0] - b[0]); return best && best[0] <= (Math.min(w.length, best[1].length) < 4 ? 1 : 2) ? best[1] : '';
}
export const meant = (word, known) => { const n = near(word, known); return n ? `: did you mean "${n}"?` : ''; };
const obj = v => v && typeof v === 'object' && !Array.isArray(v);
export const SKILLS = ['combat', 'intelligence', 'adventure', 'agility'];
const SLOTS = ['hat', 'back', 'hand', 'mark', 'top', 'feet'];
const PRICES = [25, 50, 75, 100, 150, 200];
const ITEM = ['id', 'name', 'slot', 'colour', 'price', 'limit', 'art'];
const hex = v => typeof v === 'string' && /^#[a-f0-9]{6}$/i.test(v);
const common = ['shape', 'mat', 'colour', 'at', 'turn', 'both', 'smooth', 'seg'];
const shapes = { ball: ['size'], box: ['size', 'edge'], plate: ['outline', 'thick'], tube: ['path', 'r', 'loop'], loft: ['rings', 'folds'] };
const materials = ['metal', 'leather', 'cloth', 'felt', 'plain', 'glaze'];
const integer = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
const cm = x => Number.isFinite(x) && Math.abs(x) <= 150;
const positive = x => cm(x) && x > 0;
const vector = (v, n = 3) => Array.isArray(v) && v.length === n && v.every(cm);
const points = (v, min, check) => Array.isArray(v) && v.length >= min && v.length <= 48 && v.every(check);
const ring = v => Array.isArray(v) && v.length >= 3 && v.length <= 7 && v.every(cm) &&
  v[1] >= 0 && v[2] >= 0 && (v.length < 6 || v[5] >= 1) && (v.length < 7 || Math.abs(v[6]) <= 1);

// Only static, bounded drawing data enters the shared catalogue.
function partError(p) {
  if (!obj(p) || typeof p.shape !== 'string' || !Object.hasOwn(shapes, p.shape)) return 'needs a known shape';
  for (const key of Object.keys(p)) if (!common.includes(key) && !shapes[p.shape].includes(key))
    return 'has unknown field "' + key.slice(0, 40) + '"';
  if (!hex(p.colour) || !materials.includes(p.mat)) return 'needs a #rrggbb colour and a known mat';
  if (p.at !== undefined && !vector(p.at)) return 'needs at as [x,y,z] in cm';
  if (p.turn !== undefined && !(Array.isArray(p.turn) && p.turn.length === 3 && p.turn.every(Number.isFinite)))
    return 'needs turn as [rx,ry,rz] in degrees';
  for (const k of ['both', 'loop']) if (p[k] !== undefined && typeof p[k] !== 'boolean') return 'needs a boolean for ' + k;
  for (const [k, lo, hi] of [['seg',6,48], ['smooth',1,5], ['folds',1,48]])
    if (p[k] !== undefined && !integer(p[k], lo, hi)) return 'needs ' + k + ' from ' + lo + ' to ' + hi;
  if (p.shape === 'loft') {
    if (!points(p.rings, 2, ring)) return 'needs 2–48 rings with height and two radii';
  } else if (p.shape === 'tube') {
    if (!points(p.path, p.loop ? 3 : 2, v => vector(v))) return 'needs a path of 2–48 XYZ points or 3–48 for a loop';
    if (!positive(p.r) && !(Array.isArray(p.r) && p.r.length === p.path.length && p.r.every(r => cm(r) && r >= 0) && p.r.some(positive)))
      return 'needs a radius or one radius per path point';
  } else if (p.shape === 'plate') {
    if (!positive(p.thick) || !points(p.outline, 3, v => vector(v, 2))) return 'needs thick and an outline of 3–48 XY points';
  } else {
    if (!vector(p.size) || !p.size.every(positive)) return 'needs three positive sizes';
    if (p.shape === 'box' && !(cm(p.edge) && p.edge >= 0)) return 'needs a nonnegative bevel edge';
  }
}
function artRules({ art }, at, bad) {
  if (!Array.isArray(art) || !art.length || art.length > 120) return bad.push(at + ' must have 1 to 120 parts');
  for (const [i, part] of art.entries()) {
    const why = partError(part);
    if (why) bad.push(at + '[' + i + '] ' + why);
  }
}
// Also used by saveGame before reserving a plot. No grants, timers or exchange rates in the manifest.
export function economyRules(g) {
  const bad = [];
  if (!SKILLS.includes(g.skill)) bad.push('"skill" must be one of ' + SKILLS.join(', '));
  if (g.keepsakes === undefined) return bad;
  if (!Array.isArray(g.keepsakes) || g.keepsakes.length > 5)
    return [...bad, '"keepsakes" must list at most five cosmetic items'];
  const ids = new Set();
  for (const [i, item] of g.keepsakes.entries()) {
    const at = 'keepsakes[' + i + ']';
    if (!obj(item)) { bad.push(at + ' must be an object'); continue; }
    for (const key of Object.keys(item)) if (!ITEM.includes(key))
      bad.push('"' + at + '.' + key.slice(0, 40) + '" is unknown' + meant(key, ITEM));
    if (typeof item.id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,39}$/.test(item.id))
      bad.push(at + '.id must be 1 to 40 lowercase letters, digits or dashes, starting with a letter or digit');
    else if (ids.has(item.id)) bad.push(at + '.id must be unique within this game');
    ids.add(item.id);
    if (typeof item.name !== 'string' || !item.name.trim() || item.name.length > 60 || /[<>\x00-\x1f]/.test(item.name))
      bad.push(at + '.name must be 1 to 60 characters of plain text');
    if (!SLOTS.includes(item.slot)) bad.push(at + '.slot must be one of ' + SLOTS.join(', '));
    if (!hex(item.colour)) bad.push(at + '.colour must be #rrggbb');
    if (item.art !== undefined && SLOTS.includes(item.slot)) artRules(item, at + '.art', bad);
    if (!PRICES.includes(item.price)) bad.push(at + '.price in VTBITs must be one of ' + PRICES.join(', '));
    if (item.limit !== undefined && (!Number.isSafeInteger(item.limit) || item.limit < 1))
      bad.push(at + '.limit must be a positive whole number');
  }
  return bad;
}

export function fieldRules(g) {
  const bad = [], look = (o, at, name = at) => { if (obj(o)) for (const k of Object.keys(o)) if (!FIELDS[at].includes(k) && (at || !LISTED.includes(k))) bad.push(`"${name && name + '.'}${k.slice(0, 40)}" is unknown${meant(k, FIELDS[at]) || `. Known ${at ? 'here' : 'in game.json'}: ${FIELDS[at].join(', ')}`}`); };
  for (const at of Object.keys(FIELDS)) if (at !== 'mouths') look(at ? at.split('.').reduce((o, k) => o?.[k], g) : g, at); if (Array.isArray(g.mouths)) g.mouths.forEach((q, i) => look(q, 'mouths', `mouths[${i}]`));
  if (g.reads !== undefined && (!Array.isArray(g.reads) || g.reads.length > 64 ||
      g.reads.some(id => typeof id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(id))))
    bad.push('"reads" must list up to 64 game ids');
  if (g.reports !== undefined) {
    if (!obj(g.reports) || Object.keys(g.reports).length > 24) bad.push('"reports" must declare up to 24 fields');
    else for (const [field, rule] of Object.entries(g.reports)) {
      if (field === 'stamps') {
        if (!Array.isArray(rule) || rule.length > 64 || rule.some(v => typeof v !== 'string' || !v || v.length > 40))
          bad.push('"reports.stamps" must list up to 64 names of 1 to 40 characters');
      } else if (field === 'items' || !/^[a-z][a-zA-Z0-9]{0,23}$/.test(field) || !obj(rule) ||
          Object.keys(rule).some(k => !['max', 'perHour'].includes(k)) || !Number.isFinite(rule.max) || rule.max < 0 ||
          (rule.perHour !== undefined && (!Number.isFinite(rule.perHour) || rule.perHour < 0)))
        bad.push('Invalid report field "' + field.slice(0, 40) + '". Give a non-negative max and optional perHour.');
    }
  }
  if (g.renderer !== undefined && !['webgl2', 'webgpu'].includes(g.renderer))
    bad.push('"renderer" must be "webgl2" or "webgpu"');
  if (g.resumePosition !== undefined && (g.view === '2d' || typeof g.resumePosition !== 'boolean'))
    bad.push('"resumePosition" must be true or false and only applies to 3D games');
  bad.push(...couchRules(g));
  const p = g.players, limit = g.view === '2d' || p?.turns ? 8 : 100;
  if (p !== undefined && p !== 'single') {
    if (!obj(p)) bad.push('"players" must be "single" or an object');
    else {
      if (p.room !== undefined && (!Number.isInteger(p.room) || p.room < 2 || p.room > limit)) bad.push('"players.room" must be an integer from 2 to ' + limit);
      if (p.turns !== undefined && typeof p.turns !== 'boolean') bad.push('"players.turns" must be true or false');
      if (p.turns && p.share === false) bad.push('"players.turns" needs shared state');
      if (p.share !== undefined && typeof p.share !== 'boolean') bad.push('"players.share" must be true or false');
    }
  }
  return [...bad, ...viewRules(g), ...economyRules(g)];
}
export const fieldsMissing = g => [...PLANNED.filter(k => g[k] !== undefined).map(k => k === 'servers' ? '"servers": not yet. It is only proposed: the practice street lets no other address through, and at the review a person decides' : `"${k}": not yet. It is planned, and nobody reads it today (NEXT.md)`), ...LISTED.filter(k => g[k] !== undefined).map(k => `"${k}" is the register's to write: take it out`)];
