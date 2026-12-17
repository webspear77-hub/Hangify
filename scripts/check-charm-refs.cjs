#!/usr/bin/env node
/**
 * Reports every /charms/... path written in the app's source that does not match a file in
 * public/charms. Run after moving or renaming artwork: a dangling path is invisible in
 * development (the charm gallery just shows nothing) and only shows up as a blank charm.
 *
 * Run: node scripts/check-charm-refs.cjs
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const CHARMS = path.join(ROOT, 'public', 'charms');
const SOURCES = [
  'src/components/Features/FeatureCards.tsx',
  'src/components/Physics/RealisticHangingCharm.tsx',
  'src/components/Physics/RealtimePhysicsShowcase.tsx',
  'src/data/categoryCardsData.ts',
  'src/data/charmsCatalog.ts',
];

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : [full];
  });

const exist = new Set();
for (const f of walk(CHARMS)) exist.add('/charms/' + path.relative(CHARMS, f).split(path.sep).join('/'));

const FIXED = process.argv.includes('--fix');
// The opening quote is captured so an apostrophe inside a name (Ballon d'Or.svg) is not the end.
const QUOTE = /(["'`])((?:\.?\/)?charms\/(?:(?!\1)[^'"`\n])+)\1/g;
// Charm ids built at runtime (`/charms/${canonicalId}.svg`) cannot be checked against the disk.
const RUNTIME = /\$\{/;
let checked = 0;
const bad = [];
for (const rel of SOURCES) {
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file)) continue;
  let text = fs.readFileSync(file, 'utf8');
  const edits = [];
  for (const m of text.matchAll(QUOTE)) {
    if (RUNTIME.test(m[2])) continue;
    checked++;
    const raw = m[2].replace(/^\.?\//, '/');
    let ok = exist.has(raw);
    if (!ok) {
      try {
        ok = exist.has(decodeURI(raw));
      } catch {
        ok = false;
      }
    }
    if (ok) continue;
    // Windows dev ignores letter case, the Linux web host does not: a name typed with the wrong
    // capital shows the charm on this PC and 404s for every visitor. -fix rewrites it to the file
    // that really exists, but only when exactly one file matches ignoring case.
    const lower = raw.toLowerCase();
    const matches = [...exist].filter((p) => p.toLowerCase() === lower);
    if (FIXED && matches.length === 1) {
      edits.push({ from: m[0], to: m[1] + matches[0] + m[1] });
      continue;
    }
    bad.push(rel + '  ' + m[2] + (matches.length === 1 ? '   (should be ' + matches[0] + ')' : ''));
  }
  if (edits.length) {
    for (const e of edits) text = text.split(e.from).join(e.to);
    fs.writeFileSync(file, text);
    console.log('rewrote', edits.length, 'wrongly-cased charm name(s) in', rel);
  }
}

console.log('charm paths in source:', checked, ' pointing at a missing file:', bad.length);
for (const b of [...new Set(bad)].slice(0, 25)) console.log('  MISSING', b);
process.exit(bad.length ? 1 : 0);
