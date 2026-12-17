#!/usr/bin/env node
/**
 * Proves the de-duplication lost nothing. A git blob hash is a hash of the file's bytes, so two
 * files with the same blob hash are the same picture. Every artwork in the last commit must still
 * exist as some file today - either the same path, or the flat file the copy was folded into.
 *
 * Run: node scripts/verify-charms-intact.cjs
 */
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PREFIX = 'public/charms/';

const git = (args) =>
  execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

// HEAD: "hash<TAB>path" for every tracked charm file before the change.
const before = git(['ls-tree', '-r', 'HEAD', '--format=%(objectname)\t%(path)', '--', PREFIX])
  .split('\n')
  .filter(Boolean)
  .map((l) => {
    const [hash, file] = l.split('\t');
    return { hash, file };
  })
  .filter((e) => e.file.startsWith(PREFIX));

const now = new Map(); // blob hash -> paths holding it today
for (const rel of git(['ls-files', '--full-name', PREFIX]).split('\n').filter(Boolean)) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue; // not yet staged: hash the working file
  now.set(rel, git(['hash-object', '--', rel]).trim());
}
const present = new Set(now.values());

const missing = before.filter((e) => !present.has(e.hash));
const uniqueBefore = new Set(before.map((e) => e.hash)).size;

console.log('artworks in the last commit:', before.length, '(', uniqueBefore, 'unique )');
console.log('files on disk now:', now.size);
console.log('artworks with no identical file left:', missing.length);
for (const m of missing.slice(0, 20)) console.log('   LOST', m.file);

// Same check by name, ignoring letter case: catches a renamed rather than merely deduplicated file.
const byName = new Map();
for (const rel of now.keys()) {
  const base = path.basename(rel).toLowerCase();
  if (!byName.has(base)) byName.set(base, []);
  byName.get(base).push(rel);
}
const goneByName = [...new Set(before.map((e) => path.basename(e.file).toLowerCase()))].filter(
  (b) => !byName.has(b)
);
console.log('charm names that disappeared entirely:', goneByName.length);
for (const g of goneByName.slice(0, 20)) console.log('   GONE', g);

process.exit(missing.length || goneByName.length ? 1 : 0);
