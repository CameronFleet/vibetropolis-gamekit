// bun test/webgpu.mjs — runs the real Three.js renderer and reads back the
// frame exactly as the paired host does. Requires Chromium with a WebGPU adapter.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ channel: 'chromium' });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.route('**/*', route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><script src="/frame.js"></script><canvas></canvas>' });
    if (!/^\/(frame|three\.(core|tsl|webgpu))\.js$/.test(path)) return route.abort();
    const dir = path === '/frame.js' ? '..' : '../node_modules/three/build';
    return route.fulfill({ path: new URL(dir + path, import.meta.url).pathname });
  });
  for (const antialias of [false, true]) {
    await page.goto('https://localhost/');
    const results = await page.evaluate(async antialias => {
      const T = await import('/three.webgpu.js');
      const canvas = document.querySelector('canvas');
      const renderer = new T.WebGPURenderer({ canvas, antialias, alpha: false });
      await renderer.init();
      if (!renderer.backend.isWebGPUBackend) throw Error('WebGPU adapter unavailable');
      const scene = new T.Scene(), cam = new T.PerspectiveCamera(90, 1, 0.1, 100);
      cam.coordinateSystem = T.WebGPUCoordinateSystem;
      cam.updateProjectionMatrix();
      scene.background = new T.Color(0x0000ff);
      const box = new T.Mesh(new T.PlaneGeometry(.5, .5), new T.MeshBasicMaterial({ color: 0xff0000 }));
      box.position.z = -1;
      scene.add(box);
      const tri = [-1.5,-2,-2,0, 1.5,-2,-2,0, 1.5,2,-2,0, -1.5,-2,-2,0, 1.5,2,-2,0, -1.5,2,-2,0];
      const failed = [];
      verse.lost = m => failed.push(m);
      verse.view = { m: new T.Matrix4().elements, anchor: { x: 0, y: 0, z: 0, yaw: 0 }, fov: 90, k: 1 };
      const arch = { way: [0, -2, 0, 1], arch: [1.3, 0, 0, 1.3], base: 0 };
      const floor = { way: [0, -2, 0, 1], from: -.5, reach: 1, y: -1, hero: [0, -2] };
      const sheet = tri.map((v, i) => i % 4 === 3 ? 1000 : v);
      verse.after = camera => verse.clear(camera, tri, 2, arch);
      verse.prepare();
      const results = [];
      for (const size of [64, 128]) {
        renderer.setSize(size, size);
        verse.lens(cam);
        renderer.render(scene, cam);
        // Three r187 converts to sRGB in a final quad pass. Read the depth
        // from before that quad, while drawing the opening over its output.
        const target = renderer._getFrameBufferTarget();
        const depth = renderer._textures.get(target).depthTexture;
        const texture = renderer.backend.get(depth).texture;
        verse.unlens(texture);
        const bitmap = await createImageBitmap(canvas);
        const context = new OffscreenCanvas(size, size).getContext('2d');
        context.drawImage(bitmap, 0, 0);
        bitmap.close();
        const pixel = (x, y = .5) => Array.from(context.getImageData(size * x, size * y, 1, 1).data);
        const result = { samples: texture.sampleCount, outside: pixel(.05), opening: pixel(.25),
          foreground: pixel(.5), arch: pixel(.25, .25) };
        // An explicit post-processing target keeps the scene depth while
        // the quad draws colour to the screen. The floor blends halfway at
        // the middle of its reach, except directly under the player.
        const main = new T.RenderTarget(size, size, {
          depthTexture: new T.DepthTexture(size, size), samples: antialias ? 4 : 0,
        });
        const quad = new T.QuadMesh(new T.MeshBasicMaterial({ map: main.texture }));
        verse.after = camera => verse.clear(camera, sheet, 2, floor);
        verse.lens(cam);
        renderer.setRenderTarget(main);
        renderer.render(scene, cam);
        renderer.setRenderTarget(null);
        quad.render(renderer);
        verse.unlens(renderer.backend.get(main.depthTexture).texture);
        const floorBitmap = await createImageBitmap(canvas);
        context.clearRect(0, 0, size, size);
        context.drawImage(floorBitmap, 0, 0);
        floorBitmap.close();
        results.push({ ...result, under: pixel(.5, .75), blend: pixel(.7, .75)[3] });
        quad.material.dispose();
        main.dispose();
        verse.after = camera => verse.clear(camera, tri, 2, arch);
        verse.shut();
      }
      if (!verse.releaseGPU()) throw Error('Canvas not released');
      renderer.dispose();
      return { results, failed };
    }, antialias);
    assert.deepEqual(errors, []);
    assert.deepEqual(results.failed, []);
    for (const { blend, ...result } of results.results) {
      assert.ok(blend > 90 && blend < 165, 'floor should be partially transparent, alpha was ' + blend);
      assert.deepEqual(result, {
        samples: antialias ? 4 : 1, arch: [0, 0, 255, 255], under: [0, 0, 255, 255],
        outside: [0, 0, 255, 255], opening: [0, 0, 0, 0], foreground: [255, 0, 0, 255],
      });
    }
    console.log('WebGPU opening, occlusion and resize passed at', antialias ? '4x' : '1x');
  }
} finally {
  await browser.close();
}
