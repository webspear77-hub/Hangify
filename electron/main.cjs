//
//  electron/main.cjs
//  ORBITKEEPS™ Desktop Companion Application
//
//  Native Windows desktop application shell:
//  - Companion Window (Full Customizer & Library)
//  - Floating Charm Overlay Window (Transparent hanging charm over Windows desktop)
//  - Native Windows Notification Tray Icon
//  - Single Instance Lock
//

const { app, BrowserWindow, Tray, Menu, ipcMain, screen, globalShortcut, session, nativeImage, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const url = require('url');
const crypto = require('crypto');
const os = require('os');
const { execSync } = require('child_process');

const LICENSE_API_BASE = 'https://hangify.co.in/api/license.php';
const LIVE_APP_ORIGIN = 'https://hangify.co.in';

function loadHangifyView(win, queryObj, bustCache = false) {
  if (!win || win.isDestroyed()) return;
  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    const qs = new URLSearchParams(queryObj).toString();
    win.loadURL(`${process.env.VITE_DEV_SERVER_URL}?${qs}`);
    return;
  }

  const indexPath = path.join(__dirname, '..', 'dist', 'index.html');
  const params = { ...queryObj };
  if (bustCache) params.v = String(Date.now());
  const qs = new URLSearchParams(params).toString();
  const liveUrl = `${LIVE_APP_ORIGIN}/?${qs}`;

  let fellBack = false;
  const handleFail = (_event, errorCode, _errorDesc, _validatedURL, isMainFrame) => {
    if (!isMainFrame || errorCode === -3 || fellBack) return;
    fellBack = true;
    debugLog('Live URL unreachable, falling back to local bundle:', liveUrl, errorCode);
    if (!win.isDestroyed() && fs.existsSync(indexPath)) {
      win.loadFile(indexPath, { query: queryObj });
    }
  };

  win.webContents.removeAllListeners('did-fail-load');
  win.webContents.on('did-fail-load', handleFail);
  win.webContents.setWindowOpenHandler(({ url: targetUrl }) => {
    if (/^https?:\/\//i.test(targetUrl) && !targetUrl.startsWith(LIVE_APP_ORIGIN)) {
      try {
        shell.openExternal(targetUrl);
      } catch {}
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  win.loadURL(liveUrl);
}

function getRawMachineId() {
  try {
    if (process.platform === 'win32') {
      const out = execSync('reg query "HKLM\\SOFTWARE\\Microsoft\\Cryptography" /v MachineGuid', {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      });
      const m = out.match(/MachineGuid\s+REG_SZ\s+([^\r\n]+)/i);
      if (m && m[1]) return m[1].trim();
    } else if (process.platform === 'darwin') {
      const out = execSync('ioreg -rd1 -c IOPlatformExpertDevice', {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      });
      const m = out.match(/"IOPlatformUUID"\s*=\s*"([^"]+)"/);
      if (m && m[1]) return m[1].trim();
    }
  } catch {}
  return `${os.hostname()}|${os.platform()}|${os.arch()}|${os.cpus().length}`;
}

let cachedDeviceIdHash = null;
function getDeviceIdHash() {
  if (!cachedDeviceIdHash) {
    cachedDeviceIdHash = crypto.createHash('sha256').update('hangify-device:' + getRawMachineId()).digest('hex');
  }
  return cachedDeviceIdHash;
}

function getLicenseFile() {
  try {
    return path.join(app.getPath('userData'), 'license.json');
  } catch {
    return path.join(process.env.APPDATA || '', 'HANGIFY', 'license.json');
  }
}

function getSavedLicense() {
  try {
    const file = getLicenseFile();
    if (!fs.existsSync(file)) return null;
    const parsed = JSON.parse(fs.readFileSync(file, 'utf-8'));
    if (parsed && typeof parsed.key === 'string' && typeof parsed.deviceIdHash === 'string') {
      return parsed;
    }
  } catch {}
  return null;
}

function saveLicense(record) {
  const file = getLicenseFile();
  const dir = path.dirname(file);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(record, null, 2), 'utf-8');
}

function isLicenseActivatedLocally() {
  const saved = getSavedLicense();
  return Boolean(saved && saved.deviceIdHash === getDeviceIdHash());
}

function debugLog(...args) {
  try {
    const msg = `[${new Date().toISOString()}] ${args.join(' ')}\n`;
    fs.appendFileSync(path.join(__dirname, 'app-debug.log'), msg);
    if (app && app.isReady && app.isReady()) {
      fs.appendFileSync(path.join(app.getPath('userData'), 'app-debug.log'), msg);
    }
  } catch {}
}

debugLog('Process started. PID:', process.pid, 'Argv:', process.argv.join(' '));

process.on('uncaughtException', (err) => {
  debugLog('Uncaught Exception:', err.stack || err);
  try {
    fs.appendFileSync(path.join(__dirname, 'crash.log'), `[${new Date().toISOString()}] Uncaught Exception: ${err.stack || err}\n`);
  } catch {}
});
process.on('unhandledRejection', (reason) => {
  debugLog('Unhandled Rejection:', reason && (reason.stack || reason));
  try {
    fs.appendFileSync(path.join(__dirname, 'crash.log'), `[${new Date().toISOString()}] Unhandled Rejection: ${reason && (reason.stack || reason)}\n`);
  } catch {}
});

let companionWindow = null;
let overlayWindow = null;
let tray = null;

let isAlwaysOnTop = true;
let isOnDesktop = false;
// True while the overlay is hidden because "Show charm on desktop" is switched off, as
// opposed to hidden by the tray toggle or auto-hide. Only then do we re-show it on our own.
let charmHiddenBySetting = false;
let isAutoHideFullscreen = true;

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
const appIconPath = path.join(__dirname, '..', 'public', 'app-icon.png');

// Ensure single running instance
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  debugLog('Single instance lock FAILED. Another instance is already running! Quitting.');
  app.quit();
} else {
  debugLog('Single instance lock ACQUIRED successfully.');
  app.on('second-instance', () => {
    debugLog('second-instance event received.');
    // Window may be hidden (user clicked X — we hide to tray), so always show it first
    if (companionWindow && !companionWindow.isDestroyed()) {
      if (!companionWindow.isVisible()) companionWindow.show();
      if (companionWindow.isMinimized()) companionWindow.restore();
      companionWindow.setAlwaysOnTop(true);
      companionWindow.show();
      companionWindow.focus();
      companionWindow.setAlwaysOnTop(false);
    } else {
      createCompanionWindow();
    }
  });
}

// Persistent Desktop Charm Configuration on Disk (evaluated lazily after app is ready)
function getCharmConfigFile() {
  try {
    return path.join(app.getPath('userData'), 'desktop-charm-config.json');
  } catch {
    return path.join(process.env.APPDATA || '', 'ORBITKEEPS', 'desktop-charm-config.json');
  }
}

const DEFAULT_DISK_CONFIG = {
  charmIds: ['hulkFist'],
  ropeLength: 105,
  ropeWidth: 8.5,
  ropeStyle: 'thread',
  scale: 1.45,
  anchorXRatio: 0.88,
  visible: true,
  verticalOffset: 0,
  opacity: 100,
  glow: 'off',
  isElastic: false,
  mouseInteraction: 'reactive',
  swingOnLaunch: true,
  alwaysOnTop: true,
  onTheDesktop: false,
  autoHideFullscreen: false,
};

function saveCharmConfig(config) {
  try {
    if (!config) return;
    const configFile = getCharmConfigFile();
    const dir = path.dirname(configFile);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(configFile, JSON.stringify(config, null, 2), 'utf-8');
    debugLog('Saved charm config to disk successfully:', configFile);
  } catch (err) {
    debugLog('Failed to save charm config to disk:', err);
  }
}

function getSavedCharmConfig() {
  try {
    const configFile = getCharmConfigFile();
    if (fs.existsSync(configFile)) {
      let data = fs.readFileSync(configFile, 'utf-8');
      if (data && data.charCodeAt(0) === 0xFEFF) {
        data = data.slice(1);
      }
      data = data.trim();
      const parsed = JSON.parse(data);
      if (parsed && Array.isArray(parsed.charmIds) && parsed.charmIds.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    debugLog('Failed to read saved charm config from disk:', err);
  }
  return DEFAULT_DISK_CONFIG;
}

function ensureCharmConfigExists() {
  try {
    const configFile = getCharmConfigFile();
    if (!fs.existsSync(configFile)) {
      saveCharmConfig(DEFAULT_DISK_CONFIG);
    }
  } catch {}
}

// ─────────────────────────────────────────────────────────────────────────────
// Windows Auto-Start Registration (Triple-Layer Defense: LoginItem + Registry + Startup Folder)
// ─────────────────────────────────────────────────────────────────────────────
function registerStartupHelper(enable = true) {
  if (process.platform !== 'win32') return;

  const exePath = process.execPath;
  const appDir = path.dirname(exePath);
  const appPath = path.join(appDir, 'resources', 'app');
  const appArg = fs.existsSync(appPath) ? ` \\"${appPath}\\"` : '';
  const appArgVbs = fs.existsSync(appPath) ? ` ""${appPath}""` : '';
  const { exec } = require('child_process');

  if (enable) {
    // 1. Electron Native LoginItem API
    try {
      app.setLoginItemSettings({
        openAtLogin: true,
        path: exePath,
        args: fs.existsSync(appPath) ? [appPath, '--hidden', '--startup'] : ['--hidden', '--startup'],
      });
    } catch (err) {
      console.warn('app.setLoginItemSettings note:', err);
    }

    // 2. Direct Windows Registry Run Key (HKCU\Software\Microsoft\Windows\CurrentVersion\Run)
    // Guarantees execution upon Windows user login / system power on
    try {
      const regCmd1 = `reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run" /v "HANGIFY" /t REG_SZ /d "\\"${exePath}\\"${appArg} --hidden --startup" /f`;
      const regCmd2 = `reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run" /v "OrbitKeeps" /t REG_SZ /d "\\"${exePath}\\"${appArg} --hidden --startup" /f`;
      exec(`${regCmd1} & ${regCmd2}`, (err) => {
        if (err) console.warn('Registry Run key registration note:', err.message);
      });
    } catch (err) {
      console.warn('Registry setup error:', err);
    }

    // 3. Windows Startup Folder Native Shortcut (.lnk)
    try {
      const startupDir = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup');
      if (fs.existsSync(startupDir)) {
        const lnkPath = path.join(startupDir, 'Hangify.lnk');
        const psCmd = `powershell -NoProfile -Command "$ws=New-Object -ComObject WScript.Shell; $s=$ws.CreateShortcut('${lnkPath.replace(/'/g, "''")}'); $s.TargetPath='${exePath.replace(/'/g, "''")}'; $s.Arguments='${fs.existsSync(appPath) ? appPath.replace(/'/g, "''") + " " : ""}--hidden --startup'; $s.WorkingDirectory='${appDir.replace(/'/g, "''")}'; $s.Save()"`;
        exec(psCmd, (err) => {
          if (err) console.warn('Startup shortcut registration note:', err.message);
        });
      }
    } catch (err) {
      console.warn('Startup folder shortcut note:', err);
    }
  } else {
    try {
      app.setLoginItemSettings({ openAtLogin: false });
    } catch {}

    try {
      const regDelCmd = `reg delete "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run" /v "HANGIFY" /f & reg delete "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run" /v "OrbitKeeps" /f`;
      exec(regDelCmd, () => {});
    } catch {}

    try {
      const startupDir = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup');
      const lnkPath = path.join(startupDir, 'Hangify.lnk');
      if (fs.existsSync(lnkPath)) {
        fs.unlinkSync(lnkPath);
      }
    } catch {}
  }
}

// Handle IPC communication between windows
ipcMain.on('set-ignore-mouse-events', (event, ignore, options) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win && !win.isDestroyed()) {
    win.setIgnoreMouseEvents(Boolean(ignore), options || { forward: true });
  }
});

ipcMain.on('update-desktop-charm', (event, config) => {
  saveCharmConfig(config);
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.webContents.send('desktop-charm-updated', config);
    // "Show charm on desktop" off: hide the window itself. The overlay already paints
    // nothing when visible is false, but an invisible full-screen always-on-top window is
    // still worth removing - it would otherwise sit over the whole desktop for nothing.
    if (config && config.visible === false) {
      if (overlayWindow.isVisible()) {
        charmHiddenBySetting = true;
        overlayWindow.hide();
      }
    } else if (charmHiddenBySetting) {
      charmHiddenBySetting = false;
      overlayWindow.show();
    }
  }
});

ipcMain.handle('get-initial-charm-config', () => {
  return getSavedCharmConfig();
});

// In-place live update: clears cached web files and reloads both windows directly from hangify.co.in
// so new charms, categories, logos, and UI updates appear inside the existing app (no .exe reinstall!).
ipcMain.handle('refresh-live-app', async () => {
  try {
    await session.defaultSession.clearCache();
  } catch {}
  if (companionWindow && !companionWindow.isDestroyed()) {
    loadHangifyView(companionWindow, { app: 'true' }, true);
  }
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    loadHangifyView(overlayWindow, { overlay: 'true', floating: 'true' }, true);
  }
  return { ok: true };
});

ipcMain.on('toggle-overlay', (event, show) => {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    if (show === undefined) {
      if (overlayWindow.isVisible()) overlayWindow.hide();
      else overlayWindow.show();
    } else if (show) {
      overlayWindow.show();
    } else {
      overlayWindow.hide();
    }
  } else {
    createOverlayWindow();
  }
});

ipcMain.on('close-companion', () => {
  if (companionWindow && !companionWindow.isDestroyed()) {
    companionWindow.hide();
  }
});

ipcMain.on('minimize-companion', () => {
  if (companionWindow && !companionWindow.isDestroyed()) {
    companionWindow.minimize();
  }
});

ipcMain.on('maximize-companion', () => {
  if (companionWindow && !companionWindow.isDestroyed()) {
    if (companionWindow.isMaximized()) {
      companionWindow.unmaximize();
    } else {
      companionWindow.maximize();
    }
  }
});

ipcMain.handle('is-companion-maximized', () => {
  if (companionWindow && !companionWindow.isDestroyed()) {
    return companionWindow.isMaximized();
  }
  return false;
});

// Behaviour settings IPC handlers
ipcMain.on('set-always-on-top', (event, enable) => {
  isAlwaysOnTop = Boolean(enable);
  if (isAlwaysOnTop) isOnDesktop = false;
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    if (isAlwaysOnTop) {
      overlayWindow.setAlwaysOnTop(true, 'screen-saver');
    } else {
      overlayWindow.setAlwaysOnTop(false);
    }
  }
});

ipcMain.on('set-on-desktop', (event, enable) => {
  isOnDesktop = Boolean(enable);
  if (isOnDesktop) isAlwaysOnTop = false;
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    if (isOnDesktop) {
      overlayWindow.setAlwaysOnTop(false);
    } else {
      overlayWindow.setAlwaysOnTop(true, 'screen-saver');
    }
  }
});

ipcMain.on('set-launch-at-login', (event, enable) => {
  try {
    registerStartupHelper(Boolean(enable));
  } catch (err) {
    console.warn('Failed to set login item settings:', err);
  }
});

ipcMain.handle('get-launch-at-login', () => {
  try {
    return app.getLoginItemSettings().openAtLogin;
  } catch {
    return true;
  }
});

ipcMain.on('set-auto-hide-fullscreen', (event, enable) => {
  isAutoHideFullscreen = Boolean(enable);
});

function createCompanionWindow() {
  if (companionWindow && !companionWindow.isDestroyed()) {
    companionWindow.show();
    companionWindow.focus();
    return;
  }

  const { width: screenW, height: screenH } = screen.getPrimaryDisplay().workAreaSize;
  const winW = Math.min(1240, Math.round(screenW * 0.85));
  const winH = Math.min(840, Math.round(screenH * 0.85));

  companionWindow = new BrowserWindow({
    width: winW,
    height: winH,
    minWidth: 960,
    minHeight: 640,
    title: 'HANGIFY™ Desktop Companion',
    icon: fs.existsSync(appIconPath) ? appIconPath : undefined,
    backgroundColor: '#FFFFFF',
    show: false,
    resizable: true,
    maximizable: true,
    fullscreenable: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });

  companionWindow.setMenu(null);

  companionWindow.on('maximize', () => {
    if (companionWindow && !companionWindow.isDestroyed()) {
      companionWindow.webContents.send('window-maximized-change', true);
    }
  });

  companionWindow.on('unmaximize', () => {
    if (companionWindow && !companionWindow.isDestroyed()) {
      companionWindow.webContents.send('window-maximized-change', false);
    }
  });

  loadHangifyView(companionWindow, { app: 'true' });

  companionWindow.on('closed', () => {
    debugLog('companionWindow closed event fired');
    companionWindow = null;
  });
  companionWindow.webContents.on('render-process-gone', (event, details) => {
    debugLog('companionWindow render-process-gone:', JSON.stringify(details));
  });

  companionWindow.once('ready-to-show', () => {
    const isStartupHidden = process.argv.includes('--hidden') || process.argv.includes('--startup') || process.argv.includes('--background');
    if (!isStartupHidden) {
      companionWindow.show();
    }
  });

  companionWindow.on('close', (event) => {
    // Hide rather than terminate process so hanging charm stays alive on desktop
    if (!app.isQuitting) {
      event.preventDefault();
      companionWindow.hide();
    }
  });
}

function createOverlayWindow() {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    // Honour the "Show charm on desktop" setting instead of forcing the window visible.
    if (!charmHiddenBySetting) overlayWindow.show();
    return;
  }

  const primary = screen.getPrimaryDisplay();
  const { width: screenW, height: screenH } = primary.bounds;

  // Always show the charm on launch so reinstalling or reopening Hangify immediately hangs it
  // on the desktop; the user can still hide it during the session from Appearance.
  const savedAtStart = getSavedCharmConfig();
  if (savedAtStart && savedAtStart.visible === false) {
    saveCharmConfig({ ...savedAtStart, visible: true });
  }
  const startHidden = false;
  charmHiddenBySetting = false;

  overlayWindow = new BrowserWindow({
    width: screenW,
    height: screenH,
    x: 0,
    y: 0,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    resizable: false,
    focusable: false,
    show: !startHidden,
    backgroundColor: '#00000000',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
      additionalArguments: ['--is-overlay'],
    },
  });

  overlayWindow.on('closed', () => {
    debugLog('overlayWindow closed event fired');
    overlayWindow = null;
  });
  overlayWindow.webContents.on('render-process-gone', (event, details) => {
    debugLog('overlayWindow render-process-gone:', JSON.stringify(details));
  });

  overlayWindow.setMenu(null);
  const shouldBeAlwaysOnTop = isAlwaysOnTop && !isOnDesktop;
  overlayWindow.setAlwaysOnTop(shouldBeAlwaysOnTop, shouldBeAlwaysOnTop ? 'screen-saver' : 'normal');
  overlayWindow.setIgnoreMouseEvents(true, { forward: true });

  // On every load (including live in-place updates), push saved charm config from disk
  overlayWindow.webContents.on('did-finish-load', () => {
    const saved = getSavedCharmConfig();
    if (saved && overlayWindow && !overlayWindow.isDestroyed()) {
      overlayWindow.webContents.send('desktop-charm-updated', saved);
    }
  });

  loadHangifyView(overlayWindow, { overlay: 'true', floating: 'true' });
}

function createTray() {
  if (tray) return;

  try {
    // Try public/ first, then dist/ as fallback
    let iconFile = appIconPath;
    if (!fs.existsSync(iconFile)) {
      iconFile = path.join(__dirname, '..', 'dist', 'app-icon.png');
    }

    let trayImage;
    if (fs.existsSync(iconFile)) {
      trayImage = nativeImage.createFromPath(iconFile).resize({ width: 16, height: 16 });
    } else {
      // Create a minimal 16x16 green icon from raw RGBA bytes as last resort
      trayImage = nativeImage.createFromBuffer(
        Buffer.from([
          // 16x16 PNG header + green pixel data (minimal valid PNG)
          ...Array(16 * 16).fill(0).flatMap(() => [144, 184, 0, 255])
        ].slice(0, 16 * 16 * 4))
      );
    }

    tray = new Tray(trayImage);
    tray.setToolTip('HANGIFY™ Desktop Companion');

    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Open Hangify Library (Ctrl+1)',
        click: () => createCompanionWindow(),
      },
      {
        label: 'Toggle Desktop Charm (Ctrl+Shift+O)',
        click: () => {
          if (overlayWindow && !overlayWindow.isDestroyed()) {
            if (overlayWindow.isVisible()) overlayWindow.hide();
            else overlayWindow.show();
          } else {
            createOverlayWindow();
          }
        },
      },
      { type: 'separator' },
      {
        label: 'Quit HANGIFY™',
        click: () => {
          app.isQuitting = true;
          app.quit();
        },
      },
    ]);

    tray.setContextMenu(contextMenu);
    tray.on('click', () => createCompanionWindow());
    tray.on('double-click', () => createCompanionWindow());
  } catch (err) {
    console.warn('Tray initialization skipped:', err);
  }
}

app.whenReady().then(() => {
  debugLog('app.whenReady() resolved successfully!');
  // Ensure default configuration exists on disk and register Windows startup
  ensureCharmConfigExists();
  registerStartupHelper(true);

  const distDir = path.join(__dirname, '..', 'dist');

  // Intercept and redirect root-relative file:// requests (e.g., file:///charms/... or file:///C:/charms/...)
  if (session.defaultSession && session.defaultSession.webRequest) {
    session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
      try {
        const rawUrl = details.url;
        const match = rawUrl.match(/^file:\/\/(?:\/[a-zA-Z]:)?\/(charms|connectors|ropes|Assets|assets|mediapipe)\/(.*)$/i);
        if (match) {
          const folder = match[1];
          const subpath = decodeURIComponent(match[2]);
          const targetFile = path.join(distDir, folder, subpath);
          if (fs.existsSync(targetFile)) {
            return callback({ redirectURL: url.pathToFileURL(targetFile).toString() });
          }
          // Charm artwork used to be stored twice, once under its category folder
          // (charms/Football/Messi.svg) and once flat (charms/Messi.svg); the copies were
          // identical and the category ones are no longer packaged. A charm saved by an older
          // build still asks for the two-part path, so fall back to the file by name.
          if (subpath.includes(path.sep) || subpath.includes('/')) {
            const flat = path.join(distDir, folder, path.basename(subpath));
            if (fs.existsSync(flat)) {
              return callback({ redirectURL: url.pathToFileURL(flat).toString() });
            }
          }
        }
      } catch (err) {
        // ignore and fallback
      }
      callback({});
    });
  }

  if (isLicenseActivatedLocally()) {
    createOverlayWindow();
  }
  createCompanionWindow();
  createTray();

  ipcMain.handle('get-activation-status', () => {
    const saved = getSavedLicense();
    const active = Boolean(saved && saved.deviceIdHash === getDeviceIdHash());
    return {
      activated: active,
      key: active && saved ? saved.key : null,
      error: saved && !active ? 'This copy was activated on a different PC. Please get your own free key from the Hangify website.' : '',
    };
  });

  ipcMain.handle('activate-license', async (event, rawKey) => {
    const key = String(rawKey || '').trim().toUpperCase();
    if (!key) {
      return { success: false, error: 'Please enter your activation key.' };
    }
    const deviceIdHash = getDeviceIdHash();
    try {
      const response = await fetch(`${LICENSE_API_BASE}?action=activate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, deviceId: deviceIdHash }),
      });
      const data = await response.json();
      if (!response.ok || !data || !data.success) {
        return {
          success: false,
          error: (data && data.error) || 'Invalid activation key. Please download Hangify from the official website.',
        };
      }
      saveLicense({
        key,
        email: data.email || '',
        deviceIdHash,
        activatedAt: new Date().toISOString(),
      });
      if (!overlayWindow || overlayWindow.isDestroyed()) {
        createOverlayWindow();
      } else {
        overlayWindow.show();
      }
      return { success: true, key };
    } catch (err) {
      debugLog('Activation request failed:', err && (err.message || err));
      return {
        success: false,
        error: 'Could not reach the Hangify activation server. Check your internet connection and try again.',
      };
    }
  });

  ipcMain.on('open-external', (event, targetUrl) => {
    try {
      if (typeof targetUrl === 'string' && /^https?:\/\//i.test(targetUrl)) {
        shell.openExternal(targetUrl);
      }
    } catch {}
  });

  globalShortcut.register('CommandOrControl+Shift+O', () => {
    if (overlayWindow && !overlayWindow.isDestroyed()) {
      if (overlayWindow.isVisible()) overlayWindow.hide();
      else overlayWindow.show();
    } else {
      createOverlayWindow();
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createCompanionWindow();
    }
  });
});

app.on('before-quit', () => {
  debugLog('app before-quit fired. isQuitting=', app.isQuitting);
  app.isQuitting = true;
});

app.on('will-quit', () => {
  debugLog('app will-quit fired.');
});

app.on('quit', (e, code) => {
  debugLog('app quit fired with exit code:', code);
});

app.on('window-all-closed', () => {
  debugLog('app window-all-closed fired.');
  // Keep process alive in notification tray like macOS / native Windows tray apps
});
