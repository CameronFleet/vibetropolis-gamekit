import { test } from './plain.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { inspect, preview, approvedRequest } from '../tools/preview.mjs';

async function example(id, check, blocked = false) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'maker-'));
  const kit = path.resolve(import.meta.dir, '..');
  let server;
  try {
    const seam = path.join(root, 'games', id), release = path.join(root, 'release');
    fs.cpSync(path.join(kit,'games',id), seam, { recursive:true });
    fs.cpSync(path.join(kit,'example',id), release, { recursive:true });
    if (!blocked && id==='moth-minute') fs.copyFileSync(path.join(kit,'node_modules/@threejsverse/avatarkit/examples/lighthouse.json'), path.join(seam,'avatar.json'));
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
  assert.ok(!fs.existsSync(path.join(root,'site')));
}));
test('a blocked release is neither served nor approved', () => example('moth-minute',async ({d,approve,request}) => {
  assert.equal(d.scan.verdict,'blocked');
  assert.equal((await fetch(d.street+'/games/moth-minute/index.html')).status,404);
  assert.equal((await approve()).status,409);
  assert.throws(request,/blocked/);
},true));
