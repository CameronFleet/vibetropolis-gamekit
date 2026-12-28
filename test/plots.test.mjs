// The city's rule: the same question gets the same plot for ever. These lists may grow at the end; a changed line would move a game that stands already.
import { addressOf } from '../tower/words.js';
import { test } from './plain.mjs'; import assert from 'node:assert/strict'; import { LOTS, READY, HALL, giveLot, lotAt, before } from '../tower/lots.js'; import { LOT } from '../front/format.js'; import { givePlot, order, onPlot, doorOf, plotAt, PLOT } from '../tower/plots.js';
test('the first plots, for ever', () => assert.deepEqual(order([[0, 0], [-1, 0]]).map(p => `${addressOf(p)} ${p.at} ${p.height}`), ['9 Main Thread St -41,187 high', '10 Main Thread St -103,187 low', '11 Main Thread St -41,227 middle', '12 Main Thread St -103,227 low', '10 Gold -1,187 low', '9 Harbour -143,187 high', '12 Gold -1,227 landmark', '11 Harbour -143,227 low']));
test('a plot is given once and never changes', () => { const t = {}; for (const id of ['a', 'b', 'c']) t[id] = givePlot(t, id); assert.equal(new Set(Object.values(t).map(p => p.key)).size, 3); assert.equal(givePlot(t, 'b'), t.b); const gone = { a: t.a, c: t.c }; assert.equal(givePlot(gone, 'd').key, t.b.key, 'a free plot is filled first'); assert.equal(givePlot(gone, 'c'), t.c); assert.equal(givePlot(Object.entries(t).map(([id, plot]) => ({ id, plot })), 'a'), t.a); for (let i = 0; i < order().length - 3; i++) t[i] = givePlot(t, '' + i); assert.equal(givePlot(t, 'late'), null); });
test('no two plots touch another, no two have one address', () => { const L = []; for (let i = -3; i < 7; i++) for (let j = 0; j < 8; j++) for (const a of [0, 1]) for (const b of [0, 1]) L.push(plotAt(i, j, a, b)); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) assert.ok(Math.abs(L[i].at[0] - L[j].at[0]) >= PLOT || Math.abs(L[i].at[1] - L[j].at[1]) >= PLOT, L[i].key + ' ' + L[j].key); assert.equal(new Set(L.map(p => p.avenue + p.no)).size, L.length); });
test('the arcade\'s lots, for ever: the hall first, each given once, a plot in the list counts for nothing', () => {
  assert.deepEqual(LOTS.slice(0,READY).map(q=>q.key),Array.from({length:56},(_,i)=>'arcade,'+(i<8?i+1:i+17)));
  assert.deepEqual(LOTS.slice(0,2).map(l=>before(l)),[[-74.75,116.65],[-69.25,116.65]]);
  assert.deepEqual(LOTS.slice(READY).map(l=>l.at),[[-83, 55.3], [-61, 54.9], [-83, 44.1], [-61, 43.8], [-83, 33], [-61, 32.7], [-83, 11.7], [-61, 21.5], [-83, 0.5], [-61, 10.5], [-83, -10.6], [-61, -10.4], [-83, -21.8], [-61, -21.4], [-83, -32.9], [-61, -32.5]]);
  const t = { tall: order()[0] }; for (let i = 0; i < READY; i++) t['g' + i] = giveLot(t, 'g' + i); assert.deepEqual(Object.values(t).slice(1).map(l => l.no), LOTS.slice(0,READY).map(l=>l.no)); assert.equal(giveLot(t, 'more'), null); assert.equal(giveLot(t, 'g3'), t.g3); delete t.g2; assert.equal(giveLot(t, 'new').no, 3); assert.equal(givePlot({}, 'x').key, order()[0].key);
  for (const l of LOTS) { assert.ok(l.width >= LOT.least && l.depth >= LOT.least); assert.equal(lotAt(l.key), l); }
  // A back-to-back pair separates along depth even when one end cap is wider.
  for (const [n,a] of LOTS.entries()) for(const b of LOTS.slice(n+1)){
    const separated=[a.yaw,b.yaw].some(yaw=>[yaw,yaw+Math.PI/2].some(t=>{
      const extent=l=>(Math.abs(Math.cos(l.yaw-t))*l.width+Math.abs(Math.sin(l.yaw-t))*l.depth)/2;
      return Math.abs((a.at[0]-b.at[0])*Math.cos(t)-(a.at[1]-b.at[1])*Math.sin(t))>=extent(a)+extent(b)-.001;
    }));
    assert.ok(separated,a.key+' '+b.key);
  }
  for (const l of LOTS.slice(0, READY)) { assert.ok(l.at[0] - 4 >= HALL.x0 && l.at[0] + 4 <= HALL.x1 && l.at[1] - l.width / 2 >= HALL.z0 && l.at[1] + l.width / 2 <= HALL.z1 + .01, l.key); const [x] = before(l); assert.ok(x > -84 && x < -60); } });
test('the plot has the last word on the height', () => { const p = plotAt(-1, 0, 1, 0); assert.equal(onPlot({ height: 'landmark' }, p).height, 'low'); assert.equal(onPlot({ height: 'low' }, plotAt(0, 0, 0, 0)).height, 'low'); assert.deepEqual(doorOf(p), [-89, 187]); });
test('main street is filled first, by house number', () => { const L = order([[1, 0], [-1, 1], [0, 0], [0, 1], [-1, 0]]).slice(0, 8); assert.equal(new Set(L.map(p => p.avenue)).size, 1); assert.deepEqual(L.map(p => p.no), [9, 10, 11, 12, 13, 14, 15, 16]); });
