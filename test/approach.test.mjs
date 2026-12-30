import { test, expect } from 'bun:test';
import { mkdtempSync, existsSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, basename } from 'node:path';
import { approach, hubView } from '../tools/approach.mjs';

test('the approach records distinct views without relabelling a late start', async () => {
  const paths = [], targets = [], samples = [-51, -49, -20];
  const dir = mkdtempSync(join(tmpdir(), 'approach-'));
  const prefix = join(dir, 'round-game-webkit-iphone');
  const stale = prefix + '-before70.png';
  try {
    writeFileSync(stale, 'old');
    await approach({
      waitForFunction: async (_, m) => targets.push(m),
      evaluate: async () => samples.shift(),
      screenshot: async ({ path }) => paths.push(basename(path)),
    }, prefix);
    expect(existsSync(stale)).toBe(false);
  } finally {
    rmSync(dir, { recursive: true });
  }
  expect(targets).toEqual([-70, -50, -20]);
  expect(paths).toEqual(['round-game-webkit-iphone-before50.png', 'round-game-webkit-iphone-before20.png']);
});

test('the hub view is measured from the door while the game is loading', async () => {
  const paths = [];
  const dir = mkdtempSync(join(tmpdir(), 'hub-'));
  try {
    await hubView({
      waitForFunction: async check => {
        const me = { x: 30023, w: { ox: 30000 } };
        const hall = { in: true, room: { E: 12 }, end: null };
        expect(check({ me, hall })).toBe(false);
        me.x++;
        expect(check({ me, hall })).toBe(true);
        hall.in = false;
        expect(check({ me, hall })).toBe(false);
      },
      screenshot: async ({ path }) => paths.push(path),
    }, join(dir, 'enter'));
    expect(paths).toEqual([join(dir, 'enter-hub.png')]);
  } finally {
    rmSync(dir, { recursive: true });
  }
});
