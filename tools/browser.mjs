// A hidden test browser for our own pages. It only opens addresses on this computer; everything else is refused, whatever a page or a game asks for.
//   import { openLocal } from './browser.mjs'; const { page, context, blocked, close } = await openLocal({ browser: 'webkit', size: 'iphone' });   always call close()
// browser: webkit | chromium. size: iphone | laptop. videoDir: a folder for a film of the visit. blocked: the outside addresses that were asked for.
// chip: false when Chrome has to draw without a graphics chip. It draws with the chip where there is one, and says so in a sentence where there is none; left to itself, a hidden Chrome never uses it.
// Needs Playwright by Microsoft (Apache License 2.0, https://github.com/microsoft/playwright). It is looked for, never fetched, and none of it lies in this folder:
//   1. node_modules/playwright here or in a folder above   2. the folder named in VERSE_PLAYWRIGHT: a project that has Playwright installed (browsers in its folder "browsers", if there is one)
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { FLAGS, NOCHIP, slowChip } from './chip.mjs';
const HERE = fileURLToPath(new URL('..', import.meta.url)), OURS = ['127.0.0.1', 'localhost'];
const say = t => { console.error(t); process.exit(2); };
function folder() {
  for (let d = path.resolve(HERE); ; d = path.dirname(d)) { const p = path.join(d, 'node_modules/playwright'); if (fs.existsSync(p + '/index.mjs')) return p; if (d === path.dirname(d)) break; }
  const given = process.env.VERSE_PLAYWRIGHT; if (given) for (const p of [path.join(given, 'node_modules/playwright'), given]) if (fs.existsSync(p + '/index.mjs')) { const b = path.join(given, 'browsers'); if (!process.env.PLAYWRIGHT_BROWSERS_PATH && fs.existsSync(b)) process.env.PLAYWRIGHT_BROWSERS_PATH = path.resolve(b); return path.resolve(p); }
  say(`This test needs a hidden browser, and Playwright isn't installed.\n${given ? `VERSE_PLAYWRIGHT is "${given}", but there is no Playwright in that folder.\n` : ''}Install it in ${HERE}:\n  bun add -d playwright\n  bunx playwright install webkit chromium\nOr, if another project on this computer has it: VERSE_PLAYWRIGHT=/path/to/that/project`);
}
// Playwright itself, without our rules. Only for the few tools that must open something else, for example a published page.
export const playwright = await import(pathToFileURL(folder() + '/index.mjs').href);
export const SIZES = { iphone: playwright.devices['iPhone 15'], laptop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } };
async function drawer(B) { const p = await B.newPage(); try { return await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'), e = g?.getExtension('WEBGL_debug_renderer_info'); return g ? String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : ''; }); } finally { await p.close(); } }
let told = false; const ours = a => { if (a === 'about:blank') return; let u; try { u = new URL(a); } catch { throw Error(`not a full address: "${a}"`); } if (!/^https?:$/.test(u.protocol) || !OURS.includes(u.hostname)) throw Error(`refused: ${a} is not on this computer`); };
export async function openLocal({ browser = 'webkit', size = 'iphone', videoDir } = {}) {
  if (!['webkit', 'chromium'].includes(browser)) throw Error(`browser "${browser}"? webkit or chromium`); if (!SIZES[size]) throw Error(`size "${size}"? ${Object.keys(SIZES).join(' or ')}`);
  // The browser sends all that isn't for this computer to this door, and the door stays shut. That also stops redirects, sockets, pop-ups and workers.
  const blocked = new Set(), door = http.createServer((q, r) => { blocked.add(q.url); r.writeHead(403).end('not on this computer'); }).on('connect', (q, s) => { blocked.add(q.url); s.on('error', () => { }); s.end('HTTP/1.1 403 Forbidden\r\n\r\n'); });
  await new Promise((y, n) => door.once('error', n).listen(0, '127.0.0.1', y)); const shut = () => { door.closeAllConnections?.(); door.close(); }; let B;
  const launch = args => playwright[browser].launch({ headless: true, args, proxy: { server: `http://127.0.0.1:${door.address().port}`, bypass: OURS.join() } }); let chip = true;
  try {
    if (browser !== 'chromium') B = await launch([]);
    else { try { B = await launch(FLAGS); chip = !slowChip(await drawer(B)); } catch { chip = false; /* started plainly below; if that fails too, it says why */ } if (!chip) { await B?.close().catch(() => { }); B = await launch([]); if (!told) console.warn(NOCHIP); told = true; } }
  }
  catch (e) { shut(); if (/executable doesn't exist|playwright install/i.test(e.message)) say(`Playwright is there, but its ${browser} browser isn't. Install it:\n  bunx playwright install ${browser}`); throw e; }
  const close = async () => { try { await B.close(); } finally { shut(); } };
  try {
    const { defaultBrowserType, ...device } = SIZES[size], context = await B.newContext({ ...device, ...(videoDir && { recordVideo: { dir: videoDir, size: device.viewport } }) }), done = new WeakSet();
    const watch = p => { if (done.has(p)) return; done.add(p); const goto = p.goto.bind(p); p.goto = async (a, o) => { ours(a); const r = await goto(a, o); ours(p.url()); return r; }; };
    context.on('page', watch); const page = await context.newPage(); watch(page);
    return { page, context, blocked, chip, close: async () => { try { await context.close(); /* finishes the film */ } finally { await close(); } } };
  } catch (e) { await close(); throw e; }
}
