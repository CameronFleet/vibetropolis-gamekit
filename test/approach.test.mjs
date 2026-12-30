import { test, expect } from 'bun:test';
import { mkdtempSync, existsSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, basename } from 'node:path';
import { approach } from '../tools/approach.mjs';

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
