/**
 * Checks (and if needed re-creates) resources/icon.png (1024x1024) for the macOS
 * .app bundle. The committed file is the shipping icon; this script only rebuilds it
 * when it is missing.
 *
 * macOS needs a big icon: electron-builder refuses anything under 512x512, and the
 * site assets (public/app-icon.png) are only 101x103. So the vector logo
 * (public/favicon.svg) is rasterised instead.
 *
 * Order of preference:
 *   1. resources/icon.png that already exists -> left alone (drop your own 1024x1024
 *      PNG there and it is used as-is; that is how you ship the real logo)
 *   2. public/favicon.svg rasterised with sharp
 *   3. warning only: the build continues with Electron's default icon
 */
process.noAsar = true;

const fs = require('fs');
const path = require('path');

const SIZE = 1024;
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'resources');
const outPng = path.join(outDir, 'icon.png');
const sourceSvg = path.join(root, 'public', 'favicon.svg');

function pngSize(file) {
  const buf = fs.readFileSync(file);
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

if (!fs.existsSync(outPng)) {
  if (!fs.existsSync(sourceSvg)) {
    console.warn('[mac icon] no resources/icon.png and no public/favicon.svg - using the default Electron icon');
    process.exit(0);
  }

  let sharp = null;
  try {
    sharp = require('sharp');
  } catch (err) {
    console.warn('[mac icon] sharp is not installed, cannot rasterise the SVG - using the default Electron icon');
    console.warn('[mac icon] fix: npm ci   (or put your own 1024x1024 PNG at resources/icon.png)');
    process.exit(0);
  }

  fs.mkdirSync(outDir, { recursive: true });
  // Flat white backdrop: a transparent Dock icon looks like a cut-out square on macOS.
  sharp(readSvg())
    .resize(SIZE, SIZE, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .png()
    .toFile(outPng)
    .then(() => console.log(`[mac icon] wrote ${path.relative(root, outPng)} (${SIZE}x${SIZE})`))
    .catch((err) => {
      console.warn('[mac icon] rasterising failed, using the default Electron icon:', err.message);
    });
} else {
  const size = pngSize(outPng);
  const dims = size ? `${size.width}x${size.height}` : 'unknown size';
  if (size && (size.width < 512 || size.height < 512)) {
    console.warn(`[mac icon] resources/icon.png is ${dims} - macOS wants at least 512x512, replace it`);
  } else {
    console.log(`[mac icon] using existing resources/icon.png (${dims})`);
  }
}

function readSvg() {
  const svg = fs.readFileSync(sourceSvg, 'utf8');
  // favicon.svg is sized with width/height 100%, which sharp renders at its 1x1
  // default; give it a real pixel size so the raster comes out sharp.
  return svg.replace(/(<svg[^>]*?)viewBox="([^"]*)"[^>]*width="100%"[^>]*height="100%"/i, `$1viewBox="$2" width="${SIZE}" height="${SIZE}"`);
}
