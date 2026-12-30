import { test } from './plain.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { packageGame } from '../tools/package.mjs';
import { checkPackageFiles } from '../tools/package-files.mjs';

function fixture(run) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'game-package-'));
  const build = path.join(root, 'release'), seam = path.join(root, 'kit'), output = path.join(root, 'game.zip');
  try {
    fs.mkdirSync(build);
    fs.mkdirSync(seam);
    fs.writeFileSync(path.join(build, 'index.html'), '<main>Play</main>');
    fs.writeFileSync(path.join(seam, 'game.json'), '{}');
    fs.writeFileSync(path.join(seam, 'adapter.js'), 'export {}');
    run(build, seam, output);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

test('package preserves nested files, credits and listing and applies build exclusions', () => {
  fixture((build, seam, output) => {
    fs.mkdirSync(path.join(build, 'assets'));
    fs.mkdirSync(path.join(seam, 'proof'));
    const binary = Buffer.alloc(1200000, 197);
    const listing = '{"title":"Café"}';
    fs.writeFileSync(path.join(build, 'assets', 'tile.png'), binary);
    fs.writeFileSync(path.join(build, 'LICENCE'), 'MIT');
    fs.writeFileSync(path.join(build, 'excluded'), 'do not include');
    fs.writeFileSync(path.join(seam, 'patch.json'), '{"format":1,"changes":[],"skip":["excluded"]}');
    fs.writeFileSync(path.join(seam, 'proof', 'listing.json'), listing);
    assert.equal(packageGame(build, seam, output), 7);
    assert.throws(() => packageGame(build, seam, output), /EEXIST/);
    const read = name => spawnSync('unzip', ['-p', output, name], { maxBuffer: 2000000 });
    const asset = read('build/assets/tile.png');
    if (asset.error?.code === 'ENOENT') return; // The system unzip utility is optional.
    assert.equal(asset.status, 0, asset.stderr.toString());
    assert.deepEqual(asset.stdout, binary);
    assert.equal(read('build/LICENCE').stdout.toString(), 'MIT');
    assert.equal(read('seam/proof/listing.json').stdout.toString(), listing);
    assert.notEqual(read('build/excluded').status, 0);
  });
});

test('package refuses symlinks, missing required files and in-tree output before writing', () => {
  fixture((build, seam, output) => {
    const run = () => packageGame(build, seam, output);
    assert.throws(() => packageGame(build, seam, path.join(seam, 'game.zip')), /outside/);
    fs.unlinkSync(path.join(seam, 'adapter.js'));
    assert.throws(run, /Missing seam\/adapter.js/);
    fs.symlinkSync(build, path.join(seam, 'outside'));
    assert.throws(run, /link/);
    assert.ok(!fs.existsSync(output));
  });
});

test('package checks publishing budgets and portable destinations', () => {
  const check = (...files) => checkPackageFiles(files.map(([name, size]) => ({ name, size })));
  assert.throws(() => check(['build/x', 400000001]), /400 MB/);
  assert.throws(() => check(['seam/art/x', 4194305]), /4 MiB/);
  assert.throws(() => check(['seam/game.json', 262144], ['seam/adapter.js', 1]), /256 KiB/);
  assert.throws(() => check(['build/Café', 0], ['build/cafe\u0301', 0]), /Duplicate/);
  assert.throws(() => check(['build/x', 0], ['build/X/a', 0]), /folder/);
  assert.throws(() => checkPackageFiles(Array(10001).fill({})), /10,000/);
});
