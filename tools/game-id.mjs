// The ID is part of the save slot, manifest, public URL and release history.
// Generate it once, before the first upload. Keep it through title changes.
export function gameId(name, uuid = crypto.randomUUID()) {
  const slug = name.normalize('NFKD').replace(/\p{Mark}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').slice(0, 11).replace(/^-|-$/g, '') || 'game';
  return slug + '-' + uuid.replaceAll('-', '').slice(0, 12);
}
if (typeof Bun !== 'undefined' && import.meta.main) {
  const title = process.argv.slice(2).join(' ').trim();
  if (!title) throw Error('Usage: bun tools/game-id.mjs "Game name"');
  console.log(gameId(title));
}
