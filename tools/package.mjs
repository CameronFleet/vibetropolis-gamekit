// Create a portable upload from the two reviewed folders. No network or credentials.
import fs from 'node:fs';
import path from 'node:path';
import { crc32 } from 'node:zlib';
import { files, leftOut } from './seam.mjs';
import { patchRules } from './patch.mjs';
import { checkPackageFiles } from './package-files.mjs';

function folder(dir) {
  if (!fs.lstatSync(path.resolve(dir)).isDirectory()) throw Error('Choose a real folder, not a link for ' + dir);
  return fs.realpathSync(dir);
}

function inventory(root, kind, skip) {
  return files(root, skip).map(relative => {
    const file = path.join(root, relative);
    return { name: kind + '/' + relative, file, size: fs.lstatSync(file).size };
  });
}

// Store ZIP entries verbatim so the browser can upload slices of the original file.
// Fixed DOS date and UTF-8 paths keep the same inputs reproducible across systems.
function writeZip(fd, entries) {
  const directory = [], chunk = Buffer.alloc(1048576);
  let offset = 0;
  for (const { name, file, size } of entries) {
    const filename = Buffer.from(name);
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(0x800, 6);
    header.writeUInt16LE(33, 12);
    header.writeUInt32LE(size, 18);
    header.writeUInt32LE(size, 22);
    header.writeUInt16LE(filename.length, 26);
    const start = offset + 30 + filename.length;
    const input = fs.openSync(file, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW);
    let crc = 0;
    try {
      for (let read = 0; read < size;) {
        const n = fs.readSync(input, chunk, 0, Math.min(size - read, chunk.length), null);
        if (!n) throw Error('File changed during packaging. Try again.');
        crc = crc32(chunk.subarray(0, n), crc);
        write(chunk.subarray(0, n), start + read);
        read += n;
      }
      if (fs.fstatSync(input).size !== size) throw Error('File changed during packaging. Try again.');
    } finally {
      fs.closeSync(input);
    }
    header.writeUInt32LE(crc, 14);
    write(header, offset);
    write(filename, offset + 30);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50);
    central.writeUInt16LE(20, 4);
    header.copy(central, 6, 4);
    central.writeUInt32LE(offset, 42);
    directory.push(central, filename);
    offset = start + size;
  }
  const index = Buffer.concat(directory), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(index.length, 12);
  end.writeUInt32LE(offset, 16);
  write(index, offset);
  write(end, offset + index.length);

  function write(bytes, position) {
    for (let at = 0; at < bytes.length;)
      at += fs.writeSync(fd, bytes, at, bytes.length - at, position + at);
  }
}

export function packageEntries(buildDir, seamDir) {
  const build = folder(buildDir), seam = folder(seamDir);
  const integration = inventory(seam, 'seam');
  const patch = integration.find(e => e.name === 'seam/patch.json');
  if (patch?.size > 4 * 1048576) throw Error('Keep the seam within 4 MiB.');
  const b = path.join(build, 'b');
  if (fs.existsSync(b) && fs.lstatSync(b).isSymbolicLink()) throw Error('Remove the link at build/b.');
  const skip = patch ? leftOut(build, patchRules(JSON.parse(fs.readFileSync(patch.file, 'utf8')))) : [];
  const entries = [...inventory(build, 'build', skip), ...integration];
  checkPackageFiles(entries);
  return entries;
}

export function packageGame(buildDir, seamDir, output) {
  const entries = packageEntries(buildDir, seamDir);
  const build = folder(buildDir), seam = folder(seamDir);
  const target = path.join(fs.realpathSync(path.dirname(output)), path.basename(output));
  for (const root of [build, seam])
    if (target.startsWith(root + path.sep)) throw Error('Save the ZIP outside the build and seam folders.');
  const fd = fs.openSync(target, 'wx', 0o600);
  try {
    writeZip(fd, entries);
  } catch (error) {
    fs.unlinkSync(target);
    throw error;
  } finally {
    fs.closeSync(fd);
  }
  return entries.length;
}

if (import.meta.main) {
  try {
    const args = process.argv.slice(2);
    if (args.length !== 3) throw Error('Usage: bun tools/package.mjs <build-dir> <seam-dir> <output.zip>');
    console.log('Packaged ' + packageGame(...args) + ' files in ' + args[2]);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
