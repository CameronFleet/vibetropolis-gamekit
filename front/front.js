// The small front of a 2D game, ready to stand in a street: its house, the screen as its opening, the light before it. Where it stands is given from outside, and nothing in here knows a city.
//   const f = makeFront(THREE, g, { at: [x, z], yaw, width, depth }, { U, COM, foot, fine });  scene.add(f.root)
// g: an entry of the register or a game.json. at: the lot's middle; yaw: the way it looks, as for a tower; U, COM: the street's uniforms and shader text; foot: the pavement's height; fine: 0.5 makes the sign's picture half as large
// street: [x, z] when the front goes into a street that is turned by half a turn round that spot, as the city's is: scene is then the street's own group
import { bootPainter } from './boot.js';
import { LOT, frontOf } from './format.js';
import { shape } from './shape.js';
import { wallMaterial, screenMaterial, poolMaterial, signPicture } from './material.js';
import { rgb } from '../tower/format.js';
export function makeFront(T, g, lot, { U, COM, foot = 0, fine = 1, street }) {
  if (!(lot.width >= LOT.least && lot.depth >= LOT.least)) throw Error(`${g.id}: its lot is ${lot.width} by ${lot.depth} m, and a front needs ${LOT.least} by ${LOT.least}`);
  const front = frontOf(g),
    S = shape(front, lot),
    root = new T.Group(),
    geo = new T.BufferGeometry(),
    light = { value: new T.Vector3(...rgb(front.light)) },
    F = S.depth / 2,
    s = Math.sin(lot.yaw),
    c = Math.cos(lot.yaw),
    [x, z] = lot.at;
  root.position.set(street ? street[0] - x : x, foot, street ? street[1] - z : z);
  root.rotation.y = lot.yaw + (street ? Math.PI : 0);
  root.updateMatrix();
  const uMe = { value: root.matrix };
  for (const [k, n] of [['position', 3], ['normal', 3], ['colour', 3], ['kind', 3], ['uv', 2]]) geo.setAttribute(k, new T.BufferAttribute(new Float32Array(S[k]), n));
  const sign = signPicture(T, front, fine),
    walls = new T.Mesh(geo, wallMaterial(T, U, COM, { uMe, uFoot: { value: foot }, uLight: light, uSign: { value: sign }, uAt: { value: new T.Vector4(S.wide / 2, S.wall, S.screen.z, F) }, uRow: { value: 1.1 } }));
  const none = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  none.needsUpdate = true;
  const u = { uMe, uUp: { value: new T.Vector2(S.screen.y, S.screen.z) }, uFoot: { value: foot }, uLight: light, map: { value: none }, uHas: { value: 0 }, uGone: { value: 0 }, uTube: { value: 1 }, uShape: { value: S.screen.w / S.screen.h } },
    face = new T.Mesh(new T.PlaneGeometry(S.screen.w, S.screen.h), screenMaterial(T, U, COM, u)),
    pool = new T.Mesh(new T.PlaneGeometry(S.wide + 1.7, 3).rotateX(-Math.PI / 2), poolMaterial(T, U, COM, { uLight: light }));
  face.position.set(0, S.screen.y, S.screen.z);
  pool.position.set(0, 0.035, F + 0.1);
  pool.renderOrder = 4;
  root.add(walls, face, pool);
  root.name = 'front ' + g.id;
  let has = false, attract;
  // The sealed player cannot give the street its framebuffer. Reuse its
  // illustrated scene as an attract loop until a real picture is available.
  // Only visible, nearby faces spend any time painting frames.
  if (front.boot) {
    const point = new T.Vector3(), calm = matchMedia('(prefers-reduced-motion: reduce)');
    face.onBeforeRender = (_, scene, camera) => {
      if (has || point.setFromMatrixPosition(face.matrixWorld).distanceToSquared(camera.position) > 144) return;
      const now = performance.now();
      if (!attract) {
        const source = document.createElement('canvas'), paint = bootPainter(source, g);
        const cropped = document.createElement('canvas');
        cropped.width = Math.round(source.height * S.screen.w / S.screen.h);
        cropped.height = source.height;
        const texture = new T.CanvasTexture(cropped);
        texture.flipY = false;
        texture.magFilter = T.NearestFilter;
        const pen = cropped.getContext('2d');
        attract = { texture, last: -Infinity, draw(now) {
          paint(now, calm.matches, true);
          pen.drawImage(source, Math.round((cropped.width-source.width)/2), 0);
          texture.needsUpdate = true;
        } };
      }
      if (attract.last === -Infinity || (!calm.matches && now - attract.last >= 100)) {
        attract.draw(now);
        attract.last = now;
      }
      u.map.value = attract.texture;
      u.uHas.value = 1;
    };
  }
  const local = (wx, wz) => [(wx - x) * c - (wz - z) * s, (wx - x) * s + (wz - z) * c],
    back = (a, b) => [x + a * c + b * s, z - a * s + b * c];
  return {
    g,
    root,
    /** what one may leave out from afar: its screen and the light before it */ small: [face, pool],
    lot,
    screen: S.screen,
    depth: S.depth,
    tris: S.tris,
    /** street to lot and back: [across, towards the street] */ local,
    back,
    /** standing in front of the controls, within reach of the Play prompt */
    inside: (a, b) => Math.abs(a) < Math.max(S.open, S.wide / 2) && b < S.depth / 2 + 1.25 && b > S.depth / 2,
    /** the nearest free spot for somebody of radius r who would stand in it, or null */
    solid(wx, wz, r) {
      const [a, b] = local(wx, wz);
      for (const [x0, z0, x1, z1] of S.boxes) {
        if (a <= x0 - r || a >= x1 + r || b <= z0 - r || b >= z1 + r) continue;
        const d = [a - x0 + r, x1 + r - a, b - z0 + r, z1 + r - b],
          i = d.indexOf(Math.min(...d));
        return back(i === 0 ? x0 - r : i === 1 ? x1 + r : a, i === 2 ? z0 - r : i === 3 ? z1 + r : b);
      }
      return null;
    },
    /** the game's picture, a texture; null: none any more */
    picture(t) {
      has = !!t;
      u.map.value = t || none;
      if (!t) u.uHas.value = u.uGone.value = 0;
    },
    /** how far its page has loaded, 0 to 1 */
    wait(k) {
      u.uGone.value = k;
    },
    /** 1: seen from the street, 0: the camera stands square to it */
    look(k) {
      u.uTube.value = k;
    },
    step(dt) {
      if (has && u.uHas.value < 1) u.uHas.value = Math.min(1, u.uHas.value + dt / 0.5);
    },
    dispose() {
      for (const m of [walls, face, pool]) (m.geometry.dispose(), m.material.dispose());
      attract?.texture.dispose();
      sign.dispose();
      none.dispose();
    },
  };
}
