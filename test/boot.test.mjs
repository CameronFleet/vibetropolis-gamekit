import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { frontRules } from '../front/format.js';
import { BOOT_MS } from '../front/boot.js';
import { tryBuilding } from '../tools/building.mjs';
import game from '../games/moth-minute/game.json';

const sprite={x:100,y:16,frames:[['0.','11'],['1.','00']]};
const boot={sky:['#001122','#220044'],palette:['#00ffff','#ffffff'],sprites:[sprite]};
const check=b=>frontRules({boot:b});
test('loading art is optional and old cabinets get design feedback',async()=>{
  assert.equal(BOOT_MS,3500);
  assert.deepEqual(frontRules({}),[]);
  const plain=await tryBuilding({...game,front:{}});
  assert.deepEqual(plain.bad,[]);
  assert.ok(plain.say.some(t=>t.includes('front.art.fins')));
  assert.ok(plain.say.some(t=>t.includes('front.boot')));
  assert.ok(game.front.boot.sprites.some(s=>s.frames.length>=2));
  assert.deepEqual(frontRules(game.front),[]);
  assert.equal((await tryBuilding(game)).say.length,1);
});
test('pixel-art recipes are bounded and contain drawing data only',()=>{
  assert.deepEqual(check(boot),[]);
  for(const patch of [
    {url:'foreign'},{sky:['red']},{palette:Array(17).fill('#112233')},{stars:101},
    {sprites:null},{sprites:Array(33).fill(sprite)},{scenery:[[0,2,3,5,8,100,181]]},
    {scenery:[[2,1,2,3,4,5,6]]},{scenery:Array(97).fill([0,1,2,3,4,5,6])},
  ])assert.match(check({...boot,...patch})[0],/^front.boot/);
  for(const patch of [
    {x:-1},{scale:6},{period:0},{period:'400'},{phase:0.5},{frames:[['0','1.']]},
    {frames:[['2']]},{frames:[[' ']]},{frames:[['1'],['11']]},{frames:Array(7).fill(['0'])},
    {frames:Array(4).fill(Array(80).fill('0'.repeat(96)))},{onload:'do()'},
  ])assert.match(check({...boot,sprites:[{...sprite,...patch}]})[0],/^front.boot/);
});
