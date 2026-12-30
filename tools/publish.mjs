// Only run from a trusted GameKit checkout. Never import the submitted game's code.
import { parseArgs } from 'node:util';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { packageEntries } from './package.mjs';
import { validateListing } from './listing.mjs';
import { review } from './review.mjs';

const help = `bun run gamekit submit <id> <build-dir> [--seam <games/id>] [--dry-run | --rights [--accept-terms]] [--approved <handed>] [--watch]
bun run gamekit status <id> [--watch]
bun run gamekit list
All commands support --json. Inject GAME_PUBLISH_KEY from a secret store.
--dry-run scans offline. Submit only after the creator approves this release.
--rights confirms distribution rights for all code and assets in this version.
--accept-terms agrees to submit only games you can distribute and allows Vibetropolis to store, test and serve this release.`;
const chunk = 1048576;
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const fail = (message, details) => { throw Object.assign(Error(message), { details }); };

function inspect(id, build, seam) {
  const entries = packageEntries(build, seam).sort((a,b) => a.name < b.name ? -1 : 1);
  const json = name => {
    const entry = entries.find(e => e.name === 'seam/' + name);
    if (entry) return JSON.parse(readFileSync(entry.file, 'utf8'));
  };
  const game = json('game.json');
  if (game.id !== id) fail('Use the same game ID as game.json.');
  const listing = json('proof/listing.json');
  if (listing !== undefined) validateListing(listing, game);
  const scan = review([{ dir: resolve(build) }, { dir: resolve(seam), pre: 'games/' + id + '/' }], { id });
  const findings = scan.findings.filter(f => f.severity !== 'note' || f.rule === 'worker' || f.rule === 'licence')
    .map(({file,line,severity,rule,reason}) => ({file,line,severity,rule,reason}));
  if (scan.count.block) fail('Resolve local blockers before submission.', findings);
  const files = entries.map(({ name, file, size }) => {
    const bytes = readFileSync(file);
    if (bytes.length !== size) fail('Package changed during inspection.');
    if (/(?:vt|vp|vta|ci)_[\w-]{43}/.test(bytes.toString('latin1'))) fail('Remove credentials from the package.');
    const parts = [];
    for (let pos = 0; pos < size; pos += chunk) parts.push(sha(bytes.subarray(pos, pos + chunk)));
    return { name, size, parts };
  });
  return { entries, files, game, licences: listing?.provenance.licences,
    summary: { id, files: files.length, bytes: scan.bytes, handed: scan.handed, scan: scan.count, findings } };
}

function client(local) {
  if (local !== undefined && !/^http:\/\/(?:127\.0\.0\.1|localhost):\d+$/.test(local))
    fail('Use --local only with a loopback HTTP origin and port.');
  const origin = local ?? 'https://vibetropolis.com';
  const key = local ? process.env.GAME_LOCAL_KEY : process.env.GAME_PUBLISH_KEY;
  if (!/^v[tp]_[\w-]{43}$/.test(key || ''))
    fail(local ? 'Set GAME_LOCAL_KEY for local tests.' : 'Set GAME_PUBLISH_KEY from Account → Games API key → Publish games.');
  return async (path, method = 'GET', body) => {
    const binary = Buffer.isBuffer(body);
    const init = { method, redirect: 'error', credentials: 'omit',
      headers: { origin, authorization: 'Bearer ' + key,
        'content-type': binary ? 'application/octet-stream' : 'application/json' },
      body: binary ? body : JSON.stringify(body) };
    // Part writes and version requests are idempotent. Never replay draft creation.
    for (let attempt = 0; ; attempt++) {
      let res, data;
      try {
        res = await fetch(origin + '/api/games' + path, { ...init, signal: AbortSignal.timeout(30000) });
        data = await res.json().catch(() => null);
      } catch {
        if (attempt >= 2 || path === '') fail('Connection failed. Check status and rerun with the same files to resume.');
      }
      if (res?.ok && data) return data;
      if (attempt < 2 && path !== '' && (!res || res.status >= 500) && !res?.headers.has('retry-after')) {
        await Bun.sleep(500 * 2 ** attempt);
        continue;
      }
      const status = res?.status;
      const hint = status === 401 || status === 403 ? 'Check GAME_PUBLISH_KEY and Publish games permission.' :
        status === 404 ? 'Unknown game or wrong key.' : 'Creator API request failed.';
      throw Object.assign(Error(data?.say || hint), { status,
        details: { status, quota: data?.quota, issues: data?.issues, retryAfter: res?.headers.get('retry-after') } });
    }
  };
}

async function submit(id, build, flags) {
  const pkg = inspect(id, build, flags.seam ?? 'games/' + id);
  if (flags['dry-run']) return { ...pkg.summary, status: 'offline' };
  if (flags.approved !== undefined && flags.approved !== pkg.summary.handed)
    fail('Files differ from the approved digest. Review the changed release.');
  if (!flags.rights) fail('Get approval and confirm distribution rights with --rights.');
  const api = client(flags.local), path = '/' + id;
  let state;
  try { state = await api(path); }
  catch (error) {
    if (error.status !== 404) throw error;
    const { quota } = await api('?scope=mine');
    state = { quota };
  }
  if (!state.quota.termsAccepted && !flags['accept-terms']) fail('Get creator consent for first submission terms, then add --accept-terms.');
  if (['queued','reviewing','held','escalated','approved'].includes(state.status))
    fail('Review pending. Use status for this version.', state);
  if (!state.quota.remaining) fail('Submission quota exhausted.', state.quota);
  if (!state.id) state = await api('', 'POST', { id, name: pkg.game.name });
  const url = path + '/uploads';
  const { upload, received, submitted } = await api(url, 'POST', { files: pkg.files });
  if (submitted) fail('These files were already submitted. Check version history.', state);
  const done = new Set(received);
  for (const [i, file] of pkg.files.entries()) {
    let bytes;
    for (const [j, digest] of file.parts.entries()) {
      if (done.has(i + '-' + j)) continue;
      bytes ??= readFileSync(pkg.entries[i].file);
      const part = bytes.subarray(j * chunk, (j + 1) * chunk);
      if (sha(part) !== digest) fail('Package changed. Review the files again.');
      await api([url, upload, i, j].join('/'), 'PUT', part);
    }
  }
  return api(path + '/versions', 'POST', { upload, request: upload, from: state.activeVersion,
    rights: true, terms: '1', licences: pkg.licences, handed: pkg.summary.handed });
}

async function main() {
  const bool = { type: 'boolean' }, str = { type: 'string' };
  const { values: flags, positionals: args } = parseArgs({ allowPositionals: true,
    options: { rights: bool, 'accept-terms': bool, 'dry-run': bool, json: bool, watch: bool, help: bool, approved: str, seam: str, local: str } });
  if (flags.help || !args.length) return console.log(help);
  const [cmd, id, build] = args;
  if (cmd === 'list' && args.length === 1 && !flags['dry-run']) return print(await client(flags.local)('?scope=mine'));
  if (!/^[a-z0-9][a-z0-9-]{0,38}[a-z0-9]$/.test(id || '') ||
    !(cmd === 'submit' && args.length === 3 || cmd === 'status' && args.length === 2 && !flags['dry-run'])) fail(help);
  let state = cmd === 'submit' ? await submit(id, build, flags) : await client(flags.local)('/' + id);
  const version = state.candidateVersion;
  print(state);
  while (flags.watch && ['queued', 'reviewing', 'approved'].includes(state.status)) {
    await Bun.sleep(Math.max(1, state.pollAfterSeconds || 5) * 1000);
    state = await client(flags.local)('/' + id);
    if (state.candidateVersion !== version) fail('Candidate changed. Check status again.', state);
    print(state);
  }
  function print(value) { console.log(JSON.stringify(value, null, flags.json ? 0 : 2)); }
}

main().catch(error => {
  const message = JSON.stringify({ error: error.message, details: error.details });
  console.error(message.replace(/(?:vt|vp|vta|ci)_[\w-]{43}/g, '[redacted]'));
  process.exitCode = 1;
});
