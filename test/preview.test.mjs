import { test } from './plain.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { inspect, preview, approvedRequest } from '../tools/preview.mjs';

async function example(id, check, blocked = false, couch = false) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'maker-'));
  const kit = path.resolve(import.meta.dir, '..');
  let server;
  try {
    const seam = path.join(root, 'games', id), release = path.join(root, 'release');
    fs.cpSync(path.join(kit,'games',id), seam, { recursive:true });
    fs.cpSync(path.join(kit,'example',id), release, { recursive:true });
    if (!blocked && id==='moth-minute') fs.copyFileSync(path.join(kit,'node_modules/@threejsverse/avatarkit/examples/lighthouse.json'), path.join(seam,'avatar.json'));
    if (couch) {
      const file=path.join(seam,'game.json');
      fs.writeFileSync(file,JSON.stringify({...JSON.parse(fs.readFileSync(file)),players:{room:4},
        front:{machine:'couch'},couch:{mode:'custom',minPlayers:2,design:{sofa:'tufted',bezel:'radio'}}}));
    }
    if (blocked) fs.writeFileSync(path.join(release,'blocked.js'), 'eval("1")');
    const file = path.join(root,'decisions',id+'.json');
    fs.mkdirSync(path.dirname(file));
    const notes = { choices:{Game:'Keep this score local'}, licences:[{what:'game',licence:'MIT',by:'Example'}] };
    fs.writeFileSync(file,JSON.stringify(notes));
    server = await preview(id, release, root);
    const url = server.url, origin = new URL(url).origin;
    const d = await (await fetch(url+'review')).json();
    const approve = (from = origin) => fetch(url+'approve', {
      method:'POST', headers:{origin:from, 'x-preview':d.revision}
    });
    const request = () => approvedRequest(inspect(id, release, root));
    await check({id, root, seam, release, file, notes, d, approve, request, url});
  } finally {
    server?.stop();
    fs.rmSync(root, {recursive:true,force:true});
  }
}

test('one local game, isolated approval and an exact saveGame request', () => example('moth-minute',async ({id,release,seam,d,url,approve,request,notes,file}) => {
  assert.ok(d.avatarName);
  const portrait=await fetch(url+'avatar.png');
  assert.equal(portrait.headers.get('content-type'),'image/png');
  assert.ok((await portrait.arrayBuffer()).byteLength>1000);
  assert.notEqual(new URL(url).origin,d.street);
  const game = new URL(d.sandbox);
  assert.notEqual(game.origin,d.street);
  assert.notEqual(game.origin,new URL(url).origin);
  assert.equal((await approve('null')).status,403);
  assert.equal((await fetch(game.origin+'/review')).status,404);
  assert.equal((await fetch(new URL('games/moth-minute/index.html',game))).status,404);
  const page = await fetch(game);
  assert.equal(page.headers.get('access-control-allow-origin'),'null');
  const policy = page.headers.get('content-security-policy');
  assert.match(policy,/^sandbox allow-scripts; default-src 'none'/);
  assert.match(policy,/worker-src 'none'/);
  assert.ok(policy.endsWith('connect-src ' + new URL('.', game).href));
  assert.ok(policy.includes('frame-ancestors ' + new URL(url).origin + ';'));
  assert.match(await page.text(),/frame\.js.*bridge\.js[\s\S]*games\/moth-minute\/adapter\.js/);
  assert.equal((await fetch(url+'games/list.json')).status,403);
  assert.equal((await fetch(d.street+'/review')).status,404);
  const list = await (await fetch(d.street+'/games/list.json')).json();
  assert.equal(list.length,1);
  assert.ok(list[0].lot && !list[0].plot);
  assert.equal(d.design.machine,'classic');
  assert.equal(d.choices.Game,notes.choices.Game);
  assert.equal((await approve(d.street)).status,403);
  assert.throws(request,/No maker approval/);
  assert.ok((await approve()).ok);
  assert.deepEqual(request(),{id,build:{files:release,handed:d.scan.handed},seam:{files:seam},licences:notes.licences});
  for (const f of [path.join(release,'game.js'),path.join(seam,'adapter.js'),file]) {
    const original = fs.readFileSync(f);
    if (f === file) fs.writeFileSync(f,JSON.stringify({...notes,issues:['Needs testing']}));
    else fs.appendFileSync(f,'\n');
    assert.throws(request,/No maker approval/);
    assert.equal((await approve()).status,409);
    fs.writeFileSync(f,original);
  }
}));
test('a fresh tower preview includes the patched game without importing to site', () => example('coinfield',async ({d,root}) => {
  assert.equal(d.scan.count.block,0);
  assert.ok(d.built);
  const js = await (await fetch(d.street+'/games/coinfield/game.js')).text();
  assert.match(js,/verse\.lens/);
  assert.doesNotMatch(js,/localStorage/);
  assert.match(js,/verse\.load/);
  assert.match(js,/verse\.save/);
  const page = await fetch(d.sandbox);
  assert.match(page.headers.get('content-security-policy'),/^sandbox allow-scripts allow-pointer-lock;/);
  const frame = await fetch(new URL('frame.js',d.sandbox));
  assert.doesNotMatch(await frame.text(),/frameElement/);
  assert.equal(await (await fetch(new URL('games/coinfield/game.js',d.sandbox))).text(),js);
  assert.ok(!fs.existsSync(path.join(root,'site')));
}));
test('a blocked release is neither served nor approved', () => example('moth-minute',async ({d,approve,request}) => {
  assert.equal(d.scan.verdict,'blocked');
  assert.equal(d.sandbox,undefined);
  assert.equal((await fetch(d.street+'/games/moth-minute/index.html')).status,404);
  assert.equal((await approve()).status,409);
  assert.throws(request,/blocked/);
},true));
test('worker fallback guidance reaches the preview and offline submission scan', () => example('moth-minute',async ({id,root,release,seam}) => {
  fs.appendFileSync(path.join(release,'game.js'),"\nnew Worker('sim.js');");
  const server = await preview(id,release,root);
  try {
    const d = await (await fetch(server.url+'review')).json();
    assert.ok(d.warnings.some(s => /main-thread fallback/.test(s)));
    assert.ok(d.sandbox);
    assert.match(await (await fetch(d.sandbox)).text(), /:where\(canvas\)\{touch-action:none\}/);
    const cli = Bun.spawnSync(['bun',path.resolve(import.meta.dir,'../tools/publish.mjs'),
      'submit',id,release,'--seam',seam,'--dry-run','--json'], {cwd:root});
    assert.equal(cli.exitCode,0,cli.stderr.toString());
    assert.ok(JSON.parse(cli.stdout.toString()).findings.some(f => f.rule === 'worker' && f.reason.includes('fallback')));
  } finally { server.stop(); }
}));

test('maker review serves the live console model and its renderer', () =>
  example('moth-minute',async ({d,url})=>{
    assert.equal(d.design.machine,'couch');
    assert.equal(d.sofa.paint.sofa,'tufted');
    assert.equal(d.sofa.paint.bezel,'radio');
    for(const file of ['front/console.js','front/bezels.js','front/sofa.js','front/sculpt.js','front/couch.js',
      'example/coinfield/three.module.js','example/coinfield/three.core.js']) {
      const response=await fetch(url+file);
      assert.equal(response.status,200,file);
      assert.match(response.headers.get('content-type'),/javascript/);
    }
    assert.equal((await fetch(url+'example/coinfield/game.js')).status,403);
  },false,true));
