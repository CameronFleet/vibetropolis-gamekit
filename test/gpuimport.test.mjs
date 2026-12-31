import { test } from './plain.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { bytes, make, readSeam } from '../tools/seam.mjs';
import { review } from '../tools/review.mjs';
import { packageGame } from '../tools/package.mjs';
import { forgotten } from '../tools/addresses.mjs';

test('WebGPU and TSL survive packaging, review and import with local addresses', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gpu-import-'));
  try {
    const build = path.join(root, 'build'), seam = path.join(root, 'seam');
    fs.mkdirSync(build);
    fs.mkdirSync(seam);
    const three = new URL('./', import.meta.resolve('three/webgpu'));
    const modules = ['three.core.js', 'three.webgpu.js', 'three.tsl.js'];
    if (fs.existsSync(new URL('three.nodes.js', three))) modules.push('three.nodes.js');
    for (const file of modules) fs.copyFileSync(new URL(file, three), path.join(build, file));
    fs.copyFileSync(new URL('../LICENSE', three), path.join(build, 'LICENSE'));
    const imports = { three: './three.webgpu.js', 'three/webgpu': './three.webgpu.js', 'three/tsl': './three.tsl.js' };
    fs.writeFileSync(path.join(build, 'index.html'),
      '<head><script type="importmap">' + JSON.stringify({ imports }) + '</script></head>' +
      '<body><script type="module">import { WebGPURenderer } from "three/webgpu"; import { float } from "three/tsl";</script></body>');
    const game = JSON.parse(fs.readFileSync(new URL('../games/coinfield/game.json', import.meta.url)));
    game.renderer = 'webgpu';
    fs.writeFileSync(path.join(seam, 'game.json'), JSON.stringify(game));
    fs.writeFileSync(path.join(seam, 'adapter.js'), 'export {};');
    const changes = [{ file: 'index.html', find: '"./three.', put: '"./{{base}}three.', times: 3 }];
    const patch = () => fs.writeFileSync(path.join(seam, 'patch.json'), JSON.stringify({ format: 1, changes }));
    patch();
    const roots = [{ dir: build }, { dir: seam, pre: 'games/coinfield/' }];
    const report = review(roots);
    assert.deepEqual(report.findings.filter(f => f.severity !== 'note'), []);
    assert.equal(packageGame(build, seam, path.join(root, 'gpu.zip')), modules.length + 5);
    const warnings = [];
    const load = () => make(build, readSeam(seam, game.id), { id: game.id, tmp: root, warn: m => warnings.push(m) });
    const { files } = await load();
    const read = file => bytes(files.get(file)).toString();
    assert.match(read('index.html'), /"three\/tsl":"\.\/games\/coinfield\/three\.tsl\.js"/);
    assert.deepEqual(forgotten([...files.keys()], read, 'games/coinfield/'), []);
    assert.deepEqual(warnings, []);
    fs.writeFileSync(path.join(seam, 'seam.json'), JSON.stringify({ patient: ['three.webgpu.js'] }));
    const result = await load();
    assert.match(warnings[0], /WebGLRenderer.*compileAsync/);
    for (const file of modules) assert.equal(bytes(result.files.get(file)).equals(fs.readFileSync(new URL(file, three))), true);

    // Neither a patched stock module nor a game reusing its name inherits library exceptions.
    changes.push({ file: 'three.webgpu.js', find: '', put: 'fetch("https://play.example.com/");\n' });
    patch();
    fs.writeFileSync(path.join(build, 'three.tsl.js'), 'let value = 123;' + 'value+=other;'.repeat(300));
    const findings = review(roots).findings;
    assert.ok(findings.some(f => f.file === 'three.webgpu.js' && f.rule === 'window-as-value' && f.severity === 'person'));
    assert.ok(findings.some(f => f.file === 'three.webgpu.js' && f.rule === 'network' && f.severity === 'block'));
    assert.ok(findings.some(f => f.file === 'three.tsl.js' && f.rule === 'minified' && f.severity === 'block'));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
