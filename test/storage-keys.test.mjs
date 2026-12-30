import { test } from './plain.mjs';
import assert from 'node:assert/strict';
import { scopeStorage } from '../tools/storage-keys.mjs';
import { gameId } from '../tools/game-id.mjs';

test('game IDs retain the random suffix for long and non-Latin names', () => {
  for (const name of ['a'.repeat(60), '🗼', 'Race & Run', 'é'.repeat(60)]) {
    const id = gameId(name);
    assert.match(id, /^[a-z0-9-]{1,11}-[0-9a-f]{12}$/);
    assert.notEqual(id, gameId(name));
  }
});
test('storage edits are consistent across scripts, idempotent and leave data intact', () => {
  const html = { text: '<script>window.localStorage.setItem("coins",2)</script><p>localStorage.getItem("coins")</p>' };
  const js = { text: 'localStorage.getItem("coins"); localStorage.removeItem("coins"); // localStorage.getItem("other")' };
  const files = new Map([['index.html', html], ['play.js', js]]);
  assert.ok(scopeStorage(files, 'town', () => {}).changed);
  assert.equal(html.text, '<script>window.localStorage.setItem("town.coins",2)</script><p>localStorage.getItem("coins")</p>');
  assert.equal(js.text, 'localStorage.getItem("town.coins"); localStorage.removeItem("town.coins"); // localStorage.getItem("other")');
  assert.equal(scopeStorage(files, 'town', () => {}), undefined);
});
test('a shadowed, ambiguous, colliding or long key keeps all related reads and writes unchanged', () => {
  for (const text of ['const localStorage = x', 'localStorage.getItem(key)', 'localStorage.setItem("town.coins",5)',
    'localStorage.clear()', 'window["localStorage"].getItem("coins")', 'localStorage.getItem("' + 'é'.repeat(30) + '")']) {
    const other = { text: 'localStorage.getItem("coins")' };
    const plan = scopeStorage(new Map([['a.js', { text }], ['b.js', other]]), 'town', () => {});
    assert.equal(plan.changed, false);
    assert.equal(other.text, 'localStorage.getItem("coins")');
  }
  const id = 'a'.repeat(40);
  const js = { text: 'localStorage.getItem("' + 'b'.repeat(23) + '")' };
  assert.ok(scopeStorage(new Map([['x.js',js]]), id, () => {}).changed);
  assert.ok(js.text.includes(id + '.' + 'b'.repeat(23)));
});

test('a computed or inline reader prevents splitting a shared key across files', () => {
  const html = {text:'<button onclick="localStorage.removeItem(\'coins\')">Clear</button>'};
  const js = {text:'localStorage.setItem("coins", 3)'};
  const plan = scopeStorage(new Map([['index.html',html],['play.js',js]]),'town',()=>{});
  assert.equal(plan.changed,false);
  assert.equal(js.text,'localStorage.setItem("coins", 3)');
});
