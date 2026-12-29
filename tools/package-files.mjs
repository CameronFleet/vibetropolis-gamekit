// Shared by GameKit and the browser. The service validates the manifest again.
export function checkPackageFiles(files) {
  if (files.filter(f => !f.folder).length > 10000) throw Error('Keep the package within 10,000 files.');
  const names = new Map(), required = new Set(['build/index.html', 'seam/game.json', 'seam/adapter.js']);
  let total = 0, seam = 0, entrance = 0, manifest = 0;
  for (const file of files) {
    const { size, folder } = file;
    const name = folder ? file.name.slice(0, -1) : file.name;
    const root = folder && (name === 'build' || name === 'seam');
    if ((!root && !/^(build|seam)\//.test(name)) || name.length >= 300 || /[\\:\0-\x1f]/.test(name) ||
        name.split('/').some(s => !s || s.startsWith('.') || s.length > 200))
      throw Error('Invalid package path. Use build/ and seam/ with no hidden files or relative steps.');
    const key = name.normalize('NFC').toLowerCase();
    if (names.has(key)) throw Error('Duplicate package path ' + name);
    names.set(key, !!folder);
    if (folder) continue;
    required.delete(name);
    total += size;
    if (total > 400e6) throw Error('Keep the build and seam within 400 MB combined.');
    if (key.startsWith('seam/')) seam += size;
    if (/^seam\/(game\.json|adapter\.js|hall\.js)$/.test(key)) entrance += size;
    if (key === 'seam/avatar.json' && size > 200000) throw Error('Game avatar exceeds 200 KB.');
    // One quoted SHA-256 digest and a comma per MiB part.
    const parts = Math.ceil(size / 1048576);
    manifest += new TextEncoder().encode(JSON.stringify({ name, size, parts: [] })).length + Math.max(1, parts * 67);
  }
  if (manifest + 12 > 2 * 1048576) throw Error('Upload manifest exceeds 2 MiB. Shorten paths or combine files.');
  if (seam > 4 * 1048576) throw Error('Keep the seam within 4 MiB. Move game assets into the build.');
  if (entrance > 256 * 1024) throw Error('Keep game.json, adapter.js and hall.js within 256 KiB combined.');
  for (const key of names.keys()) {
    for (let i = key.indexOf('/'); i !== -1; i = key.indexOf('/', i + 1))
      if (names.get(key.slice(0, i)) === false) throw Error('A file cannot also be a folder.');
  }
  if (required.size) throw Error('Missing ' + [...required].join(', '));
}
