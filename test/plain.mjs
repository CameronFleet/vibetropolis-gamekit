// test(name, f) as node:test has it, and also for a file that is started by itself: `bun test/tower.test.mjs` runs its tests one after the other, says ok or BAD, and ends with 1 if one was bad.
import { test as runner } from 'node:test';
let line = null, bad = 0;
const alone = async (name, f) => { try { await f(); console.log('ok  ', name); } catch (e) { bad++; console.log('BAD ', name, '\n', e?.stack || e); } };
export function test(name, ...a) {
  try { return runner(name, ...a); } catch (e) { if (!/outside of the test runner/.test(e?.message)) throw e; }
  line ??= Promise.resolve().then(() => setTimeout(() => line.then(() => { console.log(bad ? `${bad} BAD` : 'good'); process.exit(bad ? 1 : 0); })));
  line = line.then(() => alone(name, a.find(f => typeof f === 'function')));
}
