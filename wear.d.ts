// Types of wear.js. The guide is WEAR.md. All of it works today; `sizes` and `wears` belong to parent.verseBody(), which goes away once verse.body() is there.
/** Triangles as plain lists, nine numbers each. */
export type List = number[];
/** [height, half width, half depth, middle x, middle z, how square: 2 round, 8 nearly a box]. Lowest first. */
export type Ring = [number, number, number, number, number, number];

/** What the world measured on the player's character, in the same metres as its pieces. */
export interface Sizes {
  /** Shoulder height of this body over that of an ordinary one. */
  scale: number;
  neck: number; hip: number; shoulder: [x: number, y: number];
  /** lid: no real head, so a hat becomes a lid on top. round: 2 a ball, 8 nearly a box. */
  head: { brow: number; top: number; chin: number; round: number; lid: boolean; rings: Ring[] };
  /** ride: something it carries is the widest thing on the body, and clothes go round that. */
  trunk: { waist: number; top: number; collar: number; ride: boolean; rings: Ring[] };
  /** Everything below the shoulders, legs and skirts too. */
  low: Ring[];
  /** Half the width of a big load on the back, 0 without one. */
  pack: number;
  /** [height, how far the back reaches there], from the top down. */
  back: [number, number][];
  /** In the order of arms and legs: [0] is the side with x below 0. null: it has no such hand or leg. */
  sides: [Side, Side];
}
export interface Side {
  /** Counted from the elbow. size and arm are half widths. */
  hand: { at: [number, number, number]; size: [number, number, number]; arm: [number, number] } | null;
  /** Counted from the knee. foot: lowest and highest corner. */
  leg: { shin: Ring[]; foot: [[number, number, number], [number, number, number]] } | null;
}
/** Any object with the sizes in it: the answer of parent.verseBody(). */
export interface Body {
  sizes: Sizes;
  /** Its upper arms and thighs, which limb() measures itself. */
  arms: { up: { p: ArrayLike<number> }; elbow: ArrayLike<number> }[]; legs: { up: { p: ArrayLike<number> }; knee: ArrayLike<number> }[];
}

/** The one figure your clothes were modelled round, in your game's units. Give only the parts you need: `head` for hats; `trunk`, hip, shoulder and collar for trunk() and spot(); `arm` for hand(); `leg` for leg(); `upper` for limb(); `cloak`, hip, shoulder and collar for cloak(). Arms are counted from the elbow, legs from the knee, as positive lengths downwards. */
export interface Hero {
  /** [height, radius] of the plain body under the clothes, lowest first. */
  trunk?: [number, number][];
  hip?: number; shoulder?: number; collar?: number;
  /** half: half the width a hat is cut for. */
  head?: { chin: number; brow: number; top: number; half: number };
  arm?: { wrist: number; fist: number; arm: number; half: number; tall: number };
  leg?: { boot: number; ankle: number; sole: number; shin: number; half: [x: number, z: number]; forward: number };
  cloak?: { top: number; half: number };
  /** Only for limb(): [length, radius] of the plain upper arm and thigh. */
  upper?: { arm: [number, number]; leg: [number, number] };
}
/** Pass null for c to bend already tessellated, indexed positions without subdividing. */
export interface Fitter {
  /** Armour, belts, straps, bags: the triangles from..to, in your hero's coordinates, feet at 0. The lists may grow. */
  trunk(W: Body, p: List, c: List | null, from: number, to: number): void;
  /** Hats, helmets, hoods: from `from` to the end of the list, as below. */
  head(W: Body, p: List, c: List | null, from: number): void;
  /** Gloves, bracers, rings, counted from the elbow. Takes them out again when there is no hand. */
  hand(W: Body, side: 0 | 1, p: List, c: List | null, from: number): void;
  /** Boots and greaves, counted from the knee. Takes them out again when there is no leg. */
  leg(W: Body, side: 0 | 1, p: List, c: List | null, from: number): void;
  /** Sleeves and thigh guards, counted from the shoulder or the hip. Needs `upper` in the hero. */
  limb(W: Body, kind: 'arm' | 'leg', side: 0 | 1, p: List, c: List | null, from: number): void;
  /** A sheet that hangs from 0 downwards, behind the back. Returns the place it hangs from. */
  cloak(W: Body, p: List): [number, number, number];
  /** One place on the hero's body, on this one: where a scabbard hangs. */
  spot(W: Body, x: number, y: number, z: number): [number, number, number];
  /** How big a weapon or shield should be. */
  size(W: Body): number;
}
/** big: by how much you make the whole figure smaller: 1.33 where one unit of your game is a metre, 1 (the default) where you leave it at the size it comes in. */
export function fitter(hero: Hero, big?: number): Fitter;
