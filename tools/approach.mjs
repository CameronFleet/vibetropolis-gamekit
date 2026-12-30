// Record the walk without stopping it. Keep numbered round-trip screenshots stable.
import { unlinkSync } from 'node:fs';
import { past } from './place.mjs';

// Start at the tower door. The distance to the game can still be unknown.
function atHubView({ me, hall } = window.__tv) {
  return hall.in && me.x - me.w.ox - hall.room.E >= 12;
}

export async function hubView(page, prefix) {
  const path = prefix + '-hub.png';
  try { unlinkSync(path); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  await page.waitForFunction(atHubView, undefined, { timeout: 30000 });
  await page.screenshot({ path });
}

export async function approach(page, prefix, distances = [70, 50, 20]) {
  for (const metres of distances) {
    const path = prefix + '-before' + metres + '.png';
    // Skip stale evidence if a later run starts too close to the entrance.
    try { unlinkSync(path); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    await page.waitForFunction(past, -metres, { timeout: 60000 });
    const remaining = Math.round(-await page.evaluate(past));
    if (remaining < metres - 4) {
      console.log('  Already past ' + metres + ' m when ready, skipping that picture');
      continue;
    }
    await page.screenshot({ path });
    console.log('  ' + path + ' · ' + remaining + ' m left');
  }
}
