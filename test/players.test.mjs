import { test } from './plain.mjs';
import assert from 'node:assert/strict';
import { roomMode, showsVisitors } from '../tools/players.mjs';
import { gameRules } from '../tools/rules.mjs';

test('a tower chooses presence in game.json, with solo as the fallback', () => {
  const tower = { view: '3d' };
  assert.equal(roomMode(tower), 'single');
  assert(gameRules(tower).say.some(message => message.includes('players')));
  assert(!showsVisitors(tower));
  assert(!showsVisitors({ ...tower, players: 'single' }));
  assert(showsVisitors({ ...tower, players: { room: 8 } }));
  assert(!showsVisitors({ ...tower, players: { turns: true } }));
  assert.equal(roomMode({ view: '2d' }), undefined);
  assert(!showsVisitors({ view: '2d', players: { room: 4 } }));
});
