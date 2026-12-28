// bun tools/dev.mjs [port]   serves site/ on http://127.0.0.1:8000/ (without a port of your own: the next free one from there) and rebuilds + reloads the page when something in src/, games/ or kits/ changes
import { existsSync, watch } from 'node:fs';
const root = process.cwd() + '/', subs = new Set(); let t, busy = false, again = false;
async function build() {
  if (busy) { again = true; return; } busy = true; const a = Date.now();
  const r = Bun.spawnSync(['bash', 'build.sh'], { cwd: root, stderr: 'pipe' });
  console.log(new Date().toTimeString().slice(0, 8), r.exitCode ? 'BUILD FAILED\n' + r.stderr : `built in ${Date.now() - a} ms`);
  if (!r.exitCode) for (const c of subs) try { c.enqueue('data: r\n\n'); } catch { subs.delete(c); }
  busy = false; if (again) { again = false; build(); }
}
for (const d of ['src', 'games', 'kits'].filter(d => existsSync(root + d))) watch(root + d, { recursive: true }, () => { clearTimeout(t); t = setTimeout(build, 150); });
const own = process.argv[2] || process.env.PORT, page = port => Bun.serve({ port, hostname: '127.0.0.1', idleTimeout: 0, async fetch(q) {
  let p = decodeURIComponent(new URL(q.url).pathname);
  if (p === '/__r') { let c; return new Response(new ReadableStream({ start(x) { c = x; subs.add(x); x.enqueue(': hi\n\n'); }, cancel() { subs.delete(c); } }), { headers: { 'content-type': 'text/event-stream' } }); }
  if (p.endsWith('/')) p += 'index.html'; if (p.includes('..')) return new Response('no', { status: 400 });
  const f = Bun.file(root + 'site' + p); if (!await f.exists()) return new Response('no', { status: 404 });
  if (p.endsWith('index.html')) return new Response(await f.text() + '<script>new EventSource("/__r").onmessage=()=>location.reload()</script>', { headers: { 'content-type': 'text/html', 'cache-control': 'no-store' } });
  return new Response(f, { headers: { 'cache-control': 'no-store' } });
} });
if (own && !(+own > 0 && +own < 65536)) { console.error(`"${own}" is no port`); process.exit(1); }
let s; for (let p = +own || 8000; !s; p++) try { s = page(p); } catch (e) { if (e.code !== 'EADDRINUSE' || own || p > 8060) { console.error(e.code === 'EADDRINUSE' ? `port ${p} is taken: bun tools/dev.mjs <another one>` : String(e)); process.exit(1); } }
console.log(s.url.href);
