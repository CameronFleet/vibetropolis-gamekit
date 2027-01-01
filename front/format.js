// The small front of a 2D game as game.json describes it ("front"): every list, number, rule and default. Plain data in, plain sentences out; no three.js, no files.
// Import, review, street and practice street all read this one file. What the words look like: shape.js, material.js. For makers: guide/flat-game.md.
import { bootError } from './boot-format.js';
import { hash, rgb } from '../tower/format.js';
export const LOT = { width: 8, depth: 8, high: 6, least: 0.82 }; // metres; no front is larger. least: a lot narrower or flatter than that is none
export const TRIS = 3000; // triangles, at most
export const TOP = ['marquee', 'awning', 'sign'], WALL = ['tile', 'brick', 'timber', 'metal'], RIM = ['neon', 'bulbs', 'plain'];
export const SHAPE = { wide: [4.8, 3], square: [3, 3], tall: [2.25, 3] }; // the screen: metres
export const LETTERS = 8; // the neon word on the pier, one letter below the other
const defaults = ['classic', 'shooter', 'tabletop', 'console'];
export const MACHINES = [...defaults, 'couch'];
const RULES = { machine: MACHINES, material: WALL, top: TOP, frame: RIM, screen: Object.keys(SHAPE) };
export const FIELDS = ['art', 'boot', 'colours', 'light', 'word', ...Object.keys(RULES)];
const HEX = /^#[0-9a-f]{6}$/i,
  bright = c => HEX.test(c) && Math.max(...rgb(c)) >= 0.5,
  show = v => JSON.stringify(v)?.slice(0, 40) ?? 'missing';

/** What is wrong with a front, as sentences; an empty list means it is fine. */
export function frontRules(f) {
  if (f === undefined) return [];
  if (!f || typeof f !== 'object' || Array.isArray(f)) return ['front: must be { colours, light, material, top, ... } (guide/flat-game.md)'];
  const e = [],
    no = (k, s) => e.push(`front.${k} ${s}`);
  for (const k of Object.keys(f)) if (!FIELDS.includes(k)) no(k.slice(0, 40), `is unknown. Known here: ${FIELDS.join(', ')}`);
  for (const [k, L] of Object.entries(RULES)) if (f[k] !== undefined && !L.includes(f[k])) no(k, `is ${show(f[k])}, but has to be one of ${L.join(', ')}`);
  if (f.colours !== undefined && !(Array.isArray(f.colours) && [2, 3].includes(f.colours.length) && f.colours.every(c => HEX.test(c))))
    no('colours', `is ${show(f.colours)}, but has to be 2 or 3 colours like "#c8a26a": wall, trim, cloth`);
  if (f.light !== undefined && !bright(f.light)) no('light', `is ${show(f.light)}, but has to be a colour bright enough for a neon sign: one of its three parts at least bb`);
  if (f.word !== undefined && !(typeof f.word === 'string' && /^[\p{L}\p{N}!?&+-]+$/u.test(f.word) && [...f.word].length <= LETTERS))
    no('word', `is ${show(f.word)}, but has to be one word of 1 to ${LETTERS} letters`);
  if (f.boot !== undefined) {
    const problem = bootError(f.boot);
    if (problem) no('boot', problem + ' (guide/cabinet-loading.md)');
  }
  if (f.art !== undefined) {
    const a = f.art;
    if (!a || !['round','stepped','swept'].includes(a.profile) || !['stick','twin','ball'].includes(a.controls))
      no('art','needs profile round, stepped or swept and controls stick, twin or ball');
    else {
      let count = 0, vertices = 0;
      for (const k of ['side','apron','crown']) {
        const list = a[k];
        if (!Array.isArray(list) || list.length > 80 || list.some(p => !Array.isArray(p) || p.length < 8 || p.length > 50 ||
          p.length % 2 || typeof p[0] !== 'string' || !HEX.test(p[0]) || p[1] > 2 ||
          p.slice(1).some(n => !Number.isFinite(n) || n < 0 || n > 100))) {
          no('art.'+k,'needs polygons per guide/cabinet-prompt.md');
          continue;
        }
        count += list.length;
        for (const p of list) vertices += p.length/2 - 1;
      }
      const fins = a.fins ?? [];
      if (!Array.isArray(fins) || fins.length > 16 || fins.some(p => !Array.isArray(p) || p.length<9 || p.length>35 ||
          !(p.length%2) || typeof p[0]!=='string' || !HEX.test(p[0]) || p[1]<0 || p[1]>2 || p[2]<.03 || p[2]>.42 ||
          p.slice(1).some(n=>!Number.isFinite(n)) || p.slice(3).some((v,i)=>i%2?v<0||v>245:v<34||v>69)) ||
          fins.reduce((n,p)=>n+(p.length-3)/2,0)>128) no('art.fins','needs mirrored fins per guide/cabinet-prompt.md');
      if (count > 80 || vertices > 500) no('art','exceeds 80 polygons or 500 vertices');
    }
  }
  return e;
}
// wall, trim, cloth and the neon that go together. Whoever says nothing gets one of them by the game's id, always the same
const LOOKS = [
  { colours: ['#23454a', '#c79a4b', '#a8322d'], light: '#ff5fa8', material: 'tile', top: 'marquee', frame: 'bulbs' },
  { colours: ['#5a2a2c', '#d8b36a', '#1f5c57'], light: '#5dffb8', material: 'brick', top: 'awning', frame: 'neon' },
  { colours: ['#2c2f55', '#b9c0c9', '#c8791f'], light: '#ffc23d', material: 'metal', top: 'marquee', frame: 'neon' },
  { colours: ['#4a3323', '#d9cfae', '#2d5a86'], light: '#4fd8ff', material: 'timber', top: 'awning', frame: 'bulbs' },
  { colours: ['#39294a', '#cf8f5a', '#7a2140'], light: '#ff8f3d', material: 'tile', top: 'sign', frame: 'neon' },
];
/** A whole front from an entry of the register or a game.json: what it says, and good choices for the rest. */
export function frontOf(g) {
  const f = g.front || {},
    base = LOOKS[hash(g.id) % LOOKS.length],
    c = f.colours || base.colours;
  return {
    ...base,
    machine: defaults[hash(g.id) % defaults.length],
    screen: 'wide',
    word: 'PLAY',
    ...f,
    light: f.light || (bright(g.colour) ? g.colour : base.light),
    colours: [c[0], c[1], c[2] || base.colours[2]],
    name: g.name,
    maker: g.maker,
  };
}
