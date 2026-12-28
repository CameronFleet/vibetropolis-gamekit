// The site as a phone gets it: files kept for an hour like on the live page, and a line of a given speed for all of them together.
// import { serve } from './slow.mjs'; const s = serve({ kbs: 1200 }); s.url, s.log (what was asked for, in order), s.stop()
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' blob: data:; media-src 'self' blob: data:; worker-src 'self' blob:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
export function serve({ kbs = 0, delay = 40, cache = 'public, max-age=3600' } = {}) {
  const log = []; let free = 0; const turn = async n => { if (!kbs) return; const now = performance.now(); free = Math.max(free, now) + n / kbs / 1.024; await new Promise(q => setTimeout(q, free - now)); };
  const s = Bun.serve({ port: 0, hostname: '127.0.0.1', idleTimeout: 0, async fetch(r) {
    let p = decodeURIComponent(new URL(r.url).pathname); if (p.endsWith('/')) p += 'index.html'; const f = Bun.file(process.cwd() + '/site' + p), has = !p.includes('..') && await f.exists(); log.push({ t: performance.now(), p, n: has ? f.size : -1, page: r.headers.get('referer') }); if (kbs) await new Promise(q => setTimeout(q, delay)); if (!has) return new Response('no', { status: 404 });
    const headers = { 'content-security-policy': CSP, 'cache-control': cache, 'content-type': f.type }; if (!kbs) return new Response(f, { headers });
    // text travels zipped on the live page, and is counted that way
    let b = new Uint8Array(await f.arrayBuffer()); if (/text|javascript|json|svg/.test(f.type)) { b = Bun.gzipSync(b); headers['content-encoding'] = 'gzip'; } headers['content-length'] = String(b.length); let at = 0;
    return new Response(new ReadableStream({ async pull(c) { if (at >= b.length) return c.close(); const q = b.slice(at, at += 16384); await turn(q.length); c.enqueue(q); } }), { headers }); } });
  return { url: `http://127.0.0.1:${s.port}/`, log, stop: () => s.stop(true) };
}
