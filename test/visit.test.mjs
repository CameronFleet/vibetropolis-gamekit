import { test } from './plain.mjs';
import { fieldRules } from '../tools/fields.mjs';
import assert from 'node:assert/strict';
import { gameVisit, arrival } from '../visit.js';

const game = { id: 'field', stamp: 'one', build: 'fallback' };
const anchor = { x: 10, z: -8, yaw: Math.PI };

test('only a 3D game can opt in to account returns', () => {
  const g = { view: '3d', skill: 'adventure', resumePosition: true };
  assert.deepEqual(fieldRules(g), []);
  for (const bad of [{ view: '2d' }, { resumePosition: 'yes' }])
    assert.match(fieldRules({ ...g, ...bad })[0], /resumePosition/);
});

test('return at rest, facing and looking in independent directions', () => {
  const where = { x: 0, z: -53.75, yaw: 0, look: 1.25, y: 6, speed: 9, name: 'unused' };
  const saved = gameVisit(game, where);
  where.x = 25;
  assert.deepEqual(saved, { id: 'field', build: 'one', spot: { x: 0, z: -53.75, y: 6, yaw: 0, look: 1.25 } });
  assert.deepEqual(arrival(game, saved, anchor), { ...saved.spot, resume: true, speed: 0 });
});

test('another release, missing coordinates and invalid spots use the entrance', () => {
  const saved = gameVisit(game, { x: 23, z: 17, yaw: 2 });
  const fallback = { ...anchor, look: anchor.yaw, speed: 0, resume: true };
  for (const different of [{ ...game, stamp: 'two' }, { ...game, id: 'lake' }])
    assert.deepEqual(arrival(different, saved, anchor), fallback);
  for (const spot of [undefined, { x: 2 }, { x: '1', z: 2 }, { x: Infinity, z: 2 }, { x: 1, z: 1e8 }])
    assert.deepEqual(arrival(game, { ...saved, spot }, anchor), fallback);
  assert.equal(arrival(game, saved, anchor).look, 2);
});
