// The pictures of several signs in two textures, for a street with few towers, all made at once: signAtlas(THREE, towers) -> { big, small } for towerMaterial(). towers: what makeTower() gave. The city makes them one by one, large ones only for the nearest.
import { signField, alien, deviceLetter, SIZE } from './sign.field.js'; import { ACROSS } from './sign.shade.js';
const { w, h, less } = SIZE;
/** How the graphics chip is to read them */
export const reading = (T, t) => { t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.flipY = false; t.needsUpdate = true; return t; };
/** One sign's two pictures. say: { line, pen, rows } as makeTower() gives them in t.sign */
export const pictures = (say, letters = Object.fromEntries(alien(say.line).map(c => [c, deviceLetter(c)]))) => signField(say.line, say.pen, { rows: say.rows, strange: c => letters[c] });
export function signAtlas(T, towers, bigRows = towers.length) {
  const n = towers.length, sw = w / less, sh = h / less, R = Math.ceil(n / ACROSS), big = new Uint8Array(w * h * 2 * Math.max(1, bigRows)), small = new Uint8Array(sw * ACROSS * sh * R); towers.forEach((t, i) => { const p = pictures(t.sign), x = i % ACROSS * sw, y = Math.floor(i / ACROSS) * sh; if (i < bigRows) big.set(p.big, i * w * h * 2); for (let v = 0; v < sh; v++) small.set(p.small.subarray(v * sw, (v + 1) * sw), (y + v) * sw * ACROSS + x); });
  return { big: reading(T, new T.DataTexture(big, w, h * Math.max(1, bigRows), T.RGFormat)), small: reading(T, new T.DataTexture(small, sw * ACROSS, sh * R, T.RedFormat)) };
}
