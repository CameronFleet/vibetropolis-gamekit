import { test } from './plain.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { review } from '../tools/review.mjs';

test('patch removals are context while surviving requests and substitutions remain visible', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'patch-review-'));
  try {
    const url = 'https://example.org/remote.js';
    const seam = path.join(root, 'games/sample');
    fs.mkdirSync(seam, {recursive:true});
    const run = (put, extra='') => {
      fs.writeFileSync(path.join(root,'index.html'), '<script src="'+url+'"></script>'+extra);
      fs.writeFileSync(path.join(seam,'patch.json'),JSON.stringify({
        format:1,changes:[{file:'index.html',find:url,put}]
      },null,2));
      return review([{dir:root}]).findings.filter(f=>f.rule==='outside-address');
    };
    assert.deepEqual(run('local.js'),[]);
    const risky = run('https://example.net/other.js');
    assert(risky.some(f=>f.file==='index.html' && f.severity==='block'));
    assert(risky.some(f=>f.file.endsWith('patch.json') && f.line===7));
    assert(run('local.js','<script src="https://example.org/kept.js"></script>').some(f=>f.severity==='block'));
  } finally { fs.rmSync(root,{recursive:true,force:true}); }
});

test('container canvas selectors stay confined to a simple quoted attribute', async () => {
  const {canvasSelector}=await import('../tools/package-files.mjs');
  for (const s of ['canvas','#view','.viewport','#room canvas','div.stage canvas']) assert(canvasSelector(s));
  for (const s of ['#room iframe','div canvas, body','a" onclick="x','canvas\nbody','[href]', ['canvas']]) assert(!canvasSelector(s));
});

test('multiline source findings quote the actual reference', async () => {
  const {scanJS}=await import('../tools/review.mjs');
  const flags=[];
  scanJS('const shader = `\n// Disney roughness model\nvoid main(){}\n`;','light.js',(...args)=>flags.push(args));
  assert.equal(flags.find(f=>f[2]==='known-name')[1],2);
});
