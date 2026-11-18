import confetti from 'canvas-confetti';
import { sound } from './sound';
import { trackSoftwareDownload } from './analytics';

export type Platform =
  | 'windows'
  | 'windows-installer'
  | 'windows-portable'
  | 'windows-arm64'
  | 'mac';

export interface DownloadOptions {
  platform?: Platform;
  onSuccess?: () => void;
}

/**
 * ORBITKEEPS™ Official Download Endpoints
 *
 * Direct standalone Windows Setup executable (.exe) built and served directly from our site.
 * No ZIP extraction needed — users download OrbitKeeps-win-x64-Setup.exe and run it directly.
 */
export const OFFICIAL_DOWNLOADS = {
  // Direct 1-Click Native Windows x64 Setup Executable (.exe)
  windowsInstaller: '/downloads/OrbitKeeps-win-x64-Setup.exe',
  // Windows ARM64 Setup Executable
  windowsArm64: '/downloads/OrbitKeeps-win-x64-Setup.exe',
  // macOS (coming soon)
  mac: '/downloads/OrbitKeeps-win-x64-Setup.exe',
  // Portable version
  windowsPortable: '/downloads/OrbitKeeps-win-x64-Setup.exe',
  // Releases page
  releases: '/#download',
};

export const downloadOrbitKeeps = (options?: DownloadOptions) => {
  const platform = options?.platform || 'windows';
  sound.playChime();

  // Track download in Hangify Analytics
  trackSoftwareDownload(platform, 'Hangify-win-x64-Setup.exe');

  // Fire celebratory confetti
  confetti({
    particleCount: 70,
    spread: 60,
    origin: { y: 0.7 },
    colors: ['#90B800', '#E1E100', '#A3CF00', '#FFFFFF'],
  });

  let url: string;
  let filename: string;

  switch (platform) {
    case 'windows':
    case 'windows-installer':
    case 'windows-portable':
    case 'windows-arm64':
      url = OFFICIAL_DOWNLOADS.windowsInstaller;
      filename = 'Hangify-win-x64-Setup.exe';
      break;
    case 'mac':
      url = OFFICIAL_DOWNLOADS.mac;
      filename = 'Hangify-win-x64-Setup.exe';
      break;
    default:
      url = OFFICIAL_DOWNLOADS.windowsInstaller;
      filename = 'Hangify-win-x64-Setup.exe';
  }

  // Trigger background download without navigating the page or opening a broken tab
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();

  setTimeout(() => {
    if (document.body.contains(link)) {
      document.body.removeChild(link);
    }
  }, 500);

  if (options?.onSuccess) {
    options.onSuccess();
  }
};

export const downloadHangify = downloadOrbitKeeps;
