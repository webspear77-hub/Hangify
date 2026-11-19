const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const pngPath = path.join(root, 'public', 'app-icon.png');
const icoPath = path.join(root, 'app-icon.ico');

const png = fs.readFileSync(pngPath);
// Create 22-byte ICO header for 1 PNG image
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // ICO type (1)
header.writeUInt16LE(1, 4); // 1 image
header.writeUInt8(0, 6); // width (0 = 256px)
header.writeUInt8(0, 7); // height (0 = 256px)
header.writeUInt8(0, 8); // color count
header.writeUInt8(0, 9); // reserved
header.writeUInt16LE(1, 10); // color planes
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(png.length, 14); // image size in bytes
header.writeUInt32LE(22, 18); // offset to image data (22 bytes)

const ico = Buffer.concat([header, png]);
fs.writeFileSync(icoPath, ico);
console.log('Successfully created valid app-icon.ico from app-icon.png. Size:', ico.length);
