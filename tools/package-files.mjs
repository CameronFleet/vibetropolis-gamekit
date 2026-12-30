// Shared by GameKit and the browser. The service validates the manifest again.
export function checkPackageFiles(files, { buildOnly = false } = {}) {
  const issues = [];
  const issue = (reason, file) => issues.push({ reason, file, severity: 'critical', blocking: true, owner: 'creator' });
  const patched = buildOnly || files.some(f => f.name === 'seam/patch.json');
  if (files.filter(f => !f.folder).length > 10000)
    throw Object.assign(Error('Keep the package within 10,000 files.'), { issues: [
      { reason:'Keep the package within 10,000 files.', severity:'critical', blocking:true, owner:'creator' },
    ] });
  const names = new Map(), required = new Set(['build/index.html', 'seam/game.json', 'seam/adapter.js']);
  if (buildOnly) { required.clear(); required.add('build/index.html'); }
  let total = 0, seam = 0, entrance = 0, manifest = 0;
  for (const file of files) {
    const { size, folder } = file;
    const name = folder ? file.name.slice(0, -1) : file.name;
    const root = folder && (name === 'build' || name === 'seam');
    if ((!root && !/^(build|seam)\//.test(name)) || name.length >= 300 || /[\\:\0-\x1f]/.test(name) ||
        name.split('/').some(s => !s || s.startsWith('.') || s.length > 200))
      issue('Invalid package path. Use build/ and seam/ with no hidden files or relative steps.', name);
    const key = name.normalize('NFC').toLowerCase();
    if (names.has(key)) issue('Duplicate package path ' + name);
    names.set(key, !!folder);
    if (folder) continue;
    required.delete(name);
    total += size;
    if (name.startsWith('build/')) {
      for (const error of assetIssues(name.slice(6), size)) {
        // An integration can shrink a page or image. The raw file cap still applies.
        if (patched && size <= 16 * 1024 * 1024 && error.limit) continue;
        issues.push({ ...error, file: name });
      }
    }
    if (key.startsWith('seam/')) seam += size;
    if (/^seam\/(game\.json|adapter\.js|hall\.js)$/.test(key)) entrance += size;
    if (['build/adapter.js','build/hall.js','build/start.json'].includes(name))
      issue('This filename belongs to the integration. Rename it and update the references in your game.', name);
    if (key === 'seam/avatar.json' && size > 200000) issue('Game avatar exceeds 200 KB.');
    // One quoted SHA-256 digest and a comma per MiB part.
    const parts = Math.ceil(size / 1048576);
    manifest += new TextEncoder().encode(JSON.stringify({ name, size, parts: [] })).length + Math.max(1, parts * 67);
  }
  if (total > 400e6) issue('Keep the build and seam within 400 MB combined.');
  if (manifest + 12 > 2 * 1048576) issue('Upload manifest exceeds 2 MiB. Shorten paths or combine files.');
  if (seam > 4 * 1048576) issue('Keep the seam within 4 MiB. Move game assets into the build.');
  if (entrance > 256 * 1024) issue('Keep game.json, adapter.js and hall.js within 256 KiB combined.');
  for (const key of names.keys()) {
    for (let i = key.indexOf('/'); i !== -1; i = key.indexOf('/', i + 1))
      if (names.get(key.slice(0, i)) === false) issue('A file cannot also be a folder.', key);
  }
  if (required.size) issue('Missing ' + [...required].join(', '));
  if (issues.length) throw Object.assign(Error(issues.map(i => [i.file, i.reason, i.action].filter(Boolean).join(' · ')).join('\n')), { issues });
}

// Validate the final served name and size again after applying integration patches.
export function assetIssues(file, size) {
  const issues = [];
  const add = (rule, reason, action, limit) => issues.push({
    rule, file, reason, action, actual: size, limit, severity: 'critical', owner: 'creator', blocking: true,
  });
  if (['frame.js', 'bridge.js', 'games/avatar.js'].includes(file))
    add('reserved', 'This path belongs to the game runtime.', 'Rename the file and update references to it.');
  if (!/^[-a-zA-Z0-9_./ ]+\.(?:html|js|mjs|css|json|txt|md|jpg|jpeg|png|webp|svg|woff2?|mp3|wav)$/i.test(file) &&
      !/^(?:[-a-zA-Z0-9_. ]+\/)*stream-baked\/(?:near-\d+|far)\.bin$/.test(file) &&
      !/(^|\/)(licen[cs]e|notice)$/i.test(file))
    add('format', 'Unsupported asset format or path.', 'Use a supported web format and plain filenames with letters, digits, spaces, dots, underscores or dashes.');
  if (file === 'index.html' && size > 8 * 1024 * 1024)
    add('entry-size', 'Move inline game assets out of index.html into separate files.', 'Keep the integrated page within 8 MiB. Load local scripts and images by relative path.', 8 * 1024 * 1024);
  else if (/\.(?:jpe?g|png|webp|svg)$/i.test(file) && size > 12e6)
    add('image-size', 'Image exceeds 12 MB.', 'Resize or compress this image to 12 MB or less.', 12e6);
  else if (size > 16 * 1024 * 1024)
    add('file-size', 'Split files larger than 16 MiB.', 'Split it into files of at most 16 MiB each.', 16 * 1024 * 1024);
  return issues;
}

// This value goes into a quoted data attribute. Keep the alphabet narrow.
// Allow a single container followed by its canvas, e.g. "#stage canvas".
export const canvasSelector = value => typeof value === 'string' &&
  /^[#.a-zA-Z0-9_-]+(?: canvas)?$/.test(value);

// Keep a swipe on the game canvas from turning into browser panning and a
// pointercancel. Leave page controls alone and let the game override the default.
export const canvasGestures = controls =>
  Array.isArray(controls) && controls.some(c => /\b(drag|swipe|pan)\b/i.test(c?.touch))
    ? '<style>:where(canvas){touch-action:none}</style>' : '';
