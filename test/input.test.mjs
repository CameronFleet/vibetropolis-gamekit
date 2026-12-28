import { test } from './plain.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { verse } from './contract.mjs';

const frame = fs.readFileSync(new URL('../frame.js', import.meta.url), 'utf8');
function game() {
  const events = new EventTarget(), document = { hidden: false, querySelectorAll: () => [] };
  const V = verse(frame, { document, addEventListener: events.addEventListener.bind(events) });
  V.run('free');
  return { V, document, send: (name, props) => events.dispatchEvent(Object.assign(new Event(name), props)) };
}

for (const event of ['blur', 'visibilitychange']) test('walking stops on ' + event + ' even without keyup', () => {
  const { V, document, send } = game();
  V.keys.add('w'); // inherited on entry, with no keydown in the game
  send('keydown', { key: 'Shift' });
  send('pointerdown', { pointerId: 2, clientX: 10, clientY: 80 });
  document.hidden = event === 'visibilitychange';
  send(event);
  assert.equal(V.keys.size, 0);
  assert.equal(V.fingers.size, 0);
  document.hidden = false;
  send('keydown', { key: 'S' });
  assert.deepEqual([...V.keys], ['s']);
  send('keyup', { key: 's' });
  assert.equal(V.keys.size, 0);
});

test('walking out keeps a captured finger until release', () => {
  const { V, send } = game();
  send('pointerdown', { pointerId: 3 });
  V.run('held');
  const seen = [];
  V.onfinger = what => seen.push(what);
  send('blur');
  send('pointermove', { pointerId: 3 });
  send('pointerup', { pointerId: 3 });
  assert.deepEqual(seen, ['move', 'up']);
});
