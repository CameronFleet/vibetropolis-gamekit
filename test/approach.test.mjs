import { test, expect } from 'bun:test';
import { approach } from '../tools/approach.mjs';

test('the approach records distinct views without relabelling a late start', async () => {
  const paths = [], targets = [], samples = [-51, -49, -20];
  await approach({
    waitForFunction: async (_, m) => targets.push(m),
    evaluate: async () => samples.shift(),
    screenshot: async ({ path }) => paths.push(path),
  }, 'shots/round-game-webkit-iphone');
  expect(targets).toEqual([-70, -50, -20]);
  expect(paths).toEqual(['shots/round-game-webkit-iphone-before50.png', 'shots/round-game-webkit-iphone-before20.png']);
});
