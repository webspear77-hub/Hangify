//
//  electron/preload.cjs
//  ORBITKEEPS™ Desktop Preload Bridge
//

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('orbitkeepsNative', {
  isNative: true,
  isOverlay: process.argv.includes('--is-overlay'),
  platform: process.platform,
  version: '2.4.1',

  // Mouse event forward / click-through toggle
  setIgnoreMouseEvents: (ignore, options) => {
    ipcRenderer.send('set-ignore-mouse-events', ignore, options);
  },

  // Notify overlay window that charm selection has changed
  updateDesktopCharm: (config) => {
    ipcRenderer.send('update-desktop-charm', config);
  },

  // Get initial saved charm configuration on startup across PC reboots
  getInitialCharmConfig: () => {
    return ipcRenderer.invoke('get-initial-charm-config');
  },

  // Listen in overlay window for charm updates from companion window
  onDesktopCharmUpdated: (callback) => {
    ipcRenderer.on('desktop-charm-updated', (event, config) => {
      callback(config);
    });
  },

  // Toggle overlay visibility
  toggleOverlay: (show) => {
    ipcRenderer.send('toggle-overlay', show);
  },

  // Behaviour settings IPC bridge
  setAlwaysOnTop: (enable) => {
    ipcRenderer.send('set-always-on-top', enable);
  },

  setOnDesktop: (enable) => {
    ipcRenderer.send('set-on-desktop', enable);
  },

  setLaunchAtLogin: (enable) => {
    ipcRenderer.send('set-launch-at-login', enable);
  },

  getLaunchAtLogin: () => {
    return ipcRenderer.invoke('get-launch-at-login');
  },

  setAutoHideFullscreen: (enable) => {
    ipcRenderer.send('set-auto-hide-fullscreen', enable);
  },

  // Window controls for companion
  closeCompanionWindow: () => {
    ipcRenderer.send('close-companion');
  },

  minimizeCompanionWindow: () => {
    ipcRenderer.send('minimize-companion');
  },

  maximizeCompanionWindow: () => {
    ipcRenderer.send('maximize-companion');
  },

  isMaximized: () => {
    return ipcRenderer.invoke('is-companion-maximized');
  },

  onMaximizedChange: (callback) => {
    ipcRenderer.on('window-maximized-change', (event, isMaximized) => {
      callback(isMaximized);
    });
  },

  // 1-PC website activation key bridge
  getActivationStatus: () => {
    return ipcRenderer.invoke('get-activation-status');
  },

  activateLicense: (key) => {
    return ipcRenderer.invoke('activate-license', key);
  },

  openExternal: (url) => {
    ipcRenderer.send('open-external', url);
  },

  // In-place live update (reloads latest charms & UI from hangify.co.in inside the existing app)
  refreshLiveApp: () => {
    return ipcRenderer.invoke('refresh-live-app');
  },
});
