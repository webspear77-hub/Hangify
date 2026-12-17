#!/usr/bin/env node
/**
 * Checks what actually went into the packaged app: the artwork used to be in there twice (dist/
 * and public/), and old two-part charm paths should be gone. Run after `npm run electron:dist`.
 *
 * Run: node scripts/check-package-payload.cjs
 */
const fs = require('fs');
const path = require('path');
const asar = require('@electron/asar');

const ROOT = path.join(__dirname, '..');
const ASAR = path.join(ROOT, 'dist-electron', 'win-unpacked', 'resources', 'app.asar');
if (!fs.existsSync(ASAR)) {
  console.error('not built yet:', path.relative(ROOT, ASAR));
  process.exit(1);
}

// The archive header is a tree of objects; a node with a numeric size is a file.
const files = [];
const walkHeader = (dir, prefix) => {
  for (const [name, node] of Object.entries(dir)) {
    const p = prefix ? prefix + '/' + name : name;
    if (node.files) walkHeader(node.files, p);
    else if (Number.isFinite(node.size)) files.push({ p, size: node.size });
  }
};
walkHeader(asar.getRawHeader(ASAR).header.files, '');
const byTop = new Map();
for (const f of files) {
  const key = f.p.split('/')[0];
  byTop.set(key, (byTop.get(key) || 0) + 1);
}
const under = (prefix) => files.filter((f) => f.p.startsWith(prefix));
const bytes = (list) => list.reduce((n, f) => n + f.size, 0);
const mb = (n) => (n / 1048576).toFixed(0) + ' MB';
const names = (list) => list.map((f) => f.p);

console.log('files in app.asar:', files.length);
console.log('top-level:', [...byTop].map(([k, v]) => k + ' x' + v).join(', '));
console.log('dist/     ', mb(bytes(under('dist/'))));
console.log('public/   ', under('public/').length ? mb(bytes(under('public/'))) : 'not packaged (correct)');

const dupCharms = under('public/charms/');
const nested = names(under('dist/charms/')).filter((p) => p.slice('dist/charms/'.length).includes('/'));
console.log('charm files under public/ (duplicates):', dupCharms.length);
console.log('two-part charm paths inside dist/charms/:', nested.length);
for (const p of nested.slice(0, 10)) console.log('  ', p);
process.exit(dupCharms.length || nested.length ? 1 : 0);
