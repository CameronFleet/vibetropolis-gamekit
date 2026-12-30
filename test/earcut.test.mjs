import { test } from './plain.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { review } from '../tools/review.mjs';

test('Earcut notice advice follows the actual port and checks the shipped notice', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'earcut-'));
  try {
    const write = (name, value) => fs.writeFileSync(path.join(dir, name), value);
    const notes = () => review([{dir}]).findings.filter(f => f.reason.includes('Mapbox Earcut'));
    write('index.html', '<script src="vendor.js"></script>');
    write('LICENSE.txt', 'MIT License');
    write('vendor.js', '// Three.js');
    assert.deepEqual(notes(), []);
    write('vendor.js', '// Three.js\n// Port from https://github.com/mapbox/earcut (v2.2.4)');
    write('LICENSE.txt', 'Copyright (c) 2016, Mapbox');
    const [note] = notes();
    assert.equal(note.severity, 'note');
    assert.equal(note.line, 2);
    assert.equal(note.file, 'vendor.js');
    write('LICENSE.txt', `ISC License
Copyright (c) 2016, Mapbox
Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.`);
    assert.deepEqual(notes(), []);
  } finally { fs.rmSync(dir, {recursive:true, force:true}); }
});
