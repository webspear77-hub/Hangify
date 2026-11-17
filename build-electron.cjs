process.noAsar = true;

const builder = require('electron-builder');
const path = require('path');
const fs = require('fs');

console.log('[Electron Build] Packaging ORBITKEEPS with asar: false...');

builder.build({
  targets: builder.Platform.WINDOWS.createTarget(['dir']),
  config: {
    appId: 'com.orbitkeeps.desktop',
    productName: 'ORBITKEEPS',
    asar: false,
    directories: {
      output: 'release-app'
    },
    files: [
      'dist/**/*',
      'electron/**/*',
      'public/**/*'
    ],
    win: {
      target: ['dir']
    }
  }
}).then((result) => {
  console.log('[Electron Build] SUCCESS! Native Windows application built in release-app/win-unpacked/ORBITKEEPS.exe');
  console.log('[Electron Build] Output files:', result);
}).catch((err) => {
  console.error('[Electron Build] Failed:', err);
  process.exit(1);
});
