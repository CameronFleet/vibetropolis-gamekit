import { test } from './plain.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const key = 'vt_' + 'x'.repeat(43);
const release = ['submit','moth-minute','example/moth-minute'];
async function cli(args, origin, error) {
  const proc = Bun.spawn([process.execPath,'tools/publish.mjs',...args,'--json',...origin ? ['--local',origin] : []],
    { cwd: import.meta.dir + '/..', env:{ GAME_LOCAL_KEY:key }, stdout:'pipe', stderr:'pipe' });
  const [code, out, err] = await Promise.all([proc.exited,proc.stdout.text(),proc.stderr.text()]);
  assert.ok(!(out + err).includes(key));
  if (error) {
    assert.equal(code,1);
    assert.match(JSON.parse(err).error,error);
    return;
  }
  assert.equal(code,0,err);
  return out.trim().split('\n').map(line=>JSON.parse(line));
}

test('offline check uses no key and rejects incorrect IDs and remote test origins',async () => {
  const [dry] = await cli([...release,'--dry-run']);
  assert.equal(dry.status,'offline');
  assert.equal(dry.scan.block,0);
  assert.equal(dry.findings.length,dry.scan.person);
  await cli([...release,'--rights','--approved','stale'],null,/approved digest/);
  await cli(['submit','wrong','example/moth-minute','--seam','games/moth-minute','--dry-run'],null,/same game ID/);
  await cli(['list'],'https://example.test',/loopback/);
});

test('interrupted upload resumes and an ambiguous submission retries with the same baseline and request',async () => {
  const json = Response.json;
  const received = new Set(), bodies = [];
  const draft = { id:'moth-minute', activeVersion:3, status:'live', quota:{remaining:1,termsAccepted:true} };
  let interrupted = false, manifest, polls = 0;
  const server = Bun.serve({ hostname:'127.0.0.1', port:0, async fetch(req) {
    const { pathname,origin } = new URL(req.url);
    assert.equal(req.headers.get('origin'),origin);
    assert.equal(req.headers.get('authorization'),'Bearer ' + key);
    assert.equal(req.headers.get('cookie'),null);
    if (req.method === 'GET') {
      polls++;
      return json(polls > 2 ? {...draft,activeVersion:4,candidateVersion:4} : draft);
    }
    if (pathname.endsWith('/uploads')) {
      const {files} = await req.json();
      if (manifest) assert.deepEqual(files,manifest);
      manifest = files;
      return json({upload:'test-upload',received:[...received],submitted:false});
    }
    if (req.method === 'PUT') {
      const [i,j] = pathname.split('/').slice(-2);
      const part = i + '-' + j;
      assert.ok(!received.has(part));
      assert.equal(createHash('sha256').update(await req.bytes()).digest('hex'),manifest[i].parts[j]);
      if (received.size && !interrupted) {
        interrupted = true;
        return json({say:'Interrupted'},{status:429,headers:{'retry-after':'5'}});
      }
      received.add(part);
      return json({received:true});
    }
    assert.ok(pathname.endsWith('/versions'));
    bodies.push(await req.json());
    if (bodies.length === 1) return json({}, {status:503});
    return json({...draft,status:'queued',candidateVersion:4,pollAfterSeconds:1});
  }});
  try {
    const args = [...release,'--rights','--watch'];
    await cli(args,server.url.origin,/Interrupted/);
    assert.equal(received.size,1);
    const results = await cli(args,server.url.origin);
    assert.deepEqual(results.map(r=>r.status),['queued','live']);
    assert.equal(received.size,manifest.reduce((n,f)=>n+f.parts.length,0));
    assert.equal(bodies.length,2);
    assert.equal(bodies[0].from,3);
    assert.equal(bodies[0].request,'test-upload');
    assert.deepEqual(bodies[0],bodies[1]);
  } finally { await server.stop(true); }
});
