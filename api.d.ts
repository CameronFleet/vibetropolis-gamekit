// The types of the two APIs in GAMES.md and, for what is still to come, NEXT.md. Only types: nothing here is loaded or run.
// [works] runs today. [next] is defined here but not built. [proposed] is not decided yet. Both: call it as verse.name?.(), and don't rely on an answer yet.
// [frame] can only ever work inside the game's own frame; everything else is plain data and could cross a message channel.
// [host] is between the street and frame.js: a game never calls or sets it. It stands here so that nothing in `verse` is without a word.
// The world's own build compares this file with the code and the guides.

// ───────────── Passport API: who you are, in every game ─────────────

import type { Sizes } from './wear.js';

/** What a game is told about the player: verse.me, and the argument of enter(). A copy: changing it changes nothing. */
export interface Passport {
  /** [works] A signed-in player's identifier for this game alone. */
  id?: string;
  /** [works] Version of this shape. */
  v: 1;
  /** [works] At most 16 letters, or '' while the player has no name. Show it as text, never as HTML. */
  name: string;
  /** [works] */
  look: Look;
  /** [works] What each game last reported, by game id. Claims, not proof: read them, don't hand out power for them. */
  stats: Record<string, Report>;
  /** [works] The four city skill levels, when available. Only the city awards XP. */
  readonly skills?: Readonly<Record<Skill, number>>;
  /** [works] Only in changed(me): goes up by one with every change of the player's figure while your game is loaded. In enter() it isn't there yet. */
  body?: number;
  /** [next] What the street itself has seen. */
  shared?: Shared;
}
/** Colours are 0xRRGGBB numbers in sRGB. */
export interface Look {
  /** [works] Main and second colour of the clothes. */
  cloth: number; trim: number;
  /** [works] */
  hair: number; skin: number;
  /** [next] Id of the character (avatars/<id>.json), for example 'baker'. */
  avatar?: string;
  /** [next] Height in metres, 0.6 to 2.3. */
  height?: number;
}
/** [works] A game's report about the player. It replaces that game's last report, so always send all of it; an empty one is ignored.
 *  At most 24 keys (small first letter, then letters and digits, 24 long). Text at most 60 letters. Anything else is left out. */
export interface Report {
  /** The shared words: all optional, but whoever uses one means exactly this. */
  /** Minutes really played, all visits together. */
  minutes?: number;
  /** The player's level or rank as a whole number from 1. */
  level?: number;
  /** How much of the main game is finished, 0..1. */
  done?: number;
  /** Best score; higher is better. */
  score?: number;
  /** Matches, races or fights won. */
  wins?: number;
  /** Achievements in plain words. At most 64, each at most 40 letters. */
  stamps?: string[];
  /** Any other key is the game's own, for example gold. `items` is reserved: don't use it. */
  [own: string]: number | string | boolean | string[] | undefined;
}
/** [next] Written by the street only, measured from outside the game. */
export interface Shared {
  /** Minutes played in all games. */ minutes: number;
  /** Times a game was entered. */ visits: number;
  /** Different days. */ days: number;
  /** Different games. */ games: number;
}

export type Slot = 'body' | 'face' | 'hair' | 'hat' | 'top' | 'legs' | 'feet' | 'hand' | 'back' | 'mark';
export type Joint = 'hips' | 'spine' | 'head' | 'leftUpperArm' | 'leftLowerArm' | 'leftHand' | 'rightUpperArm' | 'rightLowerArm' | 'rightHand'
  | 'leftUpperLeg' | 'leftLowerLeg' | 'leftFoot' | 'rightUpperLeg' | 'rightLowerLeg' | 'rightFoot';

/** [next] What to ask verse.body() for. */
export interface BodyAsk {
  /** near: up to 5,000 triangles. mid: about 1,500. far: about 300. head: head and hat only. Default near. */
  detail?: 'near' | 'mid' | 'far' | 'head';
  /** skin: one mesh on 15 joints. pieces: head, torso and limbs apart, for a game that keeps its own joints. Default skin. */
  form?: 'skin' | 'pieces';
  /** Clothes to leave off, because the game puts its own there. */
  without?: Slot[];
  /** sit: thighs forward, hands ahead, for a driver or rider; y 0 is then the seat. Default stand. */
  pose?: 'stand' | 'sit';
}
/** [next] What to ask verse.sprites() for: pictures of the player for a 2D game. */
export interface SpriteAsk {
  /** Height of the standing figure in pixels, 16 to 256. Default 64. */
  height?: number;
  /** Which way the figure faces, in degrees: 0 towards the viewer, 90 to the right, 180 away, 270 to the left.
   *  Default by kind: side-scroller [90], top-down [0, 90, 180, 270]. */
  turns?: number[];
  /** How far the viewer looks down, in degrees: 0 from the side, 90 from above. Default by kind: side-scroller 0, top-down 45. */
  tilt?: number;
  /** Default idle, walk and run. */
  moves?: Move[];
  /** Pictures per move, 1 to 12. Default 8. */
  steps?: number;
  /** false: hard pixels, no soft edges. Default true. */
  smooth?: boolean;
  /** As for the body. */
  without?: Slot[];
}
export type Move = 'idle' | 'walk' | 'run' | 'jump' | 'sit';
/** [next] One picture with cells of one size, on a clear ground. Each row is one move in one turn, its steps from left to right. */
export interface Sprites { image: ImageBitmap; cell: [number, number]; /** Where the feet are in a cell. */ foot: [number, number]; rows: { move: Move; turn: number; steps: number; perSecond: number }[] }
/** [next] Metres, feet at y 0, facing +z, the character's left is +x. Colours are linear RGB, 0..1. Scale the whole figure, never one limb. */
export interface SkinBody {
  form: 'skin'; height: number; triangles: number; sizes: Sizes;
  joints: Joint[]; /** Index of each joint's parent, -1 for the hips. */ parents: number[]; /** Where each joint is at rest. */ rest: [number, number, number][];
  position: Float32Array; normal: Float32Array; color: Float32Array;
  /** Four per corner. */ joint: Uint8Array; weight: Float32Array;
  index: Uint16Array | Uint32Array;
}
/** [works] Triangles without an index: nine numbers in p and nine in c for each. */
export interface Piece { p: ArrayLike<number>; c: ArrayLike<number> }
type Spot = [number, number, number] | number[];
/** [works] `at`: where shoulder or hip is, from the ground. `up` is counted from there, `lo` from the elbow or knee. */
export interface Limb { up: Piece; lo: Piece; at: Spot }
/** [works] legs and arms: [0] is the side with x below 0. Head and torso are counted from the ground. elbow and knee: from `at`. */
export interface Pieces {
  /** [works] Pass the whole Pieces object to avatar() from ../avatar.js. The fitted skin is in metres, before the 1.33 scale of the rigid pieces. */
  skin: { id: string; style: object; gait?: object; data: object };
  head: Piece; torso: Piece; arms: (Limb & { elbow: Spot })[]; legs: (Limb & { knee: Spot })[]; /** [works] What the world measured on this character, for wear.js. */ sizes: Sizes }
/** [next] */
export interface PiecesBody extends Pieces { form: 'pieces'; height: number; triangles: number }

declare global {
  interface Window {
    verse: Verse;
    /** [works] Called as parent.verseBody(): the character the player chose, 1.33 times life size.
     *  Local practice fallback only. Check verse.body first in hosted games. */
    verseBody?: (ask?: { /** [works] Where your game puts something on now. What the character has there itself (hat or tall hair, or what it holds) is left off. */ wears?: ('head' | 'rightHand' | 'leftHand')[] }) => Pieces;
  }
}

// ───────────── GameKit API: the game's side ─────────────

/** [next] The kind only fills in defaults for camera, picture, body and sprites (table in NEXT.md). The host never looks at it otherwise. */
export type Kind = 'open-world' | 'racer' | 'arena' | 'side-scroller' | 'top-down' | 'screen';
/** [works] The place your hall stands in. Colours as [r, g, b], linear. Short form: numbers and colours, the rest follows from `colour`. Long form: as soon as `ground` is an object, all is taken as it stands and nothing is filled in; `plants`, `light`, `build` and `look` are needed then. Field by field: guide/hall-style.md.
 *  stone: walls and ground. top: roofs. time: 0 day, 1 dusk, 2 night. sound: how loud water, town, wind and the like are. A plain colour as ground, round and tall show on open land only, not in a hall. */
export interface Style { ground?: RGB | StyleGround; stone?: RGB; top?: RGB; lamp?: RGB; plants?: RGB | { tint: RGB; amount?: number }; time?: number; round?: number; tall?: number; sound?: Record<string, number>;
  /** Long form. sun, sky: colour and strength of the light. cool, warm: the haze away from the sun and towards it. exp: brightness. */ light?: { sun: RGB; sky: RGB; cool: RGB; warm: RGB; haze: number; time: number; exp: number };
  /** Long form. top and lamp are needed without `turn`. */ build?: { stone: RGB; top?: RGB; lamp?: RGB; round?: number; rough?: number; tall?: number };
  /** Long form. The walls the city's turn into, one to three, and the roof tiles between two colours. */ turn?: { walls: StyleWall[]; roof: [RGB, RGB]; front?: RGB };
  /** Long form. */ look?: 'hub';
}
/** plainCol: the ground of a hall, [joints, grass, stones]. The others show on open land only, but tint, cool and wet have to be there. */
export interface StyleGround { tint: RGB; cool: RGB; wet: number; plainCol?: [RGB, RGB, RGB]; slab?: number; plain?: number; sand?: number; grey?: number }
/** size: length and height of a block, shift of every second row (0.5: half a block), width of the joint. A block's colour lies between a and b. rough: 0 to 1. */
export interface StyleWall { size: [number, number, number, number]; a: RGB; b: RGB; joint: RGB; rough?: number }
type RGB = [number, number, number];
/** [works] One of the game's core controls, as the world shows it. keys, touch or both; plain text only. */
export interface Control {
  /** Up to 16 signs: 'Move' */
  does: string;
  /** One to six names of keys, each up to 12 signs: ['W', 'A', 'S', 'D'], ['Space'], ['←', '→'], ['Hold Space'] */
  keys?: string[];
  /** Up to 24 signs. "stick", "button" or "drag" in it picks the symbol: 'Left stick' */
  touch?: string;
}
type Hex = `#${string}`;
export type Material = 'stone' | 'brick' | 'concrete' | 'metal' | 'glass' | 'tile' | 'basalt' | 'timber' | 'cloth';
/** [works] The tower you style. Plot, front, door and weight are fixed. What each word does: TOWER.md; every limit: tower/format.js. */
export interface Tower {
  shape: 'stepped' | 'slab' | 'round' | 'waisted' | 'crowned' | 'stacked' | 'twin' | 'bundle' | 'rotunda';
  /** With everything on top: up to 75, 95, 115 or 150 m. A wish: a plot that allows less builds it lower. */ height: 'low' | 'middle' | 'high' | 'landmark';
  /** Width and depth at the ground, 12 to 32 m. */ size: [number, number];
  /** Storeys of 'stepped', 'round' and 'stacked', 2 to 5. Default 3. */ tiers?: number;
  /** How much 'stepped' and 'round' narrow, 0 to 1.2. Default 1. */ taper?: number;
  /** 'cut': corners cut off. */ corners?: 'cut'; /** How far the ledges stick out, 0.2 to 1.6 m. */ ledge?: number;
  /** Walls, and everything set onto them. */ material: Material; trim?: Material;
  /** Wall, trim, accent. */ colours: [Hex, Hex, Hex?]; /** Bands of the accent colour round the tower, 0 to 12. */ stripes?: number;
  /** The one light: sign, edges, door, what the ground reflects. */ light: Hex;
  /** bay: metres from window to window, 1.6 to 6. size: share of that, 0.2 to 0.9. lit: share with light in them, at most 0.8. */
  windows: { shape: 'square' | 'tall' | 'arched' | 'bands' | 'round' | 'none' | 'arcade'; bay: number; size?: number; lit?: number; colour?: Hex };
  crown?: 'none' | 'temple' | 'bowl' | 'lantern' | 'fan' | 'dome' | 'ring' | 'clock' | 'spire';
  /** Your sign's design. A word is how it was said before: the design then follows from the tower. */ sign?: Sign | 'side' | 'top';
  /** From before, no longer read. 'side': -0.5 to 0.5 of the width; its top edge, 0.3 to 1 of the height; metres before the wall, 1 to 12. */ signX?: number; signY?: number; signOut?: number; /** 'top': metres lower, 0 to 20. */ signDown?: number;
  /** From before: the sign carries the whole name now. Up to 16 signs, only words of the game's name. */ word?: string;
  /** What frames the door. The opening itself is fixed. */ entrance?: { frame: 'canopy' | 'gable' | 'arch' | 'jaws' | 'pages' };
  /** Three to five. */ ornaments: Ornament[];
  /** Up to three pieces of your own. */ own?: Own[];
}
/** How a tower's sign looks (TOWER.md). What stands on it is the same for every game: the name, right under it "by <maker>", 43 % as high. */
export interface Sign {
  made: 'carved' | 'glass' | 'board' | 'iron' | 'neon' | 'painted'; letters: 'roman' | 'round' | 'block' | 'race' | 'forged';
  /** The letters, what they stand on, what shines round it. */ colour: Hex; ground?: Hex; light?: Hex;
  outline: 'plain' | 'ledge' | 'fires' | 'rail' | 'line' | 'bolts' | 'lamps' | 'hood';
  /** Right above the door's frame, at the top, or metres from the pavement to its foot, 8 to 130. */ at: 'street' | 'crown' | number;
  /** Share of the front, 0.4 to 1; rows of the title; metres before the wall, 0.3 to 9. */ wide?: number; rows?: 1 | 2 | 3; out?: number;
  /** Round towers: degrees the large signs go round the wall, -35 to 35, to the right as one stands before the door. */ turn?: number;
}
/** Each kind reads only its own numbers (TOWER.md); any other stops the import. */
export interface Ornament {
  kind: 'arcade' | 'columns' | 'garden' | 'braziers' | 'lattice' | 'vents' | 'embers' | 'sails' | 'shards' | 'pleats' | 'lanterns' | 'drops' | 'vines' | 'coins' | 'gears' | 'bridges' | 'pipes' | 'waves' | 'fins' | 'cornice';
  on?: 'all' | 'foot' | 'top'; count?: number; gap?: number; size?: number; high?: number; rows?: number; wide?: number; r?: number; out?: number; from?: number; at?: number[]; every?: number; tree?: boolean; top?: boolean; colour?: Hex;
}
/** A piece from simple shapes. on: 'crown' counts from the middle of the roof, 'front' from the ground at the door's threshold. Metres; turn: degrees round the upright; size 0.2 to 3 times. */
export interface Own { on: 'crown' | 'front'; at?: [number, number, number]; size?: number; turn?: number; parts: OwnPart[] }
/** at: the middle of its foot. size: width, height, depth. colour: 0, 1, 2 of `colours`, 'light' or '#rrggbb'. turn: degrees round x, y, z. top: how wide the upper end is, 0 to 1. */
export interface OwnPart { shape: 'box' | 'cylinder' | 'cone' | 'ball' | 'ring'; at: [number, number, number]; size: [number, number, number]; turn?: [number, number, number]; colour?: 0 | 1 | 2 | 'light' | Hex; material?: Material; top?: number }
/** [works] Where a tower stands, given by the city and kept by the register, never written by hand. at: the middle, in the world's metres. yaw: where the door looks, 0 along +z. The threshold is 14 m from the middle that way. limit: metres it may be high. */
export interface Plot { key: string; avenue: string; no: number; at: [number, number]; yaw: number; height: Tower['height']; limit: number }
/** [works] The gate, door or tunnel of your game in which the way home stands (guide/gate-home.md), in the game's metres; its middle is the mouth's x, z. width: clear width. spring: the sides are straight up to here. height: top of the opening; an arc of a circle between the two, spring = height is a flat lintel. depth: how thick your gate is. */
export interface Gate { width: number; spring: number; height: number; depth: number }
/** [works] The look of the hall in your tower. All fields are optional; colours are linear, 0 to 1. */
export interface Hall {
  /** 1: round arches; less: pointed ones. */ arch?: number;
  /** Colours of beams and doors, of metal, walls, flames, the light inside the rooms, stems and leaves. */ wood?: RGB; bronze?: RGB; stone?: RGB; flame?: RGB; room?: RGB; stem?: RGB; green?: RGB;
  /** How much grows on the walls, 0 to 1. */ leaves?: number;
  /** 'open': a stone gate closes behind the walker. Any other word: none. */ sky?: 'open' | string;
  /** Changes to the light and the sounds of your place. */ light?: Record<string, number | RGB>; sound?: Record<string, number>;
  /** What lies on the ground there, each 0 (none) to 1 (much): shade of washing lines and awnings, cart tracks, worn slabs, straw and leaves, a mosaic now and then, drains. `litterColours`: straw, leaf. `half`: no usual ground farther than so many metres from the middle, past the hall's walls; draw your own (water). */
  floor?: { half?: number; shade?: number; tracks?: number; worn?: number; litter?: number; mosaic?: number; drains?: number; litterColours?: [string | RGB, string | RGB]; mosaicColours?: [string | RGB, string | RGB] };
  /** Tiles on the houses. */ roofs?: boolean;
  /** Colours of awnings and clothes, and of shutters. */ cloth?: RGB[]; shutter?: RGB[];
}
type Vec3 = [number, number, number];
/** What stands in the way: x, z, length along the way, width across. */
type SolidBox = [number, number, number, number];
/** [works] `h` in hall.js: `export default (h: HallTools) => { … }`. Metres, seconds, radians; x along the way, y up, z across. k: material, 0 to 9. Tables: guide/hall-tools.md; the big pieces with examples: guide/hall-pieces.md. */
export interface HallTools {
  scene(id: string, f: () => SolidBox[] | void): void;
  small(id: string, f: () => SolidBox[] | void): void;
  /** f runs once for each direction; twice: false draws it once for both. */
  passer(id: string, o: { speed?: number; lane?: number; twice?: boolean }, f: () => void): void;
  gate(f: () => void): void;
  /** side: 1 or -1. The board stands at z = side * 5.2, the fires burn 1.2 m high at z = side * 6.9 and -side * 5.2. */
  stone(f: (i: number, word: string, mark: string, side: number) => void): void;
  /** One flame, its foot at 0. */
  fire(f: () => void): void;
  /** Round x = 0, z = 0. flies: towards +x. */
  flock(sits: () => void, flies: () => void): void;
  /** 6 m of ground, x 0 to 6; i 0 to 3. */
  floor(f: (i: number) => void): void;
  /** 6 m of land beside the way in place of the houses, x 0 to 6; i 0 to 3, side -1 and 1. */
  bay(f: (i: number, side: number) => void): void;
  /** What hangs on the wall behind the walker; its face is x = 0. */
  back(f: () => void): void;
  /** The last stretch; at(x): the second at which x is due. Only fly and hear in here. */
  last(f: (length: number, at: (x: number) => number) => void): void;
  box(k: number, c: RGB, sx: number, sy: number, sz: number, x: number, y: number, z: number, ry?: number, rx?: number, rz?: number): void;
  cyl(k: number, c: RGB, r0: number, r1: number, height: number, x: number, y: number, z: number, n?: number, ry?: number, rx?: number, rz?: number): void;
  turned(k: number, c: RGB, profile: [number, number][], x: number, y: number, z: number, s?: number | Vec3, n?: number, ry?: number, rx?: number, rz?: number): void;
  beam(k: number, c: RGB, a: Vec3, b: Vec3, thick: number): void;
  put(geometry: any, k: number, c: RGB, x: number, y: number, z: number, s?: number | Vec3, ry?: number, rx?: number, rz?: number): void;
  word(text: string, x: number, y: number, z: number, high: number, wide: number, c?: RGB): void;
  person(x: number, z: number, ry?: number, y?: number, s?: number): void;
  walker(x?: number, z?: number, o?: { c?: RGB; s?: number; pace?: number; arms?: boolean; y?: number; skin?: RGB; hair?: RGB }): void;
  beast(x: number, z: number, o?: { long?: number; high?: number; c?: RGB; pace?: number; ears?: 'up' | 'long'; tail?: number; walks?: boolean }): void;
  stall(x: number, side: number, a: RGB, b: RGB, goods: (x: number, y: number, z: number) => void): SolidBox;
  awning(x: number, y: number, z: number, wide: number, deep: number, side: number, a: RGB, b: RGB): void;
  column(x: number, z: number, height?: number, r?: number): void;
  jar(x: number, y: number, z: number, s?: number, c?: RGB): void;
  bush(x: number, y: number, z: number, r: number, hh?: number, c?: RGB): void;
  flame(x: number, y: number, z: number, s?: number): void;
  move(how: 'sway' | 'swing' | 'bob' | 'spin' | 'rise' | 'nod' | 'drift' | 'flap', o: { at?: Vec3; by?: number; every?: number; ph?: number }, f: () => void): void;
  /** In last only. turn wins over size. */
  fly(o: { at: Vec3; from?: Vec3; t: number; dur?: number; turn?: number; size?: number | Vec3 }, f: () => void): void;
  hear(t: number, kind: string, side?: number): void;
  sound(kind: string, o: { tones?: [number, number][]; ring?: number; noise?: number; share?: number; length?: number; loud?: number }): void;
  /** The only chance there is: the hall is built again for the way home and must come out the same. */
  R(): number;
  pick<T>(list: T[]): T;
  both(f: (side: number) => void): void;
  mul(c: RGB, k: number): RGB;
  mix(a: number, b: number, t: number): number;
  M(x: number, y: number, z: number, ry?: number, rx?: number, rz?: number, s?: number | Vec3): any;
  /** Your `hall`, with all you left out filled in. */
  kit: Hall & { stone: RGB; wood: RGB; bronze: RGB; flame: RGB; green: RGB; cloth: RGB[]; shutter: RGB[] };
  white: RGB; clay: RGB; colour: RGB; name: string; way: { file?: string; scenes?: string[]; word?: string; marks?: string[] }; length: number;
  THREE: any; cube: any; ball: any; blob: any;
}
export type Skill = 'combat' | 'intelligence' | 'adventure' | 'agility';
/** Local centimetres, +Y up, +Z out. See guide/keepsake-prompt.md. */
export type KeepsakePart = {
  colour: string;
  mat: 'metal' | 'leather' | 'cloth' | 'felt' | 'plain' | 'glaze';
  at?: Vec3; turn?: Vec3; both?: boolean; seg?: number; smooth?: number;
} & (
  | { shape: 'ball'; size: Vec3 }
  | { shape: 'loft'; rings: [number, number, number, number?, number?, number?, number?][]; folds?: number }
  | { shape: 'tube'; path: Vec3[]; r: number | number[]; loop?: boolean }
  | { shape: 'plate'; outline: [number, number][]; thick: number }
  | { shape: 'box'; size: Vec3; edge: number }
);
/** [works] A cosmetic listing for review. The Hub owns purchases, stock and delivery. */
export interface Keepsake {
  /** Stable within the game, even across versions. */
  id: string;
  name: string;
  slot: 'hat' | 'back' | 'hand' | 'mark' | 'top' | 'feet';
  /** #rrggbb */ colour: string;
  /** VTBIT price tier. */ price: 25 | 50 | 75 | 100 | 150 | 200;
  /** Total copies for limited editions. */ limit?: number;
  /** Optional cosmetic model of 1–120 parts. */
  art?: KeepsakePart[];
}

/** games/<id>/game.json */
export interface Manifest {
  /** [works] One skill for all eligible time in this game. */
  skill: Skill;
  /** [works] At most five listings in the Hub marketplace. */
  keepsakes?: Keepsake[];
  /** [works] Claims accepted for the passport. List allowed stamp names under stamps. */
  reports?: Record<string, { max: number; perHour?: number } | string[]>;
  /** [works] Other games whose passport claims this game may read. */
  reads?: string[];
  /** [works] Small letters, digits, dashes. Also the folder's name and the key of its stats. */
  id: string;
  /** [works] `maker`: who made the game, 1 to 60 signs. Must be there: it stands on your tower's sign, right under the name. */
  name: string; maker: string;
  /** [works] The name as the sign writes it, if it is to look different there: the same letters, other spaces, capitals or punctuation. Without it, `name`. */
  plate?: string;
  /** [works] Selector of the canvas with the main picture. Default 'canvas'. */
  canvas?: string;
  /** [works] Set to webgpu when the game requires a WebGPU adapter. Omit if the game provides its own fallback. */
  renderer?: 'webgl2' | 'webgpu';
  /** [works] The core controls, one to five, the most important first. The world shows them; your game keeps its own. */
  controls?: Control[];
  /** [works] Ours to give, [x, z] in metres. On a plot: from the threshold of the door to 24 m further into the tower. */
  from?: [number, number]; to?: [number, number];
  /** [works] How far from that line the game still counts, metres. */
  wide?: number;
  /** [works] Where loading starts, in lengths of the turn; below 0 is before it. */
  load?: number;
  /** [next] Place in the world of a game with camera 'plane', given out by Vibetropolis: middle of the screen's foot, the way it faces, width and height in metres. */
  screen?: { at: [number, number]; turn: number; size: [number, number] };
  /** [works] The game's fixed place from before the city: from, to, wide and load are worked out from it. Never written by hand. */
  site?: number;
  /** [works] '#rrggbb', the game's one light colour: tower, line of light, mark on the map. Default: picked from the id. */
  colour?: string;
  /** [works] Your tower as data: TOWER.md. Without it you get a plain one. */
  tower?: Tower;
  /** [works] Which way your game is entered. '3d': the player walks into its space with the street's camera (camera 'lens'), through a tower and its hall. '2d': it is a flat picture the camera stands square to (camera 'plane'), in a small front; three.js with an orthographic side view too. Must be there. */
  view: '3d' | '2d';
  /** [works] Return signed-in players to this 3D game and their last position. Requires where() and an enter() that validates the saved spot. Default false. */
  resumePosition?: boolean;
  /** [works] The small front of a 2D game: guide/flat-game.md. Without it you get one picked by your id. */
  front?: Front;
  /** [works] Your place in the city. Given by the register; not yours to write. */
  plot?: Plot;
  /** [works] Ground, walls and light of your hall, in a short and a long form: guide/hall-style.md. */
  style?: Style;
  /** [works] building: a half-finished tower, on the map, not enterable. Default open. */
  state?: 'building' | 'open';
  /** [works] true: never listed for players. */
  test?: boolean;
  /** [next] Today it only tells us that a game has become another one. */
  kind?: Kind;
  /** [works] Follows from `view`, so leave it out. lens: the street's camera becomes the game's (three.js, perspective). plane: the camera glides square to a flat picture. */
  camera?: 'lens' | 'plane';
  /** [next] canvas: the host reads the game's canvas. frames: the game's frame sends small pictures, which also works for an isolated game. Today always canvas. */
  picture?: 'canvas' | 'frames';
  /** [next] How the player appears: figure of their own, rider or driver, sprites, or only a portrait. */
  body?: 'figure' | 'rider' | 'sprite' | 'portrait';
  /** [next] A picture from the game, shown on its screen until the game runs. */
  still?: string;
  /** [next] Version of this contract the adapter was written for. */
  kit?: 1;
  /** [works] Where seams end in the game. One has the id 'street': the same ground as the end of the hub's road. Not for a cabinet. Put it first in the list. Today the street reads its `id` and `width`; your adapter gets the whole entry as verse.mouth.
   *  [proposed] More of them, for games next door. The world decides where they lead. */
  mouths?: ({ id: string; side: Side } & (({ kind?: 'fixed' | 'reserved' } & Mouth) | { kind: 'roaming'; width: number }))[];
  /** [works] Seconds from start of loading to join(), usually. Measured, not hoped for. */
  seconds?: number;
  /** [works] '#rrggbb', the colour of the air far off in your game: usually its background or its fog. Seen from inside your game through its gate, the sky at the far end of the hall is plain haze in this colour, so that no second sky stands in the middle of yours. Only for a mouth with a `gate`. Default: the hall's own haze. */
  air?: string;
  /** [works] How large your people are beside the street's: 1.33 if your figure stands 1.33 times as tall as the player does in the street. Default 1. Over the last 16 m before the mouth the walker grows to it, and back on the way home. */
  size?: number;
  /** [works] What the street may not find out by itself about your HUD, which it flies in and out. All three are selectors. */
  hud?: Hud;
  /** [works] Places on the street's road behind `to`, in metres beyond it and in rising order, where the line to your game may also lie. Until your game is ready there is no line: the player walks on along that road, and the line is laid at the first of these that is far enough ahead of them. Only for places made by hand. */
  further?: number[];
  /** [works] What stands in the hall behind your tower's door, which turns into your game while one walks. Everything left out follows from `colour` and `style`. */
  hall?: Hall;
  /** [works] What one passes in that hall while your game loads: `file`, a file of yours next to game.json that draws it (`hall.js`: export default h => { … }, its tools are HallTools); `scenes`, the small scenes in the order you like them (all of them without it); `word` and `marks`, what stands on the stones that come up as your game loads, farthest first. Default: the game's name, 5 to 1. */
  way?: { file?: string; scenes?: string[]; word?: string; marks?: string[] };
  /** [works] The line of light in the street that leads to this game. Only for places made by hand; ours to give. */
  line?: string;
  /** [next] Megabytes the game holds while played, page and graphics together. Measured. */
  memory?: number;
  /** [proposed] Addresses of the game's own servers, for example 'wss://play.example.com'. Every other address is blocked. */
  servers?: string[];
  /** [works] 3D defaults to solo. A hosted shared-world listing enables nearby visitors without a fixed room size. 2D defaults to eight places. Share enables a small numeric state for co-op games. */
  players?: 'single' | { room?: number; share?: boolean; turns?: boolean };
  /** [works] Four-seat arcade console. See guide/flat-game.md for the deck formats. */
  couch?: { mode: 'draw' | 'bluff' | 'dial' | 'estimate' | 'custom'; minPlayers: number; cards?: (string | [string, string | number])[];
    design?: { bezel?: 'pencil' | 'marquee' | 'radio' | 'scoreboard' | 'sketchbook' | 'inkblot' | 'tuner' | 'stadium'; sofa?: 'piped' | 'tufted' | 'wave' | 'racing' | 'paintbox' | 'tentacles' | 'spectrum' | 'dugout';
      shell?: string; trim?: string; fabric?: string; accent?: string };
  };
  /** [works] Licence of the code and of the art, shown in the street's credits. */
  licence?: string;
  /** [next] Where the code came from. */
  source?: string;
}
/** [works] game.json, hud. Leave it out and the street finds the pieces itself: whatever is in sight on your page beside the canvas. */
export interface Hud {
  /** The pieces, if the street finds the wrong ones. Only these fly then. */
  pieces?: string;
  /** What stays as it is, such as a stick with a thumb on it. Without `pieces` it has to be a direct child of the page's body or of an element around the canvas; deeper down it is hidden with what it lies in. */
  except?: string;
  /** Your map. The street's map flies to it and turns into it. */
  map?: string;
}
/** [works] game.json, front. All of it optional. */
export type CabinetPolygon = [string, number, ...number[]];
export interface CabinetArt {
  profile: 'swept' | 'stepped' | 'round';
  controls: 'stick' | 'twin' | 'ball';
  fins?: CabinetPolygon[];
  side: CabinetPolygon[];
  crown: CabinetPolygon[];
  apron: CabinetPolygon[];
}
export interface CabinetSprite {
  x: number; y: number;
  scale?: number; period?: number; phase?: number; dx?: number; dy?: number;
  /** One array of equal-length indexed pixel rows per pose. */ frames: string[][];
}
export interface CabinetBoot {
  sky: [string, string];
  palette: string[];
  stars?: number;
  scenery?: number[][];
  sprites: CabinetSprite[];
}
export interface Front {
  /** Indexed loading scene. See guide/cabinet-loading.md. */ boot?: CabinetBoot;
  /** Illustrated panels and shaped topper. See guide/cabinet-prompt.md. */ art?: CabinetArt;
  /** Physical controls and housing in the arcade. */ machine?: 'classic' | 'shooter' | 'tabletop' | 'console' | 'couch';
  /** Wall, trim, cloth: 2 or 3 of '#rrggbb'. */ colours?: string[];
  /** The neon, '#rrggbb', bright. Default: `colour` of game.json. */ light?: string;
  material?: 'tile' | 'brick' | 'timber' | 'metal';
  /** What carries the name. */ top?: 'marquee' | 'awning' | 'sign';
  /** Round the screen. */ frame?: 'neon' | 'bulbs' | 'plain';
  /** The shape of your picture: 16:10, 1:1 or 3:4. Default wide. */ screen?: 'wide' | 'square' | 'tall';
  /** One word in neon on the pier, up to 8 letters. Default PLAY. */ word?: string;
}
/** A place for a front, given from outside: its middle, the way it looks, metres. */
export interface Lot { at: [number, number]; yaw: number; width: number; depth: number; /** "arcade,1". In the practice street the plot it stands on. */ key?: string; avenue?: string; no?: number }
/** [works] What the register adds to a Manifest before the street reads it (games/list.json). Never write these into game.json. */
export interface Listed extends Manifest {
  /** Assigned cabinet location for a resident arcade game. */ arcadeKey?: string;
  /** Where the front of a 2D game stands. */ lot?: Lot;
  /** Are its files there. */ here?: boolean;
  /** Its release, and a short sum over its files, for addresses that a browser may keep. */ build?: string; stamp?: string;
  /** Whether it has a start.json. */ start?: boolean;
  /** The height its tower really has: `tower.height` is the wish, the plot may allow less. */ built?: Tower['height'];
  /** The road from the street to its entrance, and the round place there. */ road?: [number, number, number][]; place?: { r: number; seam: number };
  /** The day it closes and a sentence about it: set when a game is taken out. */ closes?: string; say?: string;
}

/** [works] games/<id>/patch.json: the changes to the game's own files, as data. The import makes them in a copy. */
export interface Patch {
  format: 1;
  /** Files or folders to leave out. */ skip?: string[];
  /** New files: `from` lies in games/<id>/add/. */ add?: { file: string; from: string }[];
  /** find: exact words, found exactly `times` times (default 1); '' puts the text in front. {{base}} is games/<id>/, {{build}} the one folder in b/. */
  changes: { file: string; find: string; put: string; times?: number; why?: string }[];
}
/** [works] games/<id>/port.mjs: the same as code. Only for games of our own; anyone else's is refused. */
export interface Port {
  /** Folder with the finished game (index.html in it), when none is given to the command. */
  source?: string;
  /** true: leave this file out. */
  skip?(file: string): boolean;
  /** Waited for. */
  port(tools: {
    /** Replaces exact words; stops the import unless they are found exactly `times` times (default 1). Or hand in a function for the whole file. */
    change(file: string, was: string | RegExp, now: string, times?: number): void;
    change(file: string, edit: (text: string) => string): void;
    /** Folder of the copy on this computer, for a build step. */ dir: string;
    /** 'games/<id>/': where the files are, seen from the street's page. */ base: string;
    /** Name of the first folder in b/, or ''. */ build: string;
    /** Puts questions for time into long work, so the street can draw in between (tools/breathe.mjs). */ breathe(dir: string, plan: object): unknown;
    info: Manifest;
  }): void | Promise<void>;
}

/** Where the player stands when they come in. Game units; y is the ground under the feet; yaw 0 looks along +z, a quarter turn along +x. */
export interface Anchor {
  /** [works] */ x: number; y: number; z: number; yaw: number;
  /** [works] Game units per metre. Default 1. */ scale?: number;
}

/** In the game's coordinates: yaw is the way the player walks, look the way the street's camera looks, speed in game units per second. */
export interface Arrival { /** [works] */ x: number; z: number; /** Saved height, if reported. Use it to choose a valid surface. */ y?: number; yaw: number; look: number; speed: number; /** Restoring an active visit after a reload or sign-in. Check the position against your map. */ resume?: boolean }

/** [next] The edge of the game's land a mouth is on; north is -z. */
export type Side = 'north' | 'east' | 'south' | 'west';
/** [next] In the game's own coordinates. yaw looks into the game, away from the road outside. y: the ground there, default 0. width: open ground across.
 *  free: how far to either side of the middle nothing of yours stands or hangs, in metres, for the first 12 m behind the mouth and up to 6 m high. Default width / 2 - 0.5. The street's camera stays inside it. */
export interface Mouth { x: number; y?: number; z: number; yaw: number; width: number; free?: number; gate?: Gate }

/** What the adapter hands to verse.join(). anchor, enter and leave may return a promise: the host waits 5, 10 and 3 seconds. */
export interface Game {
  /** [works] Asked before every visit. The player has to stay there until enter(). Every 3D game needs it; a 2D game has none. */
  anchor?(/** [proposed] Id of the mouth the player comes in by. */ mouth?: string): Anchor | Promise<Anchor>;
  /** [works] The player is in: take the controls, start or go on. With where(), your HUD flies in as they walk on; without it, show it here. */
  enter(me: Passport, /** Always 'street' today. */ mouth?: string, /** Where the player is at this moment. Put them exactly there. */ at?: Arrival): void | Promise<void>;
  /** [works] The player goes: save, stop the clock. Returns the report. Has to work at any moment, also in the middle of a step: on foot they simply walk on in the street. */
  leave(): Report | Promise<Report>;
  /** [works] The report as of now. The host's tests ask for it. */
  stats(): Report;
  /** [works] The player has become another character while still in the street; me.body has gone up. Make the new figure. [next] A promise that resolves when it is ready, and enter() waits for it: today nobody waits. */
  changed?(me: Passport): void | Promise<void>;
  /** [works] Where the way home is, in the game's coordinates, and what it is called. Said once, after join() and anchor() and before anybody sees the game's first picture: open its gate, put it on your map in your own style of pin, and a calm light there. null: there is no way home any more, the game is put away. */
  home?(way: { x: number; z: number; name: string } | null): void;
  /** [next] Only for roaming mouths: where this one is now. Must not change while in view or while the player is in it. */
  mouth?(id: string): Mouth;
  /** [works] Where the player's feet are now, in the game's coordinates. Asked at every picture, so answer at once and with plain numbers. With it the line is walked both ways and the HUD flies; without it the only way out is the "Street" button. speed: game units per second, if you know it. */
  where?(): { x: number; y?: number; z: number; yaw?: number; look?: number; speed?: number };
  /** [works] The thumb or keys with which the player walked in, until they let go: x to the right, y ahead, each -1 to 1, seen from the camera. Asked at every picture after enter(); the last call is (0, 0, false). Without it whoever walks in stops dead and has to press again. */
  steer?(x: number, y: number, run: boolean): void;
  /** [works] true: the page is hidden. false: go on. Only while the player is in. */
  pause?(on: boolean): void;
  /** [works] On sign-in, sign-out or page hide, call verse.save immediately. Do not wait for a timer or the network. */
  checkpoint?(): void;
  /** [works] Optional music-only tick in a two-way hall before enter and after leave. Reuse the same Web Audio mixer. Never start play or save here. */
  hallMusic?(): void;
  /** [works] The frame is about to go for good. leave() has been called if the player was in. Let go of workers and sockets. */
  close?(): void;
}

/** [works] newer: another save was selected. Load again before writing. */
export interface SaveError extends Error { code: 'too-big' | 'offline' | 'newer' | 'format' | 'quota' | 'storage' }

/** [next] What verse.gate() is told. */
export interface Reach {
  /** So many metres behind the mouth, over its whole width, are finished. At least 40, better 80. */
  reach: number;
  /** true: your own HUD already works. Without it the HUD comes with join(). */
  hud?: boolean;
}

/** window.verse, there before any code of the game runs. */
export interface Verse {
  /** [works] Custom console rounds. Replaced on each window 'couch' event. */
  readonly couch?: { seat: number; host: number; players: number[]; round: number; inputs: Partial<Record<number, number[]>>;
    remaining: number; paused?: boolean; send(value: number[]): void; finish(winners: number[]): void };
  // lifecycle
  /** [works] Once, when the first picture can be drawn and anchor() can answer. */
  join(game: Game): void;
  /** [next] Before join(), with the same object: the piece around the mouth is ready to be walked, the rest is still loading. May come again with a larger reach, never a smaller one. What must be true then: guide/next-loading.md, "In two steps". Until it works, call it as verse.gate?.() and call join() as always. */
  gate?(game: Game, piece: Reach): void;
  /** [works] How far loading is: 0 to 1, in steps of 0.01 or more. It never falls, a lower number is ignored; join() makes it 1. Optional. To come: 1 already at gate(), and the world shows it through the place itself, never as a bar. */
  progress?(done: number): void;
  /** [works] The entry of `mouths` with the id 'street', as your game.json has it. null without one. */
  readonly mouth?: Mouth & { id: string } | null;
  /** [works] true: the browser gave the page up when this game last loaded or had just been entered, most likely for its memory; otherwise the field is missing. There before your first script: start smaller then (smaller textures, fewer things, a coarser picture), and don't remember it yourself, the street decides anew at every start. */
  readonly lean?: true;
  /** [works] Call it as verse.chose?.() when the player changes the detail settings himself while the game runs lean: his choice counts, so the next start is full again. Without `lean` it does nothing. */
  chose?(): void;
  /** [works] A count of your own that goes up while you load, if you can't say how far it is: the street gives a game up after a minute and a half in which neither this, nor progress(), nor the number of files fetched has grown. */
  steps?: number;
  /** [next] The way home, in the game's coordinates. A game with a map always shows it there. Always the street. null without a mouth. */
  readonly home?: { name: string; x: number; z: number } | null;
  /** [proposed] Open ways to games next door; id is the mouth. Can change between visits. A map shows them, less strongly than home. */
  readonly ways?: { id: string; name: string; x: number; z: number }[];
  /** [next] A roaming mouth has moved: the host asks mouth(id) again, and `home` or `ways` follows. */
  moved?(id: string): void;
  /** [works] The game wants out, for example from its own menu. The host then calls leave() as always. */
  leave?(): void;
  /** [works] Instead of location.reload(): the game starts again in a new frame. */
  reload(): void;
  /** [works] The game can't go on. The player is put back in the street. */
  fail?(why: string): void;
  /** [works] held: the street asks for each picture. free: the game runs by itself. Read only. */
  readonly mode: 'held' | 'free';
  /** [works] Version of this contract the host speaks. */
  readonly kit?: 1;

  // while loading: long work in slices
  /** [works] Is this picture's time used up? Then `await verse.turn()` before going on. `mask` for quick loops: 63 looks at the clock only every 64th time. Always false once the game runs by itself. */
  due?(mask?: number): boolean;
  /** [works] Resolves when there is time again; the street has drawn meanwhile. NOT a promise that your own next picture is drawn: for that, wait for requestAnimationFrame. */
  turn?(): Promise<void>;
  /** [works] [host] three.js asks this (through `patient`): is it one of the player's own things, and they aren't in yet? Then it is made ready but not drawn. */
  unseen?(object: unknown): boolean;
  /** [works] How many things were left out of the last picture because their shader is still being built (only with `patient` in seam.json). Counted when the next picture begins, so read it in the requestAnimationFrame after the one that drew. Read only. */
  readonly skipped?: number;

  // while played: only from enter() on, so call them as verse.name?.()
  /** [works] You have put the player somewhere else in this picture (a fast journey, a respawn). Otherwise a leap over the line would count as walking out. Call it before the next picture is drawn. */
  jumped?(): void;
  /** [works] true: your HUD stays whole wherever the player goes, for example while a dialogue is open near the mouth. false: it goes with the walk again. */
  hold?(on: boolean): void;

  // passport
  /** [works] There before your first script. It can change until the player comes in, so take it again from enter(me). */
  readonly me: Passport | null;
  /** [works] A report in the middle of play. */
  stats?(report: Report): void;
  /** [works] Hosted player. The local practice street may omit this method. */
  body?(): Pieces;
  /** [next] */
  body?(ask: BodyAsk & { form?: 'skin' }): Promise<SkinBody>;
  body?(ask: BodyAsk & { form: 'pieces' }): Promise<PiecesBody>;
  /** [next] */
  sprites?(ask?: SpriteAsk): Promise<Sprites>;
  /** [next] A square picture of the player, for games that show no figure. */
  portrait?(pixels: number): Promise<ImageBitmap>;

  // saves
  /** [works] Replaces this game's save for this player. Plain data, at most 1 MB as JSON. version: the game's own save format.
   *  Fails with a SaveError. In leave(): call it, don't wait. */
  save?(data: unknown, about?: { version?: number }): Promise<void>;
  /** [works] The last save, or null. Can take a while, can fail. */
  load?(): Promise<{ data: unknown; version: number; /** Milliseconds since 1970. */ time: number } | null>;

  /** [works] Live during play on a street with rooms. See guide/verse.md. */
  room?: Room;

  // picture
  /** [works] [frame] Right before the main picture is drawn. `mine`: the player's own figure and its shadow, hidden until they are in. */
  lens(camera: LensCamera, mine?: { visible: boolean }[]): void;
  /** [works] [frame] Right after it, in the same call. For a WebGPU portal, pass the scene depth GPUTexture. */
  unlens(depth?: object): void;
  /** [works] Not null while the street looks in or the camera still glides over. Then draw every picture, also behind a menu. Read only. */
  readonly view: object | null;

  /** [works] What went wrong inside requestAnimationFrame. */
  readonly errors: string[];
  /** [works] [frame] A free place for port.mjs to put the game's insides where the adapter finds them. */
  inside?: any;
  // [host] the street's side
  /** [works] [host] Release the WebGPU canvas when closing a game. */
  releaseGPU(): boolean;
  /** [works] [host] What the adapter handed to join(). */ game: Game | null;
  /** [works] [host] Loading, as progress() last said. */ at: number | null;
  /** [works] [host] Has the main picture been drawn since the street last asked. */ drawn: boolean;
  /** [works] [host] One picture, now. */ pump(): void;
  /** [works] [host] Who runs the game's clock. */ run(mode: 'held' | 'free'): void;
  // Speech has no member here: speechSynthesis works as usual, but only with voices installed on the device; SpeechRecognition isn't there.
  /** [works] [host] Sound off and on. silent: which of the two. sound: started again at a touch. */ quiet(on: boolean): void; silent: boolean; sound(): void;
  /** [works] [host] Update a held game's optional score, or suspend it with null. */ hallMix(share: number | null): void;
  /** [works] [host] Local diagnostic for sound state and levels. */ soundStatus(): string;
  /** [works] [host] Web Audio share across the entrance, from 0 to 1. */ mixSound(share: number): void;
  /** [works] [host] Timers rest while nobody is near. asleep: they do. */ sleep(on: boolean): void; asleep: boolean;
  /** [works] [host] Selector of the main canvas, from game.json. */ canvas: string;
  /** [works] [host] Leaves the picture clear where the street shows through; shut() ends that, prepare() builds its shader ahead. */ clear(camera: LensCamera, triangles: number[], half: number, floor?: { way: number[]; from: number; reach: number; y: number; hero: number[] | null }): boolean; shut(): void; prepare(): void;
  /** [works] [host] Fingers and keys that are down, so that a walk goes on when control changes hands. */ fingers: Map<number, { x0: number; y0: number; x: number; y: number }>; keys: Set<string>; onfinger?: (what: 'down' | 'move' | 'up', id: number, x: number, y: number) => void;
  /** [works] [host] Milliseconds of work per picture while loading. */ slice: number;
  /** [works] [host] three.js asks these two through the changes in tools/breathe.mjs. null: switched off, because this three.js works differently. */ full: (() => boolean) | null; late: ((program: any, material: any, renderer: any, shadow: boolean) => any) | null;
  /** [works] [host] Set by the street, called by frame.js: around each picture, at each beat of the game's own clock, and for reload(), leave() and fail(). was: the game's camera as it stood before lens(). */
  before?: ((camera: LensCamera) => void) | null; after?: ((camera: LensCamera) => void) | null; tick?: ((time: number) => void) | null; again?: () => void; out?: () => void; lost?: (why: string) => void; was?: object | null;
}
export interface Room {
  /** [works] [frame] Supply your Three.js, scene and GameKit avatar factory for figures in the world. */
  THREE?: unknown; scene?: unknown; avatar?: Function; driving?(): boolean;
  /** [works] Nearby players. Their ids last one connection. */
  people: { id: string; name: string; avatar: string; x: number; y: number; z: number; yaw: number; emote: number | null }[];
  /** [works] Latest accepted shared state. Send an update against the version you read. */
  state: number[]; version: number; share?(data: number[], version: number): void;
  /** [works] Available once a turn-based room fills. Seats start at zero. Deadline in milliseconds since 1970. */
  turn?: { seat: number; active: number; size: number; deadline: number };
  /** [works] End this match for everyone. */
  resign?(): void;
}

/** A three.js PerspectiveCamera that hangs on nothing, or on something that stands at 0 without a turn. */
export interface LensCamera {
  position: any; quaternion: any; scale: any; matrixWorld: any; fov: number; near: number;
  updateProjectionMatrix(): void; updateMatrixWorld(force?: boolean): void;
}
