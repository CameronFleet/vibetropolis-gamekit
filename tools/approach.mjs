// Record the walk without stopping it. Keep numbered round-trip screenshots stable.
import { past } from './place.mjs';

export async function approach(page, prefix, distances = [70, 50, 20]) {
  for (const metres of distances) {
    await page.waitForFunction(past, -metres, { timeout: 60000 });
    const remaining = Math.round(-await page.evaluate(past));
    if (remaining < metres - 4) {
      console.log('  Already past ' + metres + ' m when ready, skipping that picture');
      continue;
    }
    const path = prefix + '-before' + metres + '.png';
    await page.screenshot({ path });
    console.log('  ' + path + ' · ' + remaining + ' m left');
  }
}
