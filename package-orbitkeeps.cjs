const fs = require('fs');
const path = require('path');

const root = 'C:/Users/DYPIU/.gemini/antigravity/scratch/orbitkeeps-web';
const winUnpacked = path.join(root, 'release-app', 'win-unpacked');
const appDir = path.join(winUnpacked, 'resources', 'app');

console.log('[OrbitKeeps Packager] Assembling native application...');

// 1. Rename electron.exe to OrbitKeeps.exe if not already renamed
const electronExe = path.join(winUnpacked, 'electron.exe');
const orbitkeepsExe = path.join(winUnpacked, 'OrbitKeeps.exe');
if (fs.existsSync(electronExe)) {
  fs.renameSync(electronExe, orbitkeepsExe);
  console.log('✓ Renamed electron.exe -> OrbitKeeps.exe');
}

// 2. Remove default_app.asar if present
const defaultAsar = path.join(winUnpacked, 'resources', 'default_app.asar');
if (fs.existsSync(defaultAsar)) {
  try {
    fs.unlinkSync(defaultAsar);
    console.log('✓ Removed default_app.asar');
  } catch (e) {
    console.warn('Could not unlink default_app.asar immediately:', e.message);
  }
}

// 3. Create resources/app directory
if (!fs.existsSync(appDir)) {
  fs.mkdirSync(appDir, { recursive: true });
}

// 4. Helper to copy folder recursively
function copyDirSync(src, dest) {
  if (!fs.existsSync(src)) return;
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// 5. Copy dist, electron, public, and minimal package.json
console.log('Copying application assets into resources/app...');
copyDirSync(path.join(root, 'dist'), path.join(appDir, 'dist'));
copyDirSync(path.join(root, 'electron'), path.join(appDir, 'electron'));
copyDirSync(path.join(root, 'public'), path.join(appDir, 'public'));

const appPkg = {
  name: 'orbitkeeps',
  productName: 'ORBITKEEPS',
  version: '2.4.0',
  main: 'electron/main.cjs'
};
fs.writeFileSync(path.join(appDir, 'package.json'), JSON.stringify(appPkg, null, 2));
console.log('✓ Wrote resources/app/package.json');

console.log('[OrbitKeeps Packager] Native Windows application successfully assembled at:');
console.log(orbitkeepsExe);
