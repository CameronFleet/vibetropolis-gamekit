import { test } from './plain.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { listingFor } from '../tools/listed.mjs';
test('any game gets a stable board, custom listings are validated without altering game.json', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sign-'));
  try {
    const g = { id: 'new-walk', view: '3d', players: 'single' };
    const auto = listingFor(dir, g);
    assert.ok(auto.board.style);
    assert.deepEqual(auto, listingFor(dir, g));
    assert.deepEqual(Object.keys(auto), ['board']);
    assert.equal(g.board, undefined);
    fs.mkdirSync(dir + '/proof');
    const file = dir + '/proof/listing.json';
    const listing = {
      board: { ...auto.board, trim: 'mint' },
      multiplayer: { mode: 'solo' },
      discovery: {
        genre: 'adventure',
        summary: 'Walk among the stars.',
        session: 'open-ended',
        tags: [],
        setting: [],
        experience: [],
      },
      capabilities: { devices: ['keyboard'], saves: 'none' },
      provenance: { originalAuthor: 'Example', licences: [{ what: 'Code', by: 'Example', licence: 'MIT' }] },
    };
    fs.writeFileSync(file, JSON.stringify(listing));
    assert.deepEqual(listingFor(dir, g), listing);
    const p = listing.provenance;
    p.aliases = [{credit:'Example',alias:'Artist',evidence:'LICENSE and HTML metadata'}];
    fs.writeFileSync(file, JSON.stringify(listing));
    assert.throws(() => listingFor(dir, g), /alias sources/);
    p.repository='https://github.com/example/game';
    p.revision='a'.repeat(40);
    fs.writeFileSync(file, JSON.stringify(listing));
    assert.deepEqual(listingFor(dir, g), listing);
    p.aliases[0].verified=true;
    fs.writeFileSync(file, JSON.stringify(listing));
    assert.throws(() => listingFor(dir, g), /credit/);
    delete p.aliases;
    listing.board.style = 'unknown';
    fs.writeFileSync(file, JSON.stringify(listing));
    assert.throws(() => listingFor(dir, g), /style/);
    fs.writeFileSync(file, ' '.repeat(16385));
    assert.throws(() => listingFor(dir, g), /16 KiB/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
