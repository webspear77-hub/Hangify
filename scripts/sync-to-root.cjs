const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

// Copy dist/index.html to root index.html
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  fs.copyFileSync(path.join(distDir, 'index.html'), path.join(rootDir, 'index.html'));
  console.log('✅ Updated root ./index.html with production build');
}

// Copy dist/Assets to root Assets
const distAssets = path.join(distDir, 'Assets');
const rootAssets = path.join(rootDir, 'Assets');
if (fs.existsSync(distAssets)) {
  fs.cpSync(distAssets, rootAssets, { recursive: true });
  console.log('✅ Updated root ./Assets with production chunks');
}
