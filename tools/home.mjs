// Just home from a game: is the street really there? The camera still stands inside, so the game's picture lies on top and is clear where the street shows. If something of the game's page covers that (a background, a colour scheme), all is dark, and no error says so.
//   const why = await streetSeen(page)     '' if all is well. Call it right after __tv.game.mode has become 'walk', on foot or by the button, or before the line with the back to the game.
// It takes the picture twice, as it is and with the game's frame out of sight, as the street was before there was a game, and compares the part above the player, where there is only street.
export async function streetSeen(page) {
  const hide = on => page.evaluate(on => new Promise(y => { document.querySelector('#world-game').style.visibility = on ? 'hidden' : ''; requestAnimationFrame(() => requestAnimationFrame(y)); }), on), shot = async () => (await page.screenshot()).toString('base64');
  const is = await shot(); let before; await hide(true); try { before = await shot(); } finally { await hide(false); }
  const share = await page.evaluate(async two => { const W = 24, H = 12, [a, b] = await Promise.all(two.map(async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(i, i.width * .2, i.height * .12, i.width * .6, i.height * .28, 0, 0, W, H); return x.getImageData(0, 0, W, H).data; }));
    let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 120) n++; return n / (W * H); }, [is, before]);
  return differs(share);
}
// share: how much of that part looks different, 0 to 1. A sign or a branch of the game may stand in it; half of it may not
export const differs = share => share > .5 ? `the street can't be seen: ${Math.round(share * 100)} % of the picture above the player isn't the street's. Something on the game's page covers it (guide/camera.md, "What covers the street")` : '';
