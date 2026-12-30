import { test } from './plain.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { verse } from './contract.mjs';

const source = fs.readFileSync(new URL('../frame.js', import.meta.url), 'utf8');

test('walking in and out fades the final output while game volume and suspension stay independent', () => {
  class AudioNode {
    constructor(context) { this.context = context; }
    connect(target) { this.target = target; return target; }
    disconnect(target) { assert.equal(target, this.target); this.target = null; }
  }
  class AudioContext {
    destination = new AudioNode(this);
    currentTime = 12;
    state = 'running';
    createGain() {
      return Object.assign(new AudioNode(this), {
        gain: { value: 1, setTargetAtTime(value, at, duration) {
          assert.equal(at, 12);
          assert(duration > 0);
          this.value = value;
        } },
      });
    }
    suspend() { this.state = 'suspended'; return Promise.resolve(); }
    resume() { this.state = 'running'; return Promise.resolve(); }
  }
  let create;
  const V = verse(source + '\nexpose(window.AudioContext)', { AudioContext, AudioNode, expose: C => create = () => new C() });
  let ticks = 0;
  V.game = {};
  V.hallMix(.5);
  assert(V.silent);
  V.game.hallMusic = () => ticks++;
  V.hallMix(0);
  assert(!V.silent);
  assert.equal(ticks, 1);
  const ctx = create(), volume = ctx.createGain(), fx = ctx.createGain();
  assert.equal(volume.connect(ctx.destination), ctx.destination);
  const bus = volume.target;
  assert.equal(bus.target, ctx.destination);
  assert.equal(bus.gain.value, 0);
  assert.equal(fx.connect(volume), volume);
  assert.equal(fx.target, volume);
  volume.gain.value = .7;
  V.quiet(false);
  assert.equal(ctx.state, 'running');
  // WebKit can recreate the JS wrapper for a native destination between frames.
  ctx.destination = new AudioNode(ctx);
  for (const share of [.3, .8, 1, .5, 0]) {
    V.mixSound(share);
    assert.equal(bus.gain.value, share);
    assert(V.soundStatus().includes('running t=12.0 gain=' + share.toFixed(2)));
    assert.equal(volume.gain.value, .7);
  }
  V.hallMix(.5);
  assert.equal(bus.gain.value, .5);
  V.hallMix(null);
  assert.equal(ctx.state, 'suspended');
  V.hallMix(.2);
  assert.equal(ctx.state, 'running');
  assert.equal(bus.gain.value, .2);
  ctx.suspend();
  V.mixSound(1);
  V.quiet(false);
  assert.equal(ctx.state, 'suspended');
  volume.disconnect(ctx.destination);
  assert.equal(volume.target, null);
});
