import confetti from 'canvas-confetti';
import { sound } from './sound';
import { trackSoftwareDownload } from './analytics';

export type Platform =
  | 'windows'
  | 'windows-installer'
  | 'windows-portable'
  | 'windows-arm64'
  | 'mac'
  | 'mac-zip'
  | 'android'
  | 'ios';

export interface DownloadOptions {
  platform?: Platform;
  onSuccess?: () => void;
}

/**
 * HANGIFY™ Official Download Endpoints
 *
 * The Windows installers are served by this site itself (/downloads/…), the macOS build by
 * GitHub Releases. Why the split: on real visitor networks a GitHub Release asset can crawl at
 * 9.6 KB/s while this host serves files at 285 KB/s, and a 359 MB download then reads as
 * "6 days left". Same-origin also means the download attribute works — the click starts the file
 * quietly instead of leaving the visitor on a blank tab — and Apache sends Accept-Ranges, so
 * pausing and resuming works. The files keep their names every release, so nothing here needs
 * editing: windows-release.yml builds them and FTPs them straight into public_html/downloads/,
 * and .htaccess answers a missing one with a real 404 instead of the home page.
 */
const SITE_DOWNLOADS = '/downloads';
const RELEASES = 'https://github.com/webspear77-hub/Hangify/releases/latest/download';

export const OFFICIAL_DOWNLOADS = {
  // Direct 1-Click Native Windows x64 Setup Executable (.exe)
  windowsInstaller: `${SITE_DOWNLOADS}/Hangify-win-x64-Setup.exe`,
  // Same x64 installer on Windows ARM64 machines: Windows runs x64 apps through its
  // built-in emulator, so one file covers both. A native arm64 build is a workflow input.
  windowsArm64: `${SITE_DOWNLOADS}/Hangify-win-x64-Setup.exe`,
  // The identical files on GitHub Releases, kept as the mirror: the Release always holds a
  // copy, so if the hosting ever fails or a file is mid-upload these still serve. Also what
  // version.json falls back to, and what to check a build against.
  windowsMirror: `${RELEASES}/Hangify-win-x64-Setup.exe`,
  windowsPortableMirror: `${RELEASES}/Hangify-win-x64-Portable.exe`,
  // macOS disk image, built on a GitHub macOS runner (Apple Silicon & Intel in one file).
  // "latest/download" keeps working for every future release, as long as the file keeps
  // its name in GitHub Releases (see .github/workflows/macos-release.yml).
  mac: 'https://github.com/webspear77-hub/Hangify/releases/latest/download/Hangify-macOS.dmg',
  // Same build as a plain archive, for people whose network blocks GitHub
  macZip: 'https://github.com/webspear77-hub/Hangify/releases/latest/download/Hangify-macOS.zip',
  // Runs without installing anything (no administrator rights, leaves nothing behind)
  windowsPortable: `${SITE_DOWNLOADS}/Hangify-win-x64-Portable.exe`,
  // Native Android APK with floating charm overlay (served from Hostinger /downloads/android/,
  // falling back automatically to the GitHub Releases mirror if missing or mid-upload)
  androidApk: `${SITE_DOWNLOADS}/android/Hangify-Android.apk`,
  androidApkMirror: `${RELEASES}/Hangify-Android.apk`,
  // Direct Apple Configuration Profile (Web Clip) for iPhone & iPad full-screen Home Screen install
  iosProfile: '/ios/Hangify-iOS.mobileconfig',
  // Releases page
  releases: '/#download',
};

const triggerDownloadUrl = (url: string, filename: string) => {
  const external = /^https?:\/\//i.test(url) && !url.startsWith(window.location.origin);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  if (external) {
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
  let fallbackUrl: string | null = null;
  let filename: string;

  switch (platform) {
    case 'windows':
    case 'windows-installer':
    case 'windows-arm64':
      url = OFFICIAL_DOWNLOADS.windowsInstaller;
      fallbackUrl = OFFICIAL_DOWNLOADS.windowsMirror;
      filename = 'Hangify-win-x64-Setup.exe';
      break;
    case 'windows-portable':
      url = OFFICIAL_DOWNLOADS.windowsPortable;
      fallbackUrl = OFFICIAL_DOWNLOADS.windowsPortableMirror;
      filename = 'Hangify-win-x64-Portable.exe';
      break;
    case 'mac':
      url = OFFICIAL_DOWNLOADS.mac;
      filename = 'Hangify-macOS.dmg';
      break;
    case 'mac-zip':
      url = OFFICIAL_DOWNLOADS.macZip;
      filename = 'Hangify-macOS.zip';
      break;
    case 'android':
      url = OFFICIAL_DOWNLOADS.androidApk;
      fallbackUrl = OFFICIAL_DOWNLOADS.androidApkMirror;
      filename = 'Hangify-Android.apk';
      break;
    case 'ios':
      trackSoftwareDownload('ios', 'Hangify-iOS.mobileconfig');
      // Navigate directly without `download` attribute so iOS/iPadOS Safari opens the native
      // Configuration Profile ("Profile Downloaded") installer prompt instead of saving to Files.
      window.location.href = OFFICIAL_DOWNLOADS.iosProfile;
      if (options?.onSuccess) {
        options.onSuccess();
      }
      return;
    default:
      url = OFFICIAL_DOWNLOADS.windowsInstaller;
      fallbackUrl = OFFICIAL_DOWNLOADS.windowsMirror;
      filename = 'Hangify-win-x64-Setup.exe';
  }

  // Track download in Hangify Analytics with the file actually handed out
  trackSoftwareDownload(platform, filename);

  // Prefer the fast same-origin /downloads/ copy on Hostinger when it exists.
  // If the hosting folder is missing or mid-deploy (404), fall back straight to
  // the GitHub Releases mirror so visitors never see "File wasn't available on site".
  if (fallbackUrl) {
    const mirror = fallbackUrl;
    fetch(url, { method: 'HEAD', cache: 'no-store' })
      .then((res) => {
        triggerDownloadUrl(res.ok ? url : mirror, filename);
      })
      .catch(() => {
        triggerDownloadUrl(mirror, filename);
      })
      .finally(() => {
        if (options?.onSuccess) {
          options.onSuccess();
        }
      });
    return;
  }

  triggerDownloadUrl(url, filename);

  if (options?.onSuccess) {
    options.onSuccess();
  }
};

export const downloadHangify = downloadOrbitKeeps;
