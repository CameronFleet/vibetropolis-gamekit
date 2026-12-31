import { test } from './plain.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { verse } from './contract.mjs';

const frame = fs.readFileSync(new URL('../frame.js', import.meta.url), 'utf8');

function setup() {
  const failures = [];
  const context = {
    configure(config) { this.config = config; },
    unconfigure() { this.config = null; },
    getCurrentTexture() { return { width: 64, height: 64 }; },
  };
  class Canvas {
    getContext(kind) { return kind === 'webgpu' ? context : null; }
  }
  const canvas = new Canvas();
  const v = verse(frame, { HTMLCanvasElement: Canvas, document: { querySelector: () => canvas } });
  v.lost = why => failures.push(why);
  return { v, canvas, failures };
}

function gpu() {
  const device = new EventTarget();
  device.lost = new Promise(resolve => device.lose = resolve);
  return device;
}

test('WebGPU uses premultiplied presentation without mutating the game configuration', () => {
  const { v, canvas, failures } = setup();
  assert.equal(v.releaseGPU(), false);
  const ctx = canvas.getContext('webgpu');
  const configure = ctx.configure;
  assert.equal(canvas.getContext('webgpu').configure, configure);
  const options = Object.freeze({ alphaMode: 'opaque', device: gpu(), format: 'bgra8unorm', usage: 17 });
  ctx.configure(options);
  assert.equal(ctx.config.device, options.device);
  assert.equal(ctx.config.alphaMode, 'premultiplied');
  assert.equal(ctx.config.usage, 17);
  v.prepare();
  assert.equal(v.clear({}, [1, 2, 3, 4], 2), false);
  assert.equal(v.clear({}, [1, 2, 3, 4], 2), false);
  assert.equal(failures.length, 1);
  assert.match(failures[0], /scene depth/);
  assert.equal(v.releaseGPU(), true);
  assert.equal(ctx.config, null);
});

test('only the active WebGPU device reports loss and uncaptured errors', async () => {
  const { v, canvas, failures } = setup();
  const ctx = canvas.getContext('webgpu');
  const first = gpu(), second = gpu(), last = gpu();
  const configure = device => ctx.configure({ device, format: 'bgra8unorm' });
  configure(first);
  configure(second);
  first.lose({ reason: 'unknown', message: 'old device' });
  second.lose({ reason: 'unknown', message: 'current device' });
  await Promise.resolve();
  assert.deepEqual(failures, ['WebGPU: current device']);
  configure(last);
  const error = () => Object.assign(new Event('uncapturederror'), { error: Error('invalid texture') });
  first.dispatchEvent(error());
  last.dispatchEvent(error());
  v.releaseGPU();
  last.dispatchEvent(error());
  last.lose({ reason: 'unknown', message: 'already gone' });
  await Promise.resolve();
  assert.deepEqual(failures, ['WebGPU: current device', 'WebGPU: invalid texture']);
});
