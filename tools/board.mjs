import { label, boardFor } from './listing.mjs';
const trims = {
  bronze: '#ffc47b',
  gold: '#ffdc68',
  silver: '#d2f6ff',
  cyan: '#51f5fc',
  coral: '#ff927e',
  mint: '#71ffcb',
};
const base = {
  marble: '#542736',
  stone: '#344355',
  metal: '#132137',
  glass: '#213955',
  wood: '#462d25',
  enamel: '#65271d',
};
export const color = (e) => trims[e.board?.trim] || '#ffda59';

// A fixed layout in host-owned canvas. Authors can choose the finish and motif.
function emblem(g, shape) {
  g.save();
  g.lineWidth = 4;
  for (const s of [-1, 1]) {
    g.save();
    g.scale(s, 1);
    if (shape === 'laurel') {
      g.beginPath();
      g.moveTo(0, 33);
      g.quadraticCurveTo(41, 23, 24, -23);
      g.stroke();
      for (let i = 0; i < 6; i++) {
        g.save();
        g.rotate((i - 2) * 0.36);
        g.beginPath();
        g.ellipse(30, 0, 4, 10, 0.7, 0, 7);
        g.fill();
        g.restore();
      }
    } else if (shape === 'grid' || shape === 'flag') {
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 6; j++)
          if (shape === 'grid' ? j > i : (i + j + (s > 0)) % 2) g.fillRect(1 + i * 11, j * 11 - 31, 9, 9);
    } else if (shape === 'wings') {
      for (const y of [-1, 1]) {
        g.beginPath();
        g.ellipse(18, 15 * y, 11, 24, -y * 0.75, 0, 7);
        g.stroke();
      }
    } else {
      const p =
        shape === 'flame' ? 'M0 35 Q40 30 23 -16 Q13 9 0 -37 L0 35' : 'M0 -40 L9 -9 L36 0 L9 9 L0 40 Z';
      g.fill(new Path2D(p));
    }
    g.restore();
  }
  g.restore();
}
export function boardFace(e, controls, touch) {
  if (!e?.board && e?.view !== '3d' && e?.view !== '2d') return controls;
  if (!e.board) e = { ...e, board: boardFor(e) };
  const c = document.createElement('canvas'),
    g = c.getContext('2d');
  const w = (c.width = controls?.width || 768),
    h = Math.round(w * 0.27);
  const interactive = !!controls || touch !== undefined;
  c.height = h + (interactive ? (controls?.height || 0) + Math.round(w * 0.09) : 0);
  g.scale(w / 768, w / 768);
  const { style, material, lighting, ornament } = e.board,
    accent = color(e);
  const grad = g.createLinearGradient(0, 0, 768, 207);
  grad.addColorStop(0, base[material]);
  grad.addColorStop(1, '#0c101f');
  g.fillStyle = grad;
  g.fillRect(0, 0, 768, 208);
  g.strokeStyle = g.fillStyle = accent;
  g.globalAlpha = 0.17;
  for (let x = 0; x < 900; x += 32) {
    if (style === 'track' || style === 'crystal') {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x - 120, 210);
      g.stroke();
    }
    if (style === 'circuit') for (let y = 0; y < 210; y += 24) g.fillRect(x, y, 3, 3);
    if (style === 'tablet') g.fillRect(x, 8, 19, 6);
  }
  g.globalAlpha = 1;
  g.lineWidth = 4;
  g.strokeRect(4, 4, 760, 199);
  g.save();
  g.translate(82, 98);
  g.shadowColor = lighting === 'cool' ? '#50ddff' : '#ff8655';
  g.shadowBlur = lighting === 'natural' ? 0 : style === 'neon' ? 22 : 10;
  emblem(g, ornament);
  g.restore();
  g.font = 'bold 24px T, sans-serif';
  g.fillText(
    (e.discovery
      ? [e.discovery.genre, e.multiplayer.mode, e.discovery.session]
      : [e.view === '3d' ? 'Tower' : 'Arcade', e.skill]
    )
      .filter(Boolean)
      .map(label)
      .join('   /   ')
      .toUpperCase(),
    154,
    49,
    580,
  );
  g.fillStyle = '#fff';
  g.font = 'bold 53px ' + (style === 'tablet' ? 'Georgia, serif' : 'T, sans-serif');
  g.fillText(e.name, 152, 116, 586);
  g.font = '29px T, sans-serif';
  g.fillText(
    'By ' + e.maker + (e.capabilities ? '    ·    ' + e.capabilities.devices.map(label).join(' + ') : ''),
    154,
    166,
    578,
  );
  if (interactive) {
    const H = ((controls?.height || 0) * 768) / w,
      y = 276;
    const tint =
      { tablet: '#542132', crystal: '#123563', circuit: '#061b32', track: '#2a1a28' }[style] ||
      base[material];
    const bg = g.createLinearGradient(0, y, 768, y + H);
    bg.addColorStop(0, tint);
    bg.addColorStop(1, base[material]);
    g.fillStyle = bg;
    g.fillRect(0, 206, 768, H + 80);
    g.fillStyle = accent;
    g.fillRect(0, 207, 768, 69);
    g.fillStyle = '#14132a';
    g.textAlign = 'center';
    g.font = 'bold 38px T, sans-serif';
    g.fillText((touch ? 'Tap' : 'Click') + ' for game info   →', 384, 254);
    if (!controls) return c;
    g.strokeStyle = g.fillStyle = accent;
    g.globalAlpha = 0.16;
    if (style === 'crystal' || style === 'track') {
      for (let x = 0; x < 768 + H; x += style === 'track' ? 78 : 150) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - H, y + H);
        g.stroke();
        if (style === 'crystal') {
          g.beginPath();
          g.moveTo(x - H, y);
          g.lineTo(x, y + H);
          g.stroke();
        }
      }
    }
    if (style === 'circuit') {
      for (let x = 0; x < 768; x += 28) for (let j = y; j < y + H; j += 28) g.fillRect(x, j, 5, 5);
    }
    g.globalAlpha = 1;
    g.lineWidth = 6;
    g.strokeRect(10, y, 748, H - 10);
    if (style === 'tablet') {
      g.lineWidth = 2;
      g.strokeRect(20, y + 10, 728, H - 30);
      for (const x of [28, 740])
        for (const cy of [y + 18, y + H - 28]) {
          g.save();
          g.translate(x, cy);
          g.rotate(Math.PI / 4);
          g.fillRect(-9, -9, 18, 18);
          g.restore();
        }
    }
    g.drawImage(controls, 24, y + 10, 720, H - 30);
  }
  return c;
}
