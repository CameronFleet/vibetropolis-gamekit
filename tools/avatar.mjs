import fs from 'node:fs';
import path from 'node:path';
import { check, RULES } from '@threejsverse/avatarkit/check';

// Optional public character, separate from saves, the player rig and wearable rewards.
export function gameAvatar(dir) {
  const names = fs.readdirSync(dir).filter(f => /^avatar\.json$/i.test(f));
  if (!names.length) return;
  if (names.length !== 1 || names[0] !== 'avatar.json') throw Error('Use one lowercase avatar.json');
  const file = path.join(dir, 'avatar.json');
  const stat = fs.lstatSync(file);
  if (!stat.isFile() || stat.size > RULES.bytes) throw Error('avatar.json must be a regular file up to 200 KB');
  const text = fs.readFileSync(file, 'utf8');
  const result = check(text);
  if (!result.ok) throw Error('avatar.json: ' + result.errors.join(', '));
  const a = result.avatar;
  if (typeof a.id !== 'string' || a.options || a.outfits)
    throw Error('avatar.json needs a text id and one fixed design without options or outfits');
  return a;
}
