import { picture, png } from '@threejsverse/avatarkit/picture';
import * as zlib from 'node:zlib';
import { sandbox } from './sandbox.mjs';
import { listingFor } from './listed.mjs';
// Local maker review. The street never shares the approval page's origin.
if (import.meta.main) await import('./say.mjs');
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { readSeam, make, bytes, sha } from './seam.mjs';
import { review } from './review.mjs';
import { licenceRules } from './rules.mjs';
import { wayIn, lots, wished } from './register.mjs';
import { givePlot } from '../tower/plots.js';
import { towerOf } from '../tower/format.js';
import { consoleDesign } from '../front/couch.js';
import { frontOf } from '../front/format.js';
import { addressOf } from '../tower/words.js';

const kit = path.resolve(import.meta.dir, '..');
const read = f => fs.readFileSync(f, 'utf8');
export function inspect(id, folder, root = process.cwd()) {
  if (!/^[a-z0-9][a-z0-9-]{0,38}[a-z0-9]$/.test(id || '') || !folder)
    throw Error('bun tools/preview.mjs <id> <release folder> [--request]');
  const dir = path.resolve(root, 'games', id), build = path.resolve(root, folder);
  const seam = readSeam(dir, id);
  const scan = review([{ dir: build }, { dir, pre: 'games/' + id + '/' }], { id });
  const file = path.resolve(root, 'decisions', id + '.json');
  const notes = fs.existsSync(file) ? JSON.parse(read(file)) : {};
  const { choices = {}, licences = [], issues = [] } = notes;
  const text = s => typeof s === 'string' && s.trim();
  if (!choices || typeof choices !== 'object' || Array.isArray(choices) || !Object.values(choices).every(text)
      || !Array.isArray(issues) || !issues.every(text) || !Array.isArray(licences) || licenceRules(licences).length
      || licences.some(l => !['what','licence','by'].every(k => text(l?.[k]) && l[k].length <= 200 && !/[<>]/.test(l[k])))
      || Object.keys(notes).some(k => !['choices','licences','issues'].includes(k)))
    throw Error('Check decisions/' + id + '.json against guide/preview.md');
  const request = { id, build: { files: build, handed: scan.handed }, seam: { files: dir }, licences };
  const presentation=listingFor(dir,seam.game);
  const revision = sha(JSON.stringify([request, choices, issues, scan.verdict, scan.findings,presentation]));
  const receipt = path.resolve(root, 'out', 'preview', id + '.json');
  return { presentation, request, revision, receipt, seam, scan, choices, issues };
}

function allowed(d) {
  if (d.scan.verdict === 'blocked') throw Error('Fix the blocked scan before approval.');
}
export function approvedRequest(d) {
  allowed(d);
  if (!fs.existsSync(d.receipt) || JSON.parse(read(d.receipt)).revision !== d.revision)
    throw Error('No maker approval for these files and decisions. Run preview again.');
  return d.request;
}

export async function preview(id, folder, root = process.cwd()) {
  const current = () => inspect(id, folder, root);
  const d = current(), { seam, scan, revision, choices, issues, request, receipt } = d;
  const game = seam.game, flat = game.view === '2d';
  const plot = flat ? lots(1, [])[0] : givePlot(wished(process.env.PLOT, [id]), id);
  const place = flat ? { lot: plot } : { plot, ...wayIn(plot, game) };
  const assets = new Map(), warnings = [];
  if (scan.verdict !== 'blocked') {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'preview-'));
    try {
      const made = await make(request.build.files, seam, { id, tmp, warn: t => warnings.push(t) });
      for (const [name, data] of made.files)
        assets.set('/games/' + id + '/' + name, new Blob([bytes(data)], { type: Bun.file(name).type }));
      const entry = { ...game, ...d.presentation, ...place, kind: 'game', state: 'open', here: true, practice: true,
        colour: game.colour || '#7dff9b', start: !!seam.start, build: made.build, stamp: scan.handed.slice(0,10) };
      assets.set('/games/list.json', new Blob([JSON.stringify([entry])], { type: 'application/json' }));
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  }
  const sources = {};
  for (const f of ['adapter.js','hall.js']) if (seam.files.includes(f)) sources[f] = read(path.join(seam.dir, f));
  if (current().revision !== revision) throw Error('Files changed while preparing the preview. Run it again.');
  const start = out => [plot.at[0] + out*Math.sin(plot.yaw), plot.at[1] + out*Math.cos(plot.yaw), plot.yaw + Math.PI];
  const at = start(flat ? 13 : 36);
  const design = flat ? frontOf(game) : towerOf(game);
  const sofa=game.couch && {paint:consoleDesign(game.couch.mode, game.couch.design)};
  const data = { sofa, avatarName: seam.avatar?.name, presentation:d.presentation, at, fitting: start(36), design, game, choices, issues, warnings, licences: request.licences, scan, sources,
    patch: seam.patch, seam: seam.seam, start: seam.start, address: addressOf(plot), built: place.built, revision };
  const local = { hostname: '127.0.0.1', port: 0 };
  const deny = () => new Response('Unavailable', { status: 403 });
  const serve = (file, policy) => new Response(file, { headers: {
    'Content-Security-Policy': policy, 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
  for (const f of ['index.html','app.js','hall-worker.js','display.woff2','tex/mos.webp','tex/ground.webp','tex/relief.webp'])
    assets.set('/' + f, Bun.file(path.join(kit, 'practice', f)));
  assets.set('/games/frame.js', Bun.file(path.join(kit, 'frame.js')));
  assets.set('/games/avatar.js', Bun.file(path.join(kit, 'practice/avatar.js')));
  let isolated;
  if (scan.verdict !== 'blocked') {
    if (scan.findings.some(f => f.rule === 'worker'))
      warnings.push('Hosted games cannot start workers. Test the main-thread fallback in Sandbox.');
    try { isolated = await sandbox(game, revision, assets, () => ui.url.origin, local); }
    catch (e) { warnings.push('Sandbox unavailable. ' + e.message); }
  }
  const street = Bun.serve({ ...local, fetch(r) {
    if (r.headers.get('host') !== street.url.host || r.method !== 'GET') return deny();
    const p = new URL(r.url).pathname;
    let file;
    try { file = assets.get(p === '/' ? '/index.html' : decodeURIComponent(p)); } catch { return deny(); }
    if (!file) return new Response('Missing', { status: 404 });
    return serve(file, "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self' blob:; media-src 'self' blob: data:; connect-src 'self' blob: data:; base-uri 'none'; form-action 'none'; frame-ancestors 'self' " + ui.url.origin);
  } });
  const portrait = seam.avatar && png(picture(seam.avatar,{cell:160,high:290}), zlib);
  const ui = Bun.serve({ ...local, fetch(r) {
    if (r.headers.get('host') !== ui.url.host) return deny();
    const p = new URL(r.url).pathname;
    if (p === '/approve' && r.method === 'POST' && r.headers.get('origin') === ui.url.origin
        && r.headers.get('x-preview') === revision) {
      try {
        allowed(d);
        if (current().revision !== revision) throw Error('Files changed. Ask your agent for a fresh preview.');
        fs.mkdirSync(path.dirname(receipt), { recursive: true });
        fs.writeFileSync(receipt, JSON.stringify({ id, revision, approved: new Date().toISOString() }));
        return new Response('Approval recorded locally. Nothing has been sent.');
      } catch (e) { return new Response(e.message, { status: 409 }); }
    }
    if (r.method !== 'GET') return deny();
    const policy = "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-src " + street.url.origin + (isolated ? " " + new URL(isolated.url).origin : "") + "; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
    if (p === '/favicon.ico') return new Response(null, {status:204});
    if (p === '/avatar.png' && portrait) return serve(new Blob([portrait],{type:'image/png'}),policy);
    if (p === '/review') return serve(new Blob([JSON.stringify({ ...data, street: street.url.origin, sandbox:isolated?.url })], { type:'application/json' }), policy);
    if (p === '/board.mjs'||p === '/listing.mjs') return serve(Bun.file(path.join(kit,'tools',p),{type:'text/javascript'}),policy);
    if (sofa && ["/front/couch.js","/front/console.js","/front/sofa.js","/front/bezels.js","/front/sculpt.js",
      "/example/coinfield/three.module.js","/example/coinfield/three.core.js"].includes(p))
      return serve(Bun.file(path.join(kit,p),{type:"text/javascript"}),policy);
    if (p === '/display.woff2') return serve(assets.get(p), policy);
    if (!['/','/preview.js','/sandbox.js','/preview.css'].includes(p)) return deny();
    return serve(Bun.file(path.join(kit, 'preview', p === '/' ? 'index.html' : p)), policy);
  } });
  return { url: ui.url.href, stop() { ui.stop(true); street.stop(true); isolated?.stop(); } };
}
if (import.meta.main) {
  const [id, folder, action] = process.argv.slice(2);
  if (action === '--request') console.log(JSON.stringify(approvedRequest(inspect(id, folder))));
  else {
    if (action) throw Error('Unknown option ' + action);
    console.log('Maker preview • local only • Ctrl+C to stop\n' + (await preview(id, folder)).url);
  }
}
