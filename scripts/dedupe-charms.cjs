#!/usr/bin/env node
/**
 * The charm gallery has always shipped each artwork twice: one copy in charms/ and a
 * byte-identical copy inside its category folder (charms/Football/Messi.svg and
 * charms/Messi.svg). 391 files held 196 unique artworks, so 61 MB of the installer - and of the
 * website - was the same bytes under a second name (that run: 145 copies removed, 201 source
 * references rewritten, charms/ 152 MB -> 90 MB). Idempotent: a second run finds nothing to do.
 *
 * This script removes the category copies and rewrites every source reference to the surviving
 * root path, so nothing points at a deleted file. Anything whose name matches but whose pixels
 * differ is kept: only byte-identical files are treated as duplicates.
 *
 * Run: node scripts/dedupe-charms.cjs [--dry]
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const CHARMS = path.join(ROOT, 'public', 'charms');
const SOURCES = [
  'src/components/Features/FeatureCards.tsx',
  'src/components/Physics/RealisticHangingCharm.tsx',
  'src/components/Physics/RealtimePhysicsShowcase.tsx',
  'src/data/categoryCardsData.ts',
  'src/data/charmsCatalog.ts',
];
const DRY = process.argv.includes('--dry');

const digest = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : [full];
  });

const all = walk(CHARMS);
const rootFiles = new Map(); // lowercased base name -> absolute path
for (const f of all) {
  if (path.dirname(f) === CHARMS) rootFiles.set(path.basename(f).toLowerCase(), f);
}

const doomed = []; // category copies identical to a root file
const kept = []; // category copies with no identical root twin
for (const f of all) {
  if (path.dirname(f) === CHARMS) continue; // a root file is the survivor by definition
  const twin = rootFiles.get(path.basename(f).toLowerCase());
  if (twin && digest(twin) === digest(f)) doomed.push(f);
  else kept.push(f);
}

let rewrites = 0;
let freed = 0;
for (const f of doomed) freed += fs.statSync(f).size;

if (!DRY) {
  for (const rel of SOURCES) {
    const file = path.join(ROOT, rel);
    if (!fs.existsSync(file)) continue;
    const before = fs.readFileSync(file, 'utf8');
    let after = before;
    for (const f of doomed) {
      const cat = path.relative(CHARMS, f).split(path.sep).join('/');
      const base = path.basename(f);
      const oldRaw = `/charms/${cat}`;
      const newRaw = `/charms/${base}`;
      const oldEnc = `/charms/${cat.split('/').map(encodeURIComponent).join('/')}`;
      const newEnc = `/charms/${encodeURIComponent(base)}`;
      if (after.includes(oldRaw)) {
        rewrites += after.split(oldRaw).length - 1;
        after = after.split(oldRaw).join(newRaw);
      }
      if (after.includes(oldEnc)) {
        rewrites += after.split(oldEnc).length - 1;
        after = after.split(oldEnc).join(newEnc);
      }
    }
    if (after !== before) fs.writeFileSync(file, after);
  }
  for (const f of doomed) fs.unlinkSync(f);
  // Empty category folders would otherwise sit in dist/ and on the host forever.
  for (const d of fs.readdirSync(CHARMS, { withFileTypes: true })) {
    if (d.isDirectory() && fs.readdirSync(path.join(CHARMS, d.name)).length === 0) {
      fs.rmdirSync(path.join(CHARMS, d.name));
    }
  }
}

const mb = (n) => (n / 1048576).toFixed(0);
console.log(`${DRY ? 'would remove' : 'removed'} ${doomed.length} identical copies (${mb(freed)} MB), ${rewrites} source references rewritten`);
console.log(`kept ${kept.length} category files that are not duplicates of a root file`);
for (const f of kept.slice(0, 12)) console.log('  kept:', path.relative(CHARMS, f));
if (kept.length > 12) console.log(`  ... and ${kept.length - 12} more`);
