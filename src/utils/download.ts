import confetti from 'canvas-confetti';
import { sound } from './sound';
import { trackSoftwareDownload } from './analytics';

export type Platform =
  | 'windows'
  | 'windows-installer'
  | 'windows-portable'
  | 'windows-arm64'
  | 'mac'
  | 'mac-zip';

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
  windowsInstaller: '/downloads/Hangify-win-x64-Setup.exe',
  // Windows ARM64 Setup Executable
  windowsArm64: '/downloads/Hangify-win-x64-Setup.exe',
  // macOS disk image, built on a GitHub macOS runner (Apple Silicon & Intel in one file).
  // "latest/download" keeps working for every future release, as long as the file keeps
  // its name in GitHub Releases (see .github/workflows/macos-release.yml).
  mac: 'https://github.com/webspear77-hub/Hangify/releases/latest/download/Hangify-macOS.dmg',
  // Same build as a plain archive, for people whose network blocks GitHub
  macZip: 'https://github.com/webspear77-hub/Hangify/releases/latest/download/Hangify-macOS.zip',
  // Portable version
  windowsPortable: '/downloads/Hangify-win-x64-Setup.exe',
  // Releases page
  releases: '/#download',
};

export const downloadOrbitKeeps = (options?: DownloadOptions) => {
  const platform = options?.platform || 'windows';
  sound.playChime();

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
      filename = 'Hangify-macOS.dmg';
      break;
    case 'mac-zip':
      url = OFFICIAL_DOWNLOADS.macZip;
      filename = 'Hangify-macOS.zip';
      break;
    default:
      url = OFFICIAL_DOWNLOADS.windowsInstaller;
      filename = 'Hangify-win-x64-Setup.exe';
  }

  // Track download in Hangify Analytics with the file actually handed out
  trackSoftwareDownload(platform, filename);

  // Trigger background download without navigating the page or opening a broken tab.
  // The macOS build lives on GitHub Releases (another origin), so it opens in a new tab:
  // a cross-origin link ignores the download attribute and would otherwise leave the
  // visitor sitting on a GitHub page instead of the site.
  const external = /^https?:\/\//i.test(url) && !url.startsWith(window.location.origin);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  if (external) {
    link.target = '_blank';
    link.rel = 'noopener';
  }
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
