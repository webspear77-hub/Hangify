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

const { app, BrowserWindow, Tray, Menu, ipcMain, screen, globalShortcut, session, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const url = require('url');

process.on('uncaughtException', (err) => {
  try {
    fs.appendFileSync(path.join(__dirname, 'crash.log'), `[${new Date().toISOString()}] Uncaught Exception: ${err.stack || err}\n`);
  } catch {}
});
process.on('unhandledRejection', (reason) => {
  try {
    fs.appendFileSync(path.join(__dirname, 'crash.log'), `[${new Date().toISOString()}] Unhandled Rejection: ${reason && (reason.stack || reason)}\n`);
  } catch {}
});

let companionWindow = null;
let overlayWindow = null;
let tray = null;

let isAlwaysOnTop = true;
let isOnDesktop = false;
let isAutoHideFullscreen = true;

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
const appIconPath = path.join(__dirname, '..', 'public', 'app-icon.png');

// Ensure single running instance
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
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

// Persistent Desktop Charm Configuration on Disk
const CHARM_CONFIG_FILE = path.join(app.getPath('userData'), 'desktop-charm-config.json');

function saveCharmConfig(config) {
  try {
    if (!config) return;
    const dir = path.dirname(CHARM_CONFIG_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(CHARM_CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Failed to save charm config to disk:', err);
  }
}

function getSavedCharmConfig() {
  try {
    if (fs.existsSync(CHARM_CONFIG_FILE)) {
      const data = fs.readFileSync(CHARM_CONFIG_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.warn('Failed to read saved charm config from disk:', err);
  }
  return null;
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
  }
});

ipcMain.handle('get-initial-charm-config', () => {
  return getSavedCharmConfig();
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
    app.setLoginItemSettings({
      openAtLogin: Boolean(enable),
      path: process.execPath,
      args: ['--hidden'],
    });
  } catch (err) {
    console.warn('Failed to set login item settings:', err);
  }
});

ipcMain.handle('get-launch-at-login', () => {
  try {
    return app.getLoginItemSettings().openAtLogin;
  } catch {
    return false;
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

  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    companionWindow.loadURL(`${process.env.VITE_DEV_SERVER_URL}?app=true`);
  } else {
    const indexPath = path.join(__dirname, '..', 'dist', 'index.html');
    if (fs.existsSync(indexPath)) {
      companionWindow.loadFile(indexPath, { query: { app: 'true' } });
    } else {
      companionWindow.loadURL('http://localhost:5173/?app=true');
    }
  }

  companionWindow.once('ready-to-show', () => {
    const isStartupHidden = process.argv.includes('--hidden');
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
    overlayWindow.show();
    return;
  }

  const primary = screen.getPrimaryDisplay();
  const { width: screenW, height: screenH } = primary.bounds;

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
    backgroundColor: '#00000000',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
      additionalArguments: ['--is-overlay'],
    },
  });

  overlayWindow.setMenu(null);
  const shouldBeAlwaysOnTop = isAlwaysOnTop && !isOnDesktop;
  overlayWindow.setAlwaysOnTop(shouldBeAlwaysOnTop, shouldBeAlwaysOnTop ? 'screen-saver' : 'normal');
  overlayWindow.setIgnoreMouseEvents(true, { forward: true });

  // On load, send any previously saved charm configuration from disk immediately
  overlayWindow.webContents.once('did-finish-load', () => {
    const saved = getSavedCharmConfig();
    if (saved && overlayWindow && !overlayWindow.isDestroyed()) {
      overlayWindow.webContents.send('desktop-charm-updated', saved);
    }
  });

  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    overlayWindow.loadURL(`${process.env.VITE_DEV_SERVER_URL}?overlay=true&floating=true`);
  } else {
    const indexPath = path.join(__dirname, '..', 'dist', 'index.html');
    if (fs.existsSync(indexPath)) {
      overlayWindow.loadFile(indexPath, { query: { overlay: 'true', floating: 'true' } });
    } else {
      overlayWindow.loadURL('http://localhost:5173/?overlay=true&floating=true');
    }
  }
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
  // Automatically register Windows Startup (Run at login) by default so charms appear on PC power on
  try {
    const loginItem = app.getLoginItemSettings();
    if (!loginItem.openAtLogin) {
      app.setLoginItemSettings({
        openAtLogin: true,
        path: process.execPath,
        args: ['--hidden'],
      });
    }
  } catch (err) {
    console.warn('Auto-launch at login registration note:', err);
  }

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
        }
      } catch (err) {
        // ignore and fallback
      }
      callback({});
    });
  }

  createOverlayWindow();
  createCompanionWindow();
  createTray();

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
  app.isQuitting = true;
});

app.on('window-all-closed', () => {
  // Keep process alive in notification tray like macOS / native Windows tray apps
});
