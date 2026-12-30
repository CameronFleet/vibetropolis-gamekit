// Local counterpart of the community direct-play document. The practice
// origin has a different policy because the street owns its hall worker.
import { fit } from '@threejsverse/avatarkit/body';
import avatar from '@threejsverse/avatarkit/examples/lighthouse.json' with { type: 'json' };
import { canvasSelector, canvasGestures } from './package-files.mjs';

const text = name => Bun.file(new URL('../' + name, import.meta.url)).text();
const script = source => new Blob([source], { type: 'text/javascript' });

export async function sandbox(game, revision, assets, host, local) {
  const {id, view, canvas = 'canvas'} = game;
  const folder = 'games/' + id + '/';
  const prefix = '/__community/' + revision + '/' + id + '/';
  const files = new Map();
  for (const [key, blob] of assets) if (key.startsWith('/' + folder)) {
    const name = key.slice(folder.length + 1);
    if (name !== 'index.html') files.set(name, blob);
  }
  const page = await assets.get('/' + folder + 'index.html').text();
  if (!canvasSelector(canvas) || !/<head[\s>]/i.test(page) || !/<\/body>/i.test(page))
    throw Error('For hosted play use a simple canvas selector and include head and body elements.');
  const html = page.replace(/<head([^>]*)>/i, tag =>
    tag + canvasGestures(game.controls) + '<script src="frame.js" data-canvas="' + canvas + '"></script><script src="bridge.js"></script>')
    .replace(/<\/body>/i, '<script type="module" src="' + folder + 'adapter.js"></script></body>');
  files.set('index.html', new Blob([html], {type:'text/html'}));
  const source = await text('frame.js');
  const hook = 'window.frameElement?.verseReady?.();';
  if (source.split(hook).length !== 2) throw Error('Check the frame hook before running Sandbox.');
  const frame = script(source.replace(hook, ''));
  const bridge = await text('preview/bridge.js');
  const body = view === '3d' ? {skin:{id:avatar.id, style:avatar.style, gait:avatar.gait, data:fit(avatar,{})}} : null;
  const context = JSON.stringify({body, mouth:game.mouths?.find(m => m.id === 'street') || null},
    (_,v) => ArrayBuffer.isView(v) ? {typed:v.constructor.name, values:Array.from(v)} : v);
  let runtime;
  const server = Bun.serve({...local, fetch(r) {
    const missing = () => new Response('Missing', {status:404});
    if (r.headers.get('host') !== server.url.host || r.method !== 'GET') return missing();
    const path = new URL(r.url).pathname;
    if (!path.startsWith(prefix)) return missing();
    let name;
    try { name = decodeURIComponent(path.slice(prefix.length)); } catch { return missing(); }
    let file;
    if (name === 'frame.js') file = frame;
    else if (name === 'bridge.js') file = runtime ??= script(
      'window.__setup=[' + JSON.stringify(host()) + ',' + JSON.stringify(context) + '];\n' + bridge);
    else if (name === 'games/avatar.js') file = assets.get('/games/avatar.js');
    else {
      if (name === folder + 'index.html') return missing();
      file = files.get(name.startsWith(folder) ? name.slice(folder.length) : name);
    }
    if (!file) return missing();
    const src = server.url.origin + prefix;
    const lock = name === 'index.html' && view === '3d' ? ' allow-pointer-lock' : '';
    const policy = /\.svg$/i.test(name)
      ? "sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src data:; frame-ancestors 'none'; base-uri 'none'"
      : "sandbox allow-scripts" + lock + "; default-src 'none'; frame-ancestors " + host() +
        "; base-uri 'none'; form-action 'none'; worker-src 'none'; script-src " + src +
        " 'unsafe-inline'; style-src " + src + " 'unsafe-inline'; img-src " + src +
        " blob: data:; font-src " + src + "; media-src " + src + " blob: data:; connect-src " + src;
    return new Response(file, {headers:{
      'Content-Security-Policy':policy, 'Cache-Control':'private, no-store', 'Access-Control-Allow-Origin':'null',
      'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'no-referrer',
      'Permissions-Policy':'camera=(), microphone=(), geolocation=(), clipboard-read=(), clipboard-write=(), payment=(), usb=(), display-capture=()',
    }});
  }});
  return {url:server.url.origin + prefix + 'index.html', stop:() => server.stop(true)};
}
