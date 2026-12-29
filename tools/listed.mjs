import fs from 'node:fs';
import path from 'node:path';
import { boardFor, validateListing } from './listing.mjs';

export function listingFor(dir, game) {
  const proof = path.join(dir, 'proof'),
    file = path.join(proof, 'listing.json');
  const folder = fs.lstatSync(proof, { throwIfNoEntry: false });
  if (folder && !folder.isDirectory()) throw Error('proof must be a folder without links.');
  const stat = fs.lstatSync(file, { throwIfNoEntry: false });
  if (!stat) return { board: boardFor(game) };
  if (!stat.isFile() || stat.size > 16384)
    throw Error('Keep proof/listing.json within 16 KiB and use a regular file.');
  let listing;
  try {
    listing = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    throw Error('Check the JSON in proof/listing.json.');
  }
  return validateListing(listing, game);
}
