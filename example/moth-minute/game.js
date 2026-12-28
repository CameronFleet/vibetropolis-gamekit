// Moth Minute. Sparks make you glow, and a glow draws more sparks; but a bright moth is a large one, and it rains.
// Arrow keys, W A S D or a finger anywhere.
const cv = document.querySelector('#view'), g = cv.getContext('2d'), keys = new Set(), H = 100, TAU = Math.PI * 2;
let W = 100, k = 1, last = 0, finger = null;
const size = () => { const d = Math.min(2, devicePixelRatio); cv.width = innerWidth * d || 1; cv.height = innerHeight * d || 1; k = cv.height / H; W = cv.width / k; };
addEventListener('resize', size); size();
const rnd = (a, b) => a + Math.random() * (b - a), S = { mode: 'idle', best: 0, t: 60, score: 0, glow: 0, hurt: 0, sparks: [], rain: [], bits: [], m: { x: 50, y: 50, vx: 0, vy: 0 }, clock: 0, out: null };
const spark = () => ({ x: rnd(6, W - 6), y: rnd(-60, -4), v: rnd(7, 12), p: rnd(0, TAU) }), drop = () => ({ x: rnd(0, W + 20), y: rnd(-110, -5), v: rnd(46, 62) });
export function start() { Object.assign(S, { mode: 'play', t: 60, score: 0, glow: 0, hurt: 0, bits: [] }); S.sparks = Array.from({ length: 9 }, spark); S.rain = Array.from({ length: 5 }, drop); Object.assign(S.m, { x: W / 2, y: 62, vx: 0, vy: 0 }); finger = null; }
export function rest() { S.mode = 'idle'; keys.clear(); finger = null; }
const burst = (x, y, c, n) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(6, 26); S.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: rnd(.3, .7), c }); } };
let ac; const note = (f, t = .12, type = 'sine', v = .07) => { try { ac ||= new AudioContext(); const o = ac.createOscillator(), a = ac.createGain(), n = ac.currentTime; o.type = type; o.frequency.value = f; a.gain.setValueAtTime(v, n); a.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(a).connect(ac.destination); o.start(n); o.stop(n + t); } catch { } };
const WAY = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
addEventListener('keydown', e => { if (WAY[e.code]) e.preventDefault(); keys.add(e.code); if (S.mode === 'over' && S.clock > 1 && !e.repeat && (e.code === 'Space' || e.code === 'Enter')) start(); }); addEventListener('keyup', e => keys.delete(e.code));
addEventListener('pointerdown', e => { if (S.mode === 'over' && S.clock > 1) return start(); finger = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; });
addEventListener('pointermove', e => { if (finger?.id !== e.pointerId) return; const f = finger, d = Math.hypot(f.dx = e.clientX - f.x, f.dy = e.clientY - f.y); if (d > 40) { f.x = e.clientX - f.dx * 40 / d; f.y = e.clientY - f.dy * 40 / d; f.dx *= 40 / d; f.dy *= 40 / d; } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (finger?.id === e.pointerId) finger = null; });
function step(dt) {
  S.clock += dt; const m = S.m, play = S.mode === 'play'; let x = 0, y = 0;
  if (play) { for (const c of keys) if (WAY[c]) { x += WAY[c][0]; y += WAY[c][1]; } if (finger) { x += finger.dx / 34; y += finger.dy / 34; } const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } }
  else { x = (W * .62 + Math.cos(S.clock * 1.3) * 17 - m.x) / 14; y = (38 + Math.sin(S.clock * 2.1) * 13 - m.y) / 14; } // nobody plays
  const far = 1 - Math.exp(-5 * dt), v = S.hurt > 0 ? 20 : 48; m.vx += (x * v - m.vx) * far; m.vy += (y * v - m.vy) * far; m.x += m.vx * dt; m.y = Math.max(5, Math.min(88, m.y + m.vy * dt)); m.x = Math.min(W - 4, m.x);
  // out over the left edge: the way home, where there is one
  if (m.x < 3) { if (play && S.out && x < 0) { m.x = 3; S.out(); return; } m.x = 3; }
  S.hurt = Math.max(0, S.hurt - dt); if (play) { S.t -= dt; if (S.t <= 0) { S.t = 0; S.mode = 'over'; S.clock = 0; S.best = Math.max(S.best, S.score); S.save?.(); note(330, .5); note(495, .7); } }
  while (S.sparks.length < 9) S.sparks.push(spark()); while (S.rain.length < (play ? 5 + Math.floor((60 - S.t) / 6) : 6)) S.rain.push(drop());
  const pull = 10 + S.glow * 16, r = 3 + S.glow * 2.4;
  for (const s of S.sparks) { s.y += s.v * dt; s.x += Math.sin(S.clock * 2 + s.p) * 5 * dt; const dx = m.x - s.x, dy = m.y - s.y, d = Math.hypot(dx, dy); if (play && d < pull) { s.x += dx / d * 34 * dt; s.y += dy / d * 34 * dt; } if (play && d < r + 1.5) { S.score += 1 + Math.floor(S.glow * 4); S.glow = Math.min(1, S.glow + .09); burst(s.x, s.y, '#ffd97a', 6); note(520 + S.glow * 500); Object.assign(s, spark()); } else if (s.y > 90) Object.assign(s, spark()); }
  for (const q of S.rain) { q.y += q.v * dt; q.x -= q.v * .22 * dt; if (play && !S.hurt && Math.hypot(m.x - q.x, m.y - q.y) < r * .8 + .8) { S.hurt = 1; S.glow = Math.max(0, S.glow - .5); m.vy = 40; burst(q.x, q.y, '#8fd0ff', 12); note(130, .25, 'triangle', .12); Object.assign(q, drop()); } else if (q.y > 91) { if (S.bits.length < 60) burst(q.x, 91, '#5f8fc0', 2); Object.assign(q, drop()); } }
  for (const b of S.bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 40 * dt; } S.bits = S.bits.filter(b => b.t > 0);
}
const glow = (x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'transparent'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1; }, text = (t, x, y, s, c = '#fff3d0', a = 'center') => { g.font = `700 ${s}px system-ui,sans-serif`; g.textAlign = a; g.fillStyle = c; g.fillText(t, x, y); };
function draw() {
  g.setTransform(k, 0, 0, k, 0, 0); const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#141a4a'); sky.addColorStop(1, '#5b3560'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) { const w = 13, x = i * w * .92 - 4, h = 22 + (i * 37 % 29); if (x > W) break; g.fillStyle = '#10143a'; g.fillRect(x, 92 - h, w, h); g.fillStyle = '#e8b45c'; for (let j = 0; j < 8; j++) if ((i * 7 + j * 5) % 3 < 1) g.fillRect(x + 2.5 + j % 2 * 5, 95 - h + (j >> 1) * 5, 2, 2.6); }
  g.fillStyle = '#0a0d26'; g.fillRect(0, 91, W, 9); const lx = W * .62; g.fillRect(lx + 13, 22, 1.6, 70); g.fillRect(lx - 1, 21, 15.6, 1.6); glow(lx, 26, 44, '#ffcf70', .5); g.fillStyle = '#fff1c4'; g.beginPath(); g.arc(lx, 25, 3.2, 0, TAU); g.fill();
  glow(0, 60, 26, '#ff5fa8', .35 + .12 * Math.sin(S.clock * 3));
  g.strokeStyle = '#a6dcff'; g.lineWidth = .7; g.beginPath(); for (const q of S.rain) { g.moveTo(q.x, q.y); g.lineTo(q.x + 1.1, q.y - 5); } g.stroke();
  for (const s of S.sparks) { glow(s.x, s.y, 5, '#ffc94f', .8); g.fillStyle = '#fff6d8'; g.fillRect(s.x - .6, s.y - .6, 1.2, 1.2); } for (const b of S.bits) { g.fillStyle = b.c; g.globalAlpha = Math.min(1, b.t * 3); g.fillRect(b.x - .5, b.y - .5, 1, 1); } g.globalAlpha = 1;
  const m = S.m, r = 3 + S.glow * 2.4, f = Math.sin(S.clock * 34) * .5 + .7; glow(m.x, m.y, 9 + S.glow * 20, '#ffe08a', .35 + S.glow * .4); if (S.clock * 12 % 2 < 1 || !S.hurt) { g.save(); g.translate(m.x, m.y); g.rotate(m.vx * .008); for (const s of [-1, 1]) { g.fillStyle = '#f0d9b0'; g.beginPath(); g.ellipse(s * r * .75 * f, -r * .25, r * .85 * f, r * .75, s * .5, 0, TAU); g.fill(); } g.fillStyle = '#4b2f33'; g.beginPath(); g.ellipse(0, 0, r * .24, r * .8, 0, 0, TAU); g.fill(); g.restore(); }
  if (S.mode === 'play') { text(S.score, W - 5, 11, 9, '#fff', 'right'); text(Math.ceil(S.t), 5, 11, 9, S.t < 10 ? '#f87' : '#fff', 'left'); if (S.t > 56) text('Catch sparks, dodge rain', W / 2, 80, 6); }
  if (S.mode === 'over') { g.fillStyle = '#0b1030b0'; g.fillRect(0, 30, W, 40); text(S.score, W / 2, 49, 17, '#ffd97a'); text(`Best ${S.best}. Tap or Enter: again`, W / 2, 61, 5.4); }
}
function frame(t) { requestAnimationFrame(frame); step(Math.max(0, Math.min(.05, (t - last) / 1000))); last = t; draw(); }
requestAnimationFrame(frame); window.moth = { S, start, rest };
