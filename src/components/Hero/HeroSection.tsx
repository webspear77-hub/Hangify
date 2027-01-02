import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Play, Check, Apple, Monitor, Tablet, Smartphone, Share, PlusSquare, MoreVertical, X } from 'lucide-react';
import { Hero3DScene } from './Hero3DScene';
import { sound } from '../../utils/sound';
import { Platform, downloadOrbitKeeps } from '../../utils/download';
import { LicenseDownloadModal } from '../Modals/LicenseDownloadModal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface HeroSectionProps {
  onOpenDemo?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenDemo }) => {
  const [downloadingPlatform, setDownloadingPlatform] = useState<Platform | null>(null);
  const [downloadedPlatform, setDownloadedPlatform] = useState<Platform | null>(null);
  const [showPlatformMenu, setShowPlatformMenu] = useState(false);
  const [showIpadModal, setShowIpadModal] = useState(false);
  const [showAndroidModal, setShowAndroidModal] = useState(false);
  const [licenseModalPlatform, setLicenseModalPlatform] = useState<Platform | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onOpenPwaGuide = (e: Event) => {
      const platform = (e as CustomEvent<{ platform?: 'android' | 'ios' }>).detail?.platform;
      if (platform === 'android') {
        setShowAndroidModal(true);
      } else {
        setShowIpadModal(true);
      }
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('hangify:open-pwa-install', onOpenPwaGuide);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('hangify:open-pwa-install', onOpenPwaGuide);
    };
  }, []);

  const handleIpadInstall = async () => {
    sound.playClick();
    setShowPlatformMenu(false);
    if (installPrompt) {
      await installPrompt.prompt();
      await installPrompt.userChoice.catch(() => undefined);
      setInstallPrompt(null);
      return;
    }
    setShowIpadModal(true);
  };

  const handleAndroidInstall = async () => {
    sound.playClick();
    setShowPlatformMenu(false);
    if (installPrompt) {
      await installPrompt.prompt();
      await installPrompt.userChoice.catch(() => undefined);
      setInstallPrompt(null);
      return;
    }
    setShowAndroidModal(true);
  };

  const handleDownload = (platform: Platform = 'windows') => {
    sound.playClick();
    setShowPlatformMenu(false);
    setDownloadingPlatform(null);
    setDownloadedPlatform(null);
    setLicenseModalPlatform(platform);
  };

  return (
    <section className="relative pt-28 pb-16 sm:pt-36 sm:pb-24 bg-white border-b border-neutral-200" style={{ overflow: 'visible' }}>
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-10 w-96 h-96 rounded-full bg-[#90B800]/10 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* LEFT COLUMN: Typography & CTAs */}
          <div className="lg:col-span-6 z-20 space-y-7 text-left">
            
            {/* Eyebrow */}
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-[1.5px] bg-[#90B800]" />
              <span className="text-xs sm:text-[13px] font-semibold tracking-[0.2em] uppercase text-[#7A9C00]">
                HANGIFY™ — OFFICIAL 3D DESKTOP CHARMS
              </span>
            </div>

            {/* Oversized Headline */}
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-[#111827] leading-[1.08] sm:leading-[1.05]">
              Bring a little <br />
              <span className="text-[#90B800] text-glow-orange">magic</span> to your <br />
              desktop<span className="text-[#90B800]">.</span>
            </h1>

            {/* Description */}
            <p className="text-base sm:text-lg text-[#4B5563] max-w-lg leading-relaxed font-normal">
              Hangify lets you hang beautiful 3D digital charms that gently swing on your screen with real-time rope physics. 160+ collectible charms and custom companions.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
              {/* Primary: Download for Windows */}
              <button
                onClick={() => handleDownload('windows')}
                disabled={downloadingPlatform === 'windows'}
                className="group relative px-6 sm:px-7 py-3.5 sm:py-4 rounded-full bg-[#90B800] hover:bg-[#7D9F00] text-white font-semibold text-sm sm:text-base flex items-center gap-2.5 sm:gap-3 transition-all duration-300 shadow-[0_10px_25px_-5px_rgba(144,184,0,0.4)] active:scale-95 disabled:opacity-80"
              >
                {/* Windows 11 4-square icon */}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M0 3.449L9.75 2.1v9.451H0m10.949-9.602L24 0v11.4H10.949M0 12.6h9.75v9.451L0 20.699M10.949 12.6H24V24l-13.051-1.8" />
                </svg>

                <span>
                  {downloadingPlatform === 'windows'
                    ? 'Preparing Windows...'
                    : downloadedPlatform === 'windows'
                    ? 'Download Started ✓'
                    : 'Download for Windows'}
                </span>

                {downloadedPlatform === 'windows' ? (
                  <Check size={18} className="text-white" />
                ) : (
                  <ArrowUpRight
                    size={18}
                    className="transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                  />
                )}
              </button>

              {/* Primary: Download for macOS */}
              <button
                onClick={() => handleDownload('mac')}
                disabled={downloadingPlatform === 'mac'}
                className="group relative px-6 sm:px-7 py-3.5 sm:py-4 rounded-full bg-neutral-900 hover:bg-black text-white font-semibold text-sm sm:text-base flex items-center gap-2.5 sm:gap-3 transition-all duration-300 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.3)] active:scale-95 disabled:opacity-80"
              >
                <Apple size={18} className="text-white" />

                <span>
                  {downloadingPlatform === 'mac'
                    ? 'Preparing macOS...'
                    : downloadedPlatform === 'mac'
                    ? 'Download Started ✓'
                    : 'Download for macOS'}
                </span>

                {downloadedPlatform === 'mac' ? (
                  <Check size={18} className="text-white" />
                ) : (
                  <ArrowUpRight
                    size={18}
                    className="transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                  />
                )}
              </button>

              {/* Primary: Download for iPad / iOS (.mobileconfig Web Clip) */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowPlatformMenu(false);
                  downloadOrbitKeeps({ platform: 'ios' });
                  setShowIpadModal(true);
                }}
                className="group relative px-6 sm:px-7 py-3.5 sm:py-4 rounded-full bg-white hover:bg-[#F7FAE8] border-2 border-[#90B800] text-[#111827] font-semibold text-sm sm:text-base flex items-center gap-2.5 sm:gap-3 transition-all duration-300 shadow-sm active:scale-95"
              >
                <Tablet size={18} className="text-[#7A9C00]" />
                <span>Download iPad / iOS</span>
                <ArrowUpRight
                  size={18}
                  className="text-[#7A9C00] transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </button>

              {/* Primary: Download Android APK */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowPlatformMenu(false);
                  downloadOrbitKeeps({ platform: 'android' });
                }}
                className="group relative px-6 sm:px-7 py-3.5 sm:py-4 rounded-full bg-white hover:bg-[#F7FAE8] border-2 border-[#90B800] text-[#111827] font-semibold text-sm sm:text-base flex items-center gap-2.5 sm:gap-3 transition-all duration-300 shadow-sm active:scale-95"
              >
                <Smartphone size={18} className="text-[#7A9C00]" />
                <span>Download Android (.apk)</span>
                <ArrowUpRight
                  size={18}
                  className="text-[#7A9C00] transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </button>

              {/* Secondary: Try the demo */}
              <button
                onClick={() => {
                  sound.playClick();
                  if (onOpenDemo) onOpenDemo();
                }}
                className="group px-5 sm:px-6 py-3.5 sm:py-4 rounded-full bg-white hover:bg-neutral-50 border border-neutral-300 hover:border-[#90B800] text-[#111827] font-medium text-sm sm:text-base flex items-center gap-2.5 sm:gap-3 transition-all duration-300 active:scale-95 shadow-sm"
              >
                <div className="w-6 h-6 rounded-full bg-[#90B800]/15 group-hover:bg-[#90B800]/25 flex items-center justify-center transition-colors">
                  <Play size={11} className="fill-[#90B800] text-[#90B800] translate-x-0.5 transition-colors" />
                </div>
                <span>Try the demo</span>
              </button>
            </div>

            {/* Sub-meta badge details */}
            <div className="relative flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-neutral-500 font-medium pt-1">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#90B800]" />
                Free download
              </span>
              <span>•</span>
              <span>Windows 10/11 & macOS 12+</span>
              <span>•</span>
              <span>Intel, AMD & Apple Silicon</span>
              <span>•</span>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowPlatformMenu((p) => !p);
                }}
                className="hover:text-[#90B800] transition-colors underline underline-offset-2 flex items-center gap-1 text-neutral-600 font-medium"
              >
                All versions
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  if (onOpenDemo) onOpenDemo();
                }}
                className="hover:text-black transition-colors underline underline-offset-2 text-neutral-600 font-medium"
              >
                Desktop Demo
              </button>

              {/* Platform Dropdown Menu */}
              {showPlatformMenu && (
                <div className="absolute top-8 left-20 z-40 bg-white border border-neutral-200 rounded-2xl p-2 shadow-2xl space-y-1 w-72 backdrop-blur-xl">
                  <button
                    onClick={() => handleDownload('windows-installer')}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-neutral-100 flex items-center gap-3 text-neutral-800 transition-colors text-xs font-semibold"
                  >
                    <Monitor size={15} className="text-[#90B800]" />
                    <div>
                      <div className="font-semibold text-neutral-900">Windows Installer (.exe)</div>
                      <div className="text-[10px] text-neutral-500">1-Click Setup executable (Recommended)</div>
                    </div>
                  </button>
                  <button
                    onClick={() => handleDownload('windows-portable')}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-neutral-100 flex items-center gap-3 text-neutral-800 transition-colors text-xs font-semibold"
                  >
                    <Monitor size={15} className="text-[#90B800]" />
                    <div>
                      <div className="font-semibold text-neutral-900">Windows Portable (.exe)</div>
                      <div className="text-[10px] text-neutral-500">Runs without installing — no admin rights</div>
                    </div>
                  </button>
                  <button
                    onClick={() => handleDownload('mac')}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-neutral-100 flex items-center gap-3 text-neutral-800 transition-colors text-xs font-semibold"
                  >
                    <Apple size={15} className="text-neutral-700" />
                    <div>
                      <div className="font-semibold text-neutral-900">macOS Disk Image (.dmg)</div>
                      <div className="text-[10px] text-neutral-500">Apple Silicon & Intel · drag to Applications</div>
                    </div>
                  </button>
                  <button
                    onClick={() => handleDownload('mac-zip')}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-neutral-100 flex items-center gap-3 text-neutral-800 transition-colors text-xs font-semibold"
                  >
                    <Apple size={15} className="text-neutral-400" />
                    <div>
                      <div className="font-semibold text-neutral-900">macOS App (.zip)</div>
                      <div className="text-[10px] text-neutral-500">Same build, for blocked networks</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setShowPlatformMenu(false);
                      downloadOrbitKeeps({ platform: 'ios' });
                      setShowIpadModal(true);
                    }}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-neutral-100 flex items-center gap-3 text-neutral-800 transition-colors text-xs font-semibold"
                  >
                    <Tablet size={15} className="text-[#7A9C00]" />
                    <div>
                      <div className="font-semibold text-neutral-900">iPad / iOS Profile (.mobileconfig)</div>
                      <div className="text-[10px] text-neutral-500">Direct download • Full-screen app icon</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={handleIpadInstall}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-neutral-100 flex items-center gap-3 text-neutral-800 transition-colors text-xs font-semibold"
                  >
                    <Tablet size={15} className="text-neutral-400" />
                    <div>
                      <div className="font-semibold text-neutral-900">iPad / iOS Web App (PWA)</div>
                      <div className="text-[10px] text-neutral-500">Safari → Share → Add to Home Screen</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setShowPlatformMenu(false);
                      downloadOrbitKeeps({ platform: 'android' });
                    }}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-neutral-100 flex items-center gap-3 text-neutral-800 transition-colors text-xs font-semibold"
                  >
                    <Smartphone size={15} className="text-[#7A9C00]" />
                    <div>
                      <div className="font-semibold text-neutral-900">Android App (.apk)</div>
                      <div className="text-[10px] text-neutral-500">Direct install • Floating charm overlay</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={handleAndroidInstall}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-neutral-100 flex items-center gap-3 text-neutral-800 transition-colors text-xs font-semibold"
                  >
                    <Smartphone size={15} className="text-neutral-400" />
                    <div>
                      <div className="font-semibold text-neutral-900">Android Web App (PWA)</div>
                      <div className="text-[10px] text-neutral-500">Chrome → ⋮ Menu → Install app</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Quick Hero Statistics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-neutral-200">
              <div>
                <div className="text-lg sm:text-xl font-bold text-[#111827] tracking-tight">161 Charms</div>
                <div className="text-[11px] text-neutral-500 font-medium">Curated designs</div>
              </div>
              <div>
                <div className="text-lg sm:text-xl font-bold text-[#111827] tracking-tight">40,000+</div>
                <div className="text-[11px] text-neutral-500 font-medium">Active screens</div>
              </div>
              <div>
                <div className="text-lg sm:text-xl font-bold text-[#111827] tracking-tight">Your Style</div>
                <div className="text-[11px] text-neutral-500 font-medium">Full customizer</div>
              </div>
              <div>
                <div className="text-lg sm:text-xl font-bold text-[#111827] tracking-tight">Light as Air</div>
                <div className="text-[11px] text-neutral-500 font-medium">&lt;15MB footprint</div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: 3D Scene with Mockup & Interactive Physics Charms */}
          <div className="lg:col-span-6 relative">
            <Hero3DScene onOpenDemo={onOpenDemo} />
          </div>

        </div>
      </div>

      {/* iPad / iOS Install Guide Modal */}
      {showIpadModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setShowIpadModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white border border-neutral-200 p-6 shadow-2xl space-y-5 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="./apple-touch-icon.png?v=2"
                  alt="Hangify"
                  className="w-12 h-12 rounded-2xl border border-neutral-200 shadow-sm"
                />
                <div>
                  <h3 className="text-lg font-extrabold text-[#111827]">Install Hangify on iPhone &amp; iPad</h3>
                  <p className="text-xs text-neutral-500">Direct Web Clip download — free, no App Store needed</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close install guide"
                onClick={() => setShowIpadModal(false)}
                className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <ol className="space-y-3 text-sm text-neutral-700">
              <li className="flex items-center gap-3 rounded-2xl bg-neutral-50 border border-neutral-200/80 p-3">
                <span className="w-8 h-8 rounded-full bg-[#90B800]/15 text-[#7A9C00] flex items-center justify-center shrink-0">
                  <Share size={16} />
                </span>
                <span>
                  In <strong>Safari</strong>, tap <strong>Allow</strong> when asked to download the Hangify profile.
                </span>
              </li>
              <li className="flex items-center gap-3 rounded-2xl bg-neutral-50 border border-neutral-200/80 p-3">
                <span className="w-8 h-8 rounded-full bg-[#90B800]/15 text-[#7A9C00] flex items-center justify-center shrink-0">
                  <PlusSquare size={16} />
                </span>
                <span>
                  Open <strong>Settings → Profile Downloaded</strong> (or General → VPN &amp; Device Management) and tap <strong>Install</strong>.
                </span>
              </li>
              <li className="flex items-center gap-3 rounded-2xl bg-neutral-50 border border-neutral-200/80 p-3">
                <span className="w-8 h-8 rounded-full bg-[#90B800]/15 text-[#7A9C00] flex items-center justify-center shrink-0">
                  <Check size={16} />
                </span>
                <span>
                  Enter your passcode to confirm — <strong>Hangify</strong> appears full-screen on your Home Screen. (Or use <strong>Share → Add to Home Screen</strong> in Safari.)
                </span>
              </li>
            </ol>

            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="/ios/Hangify-iOS.mobileconfig"
                className="flex-1 text-center px-4 py-3 rounded-full bg-[#90B800] hover:bg-[#7D9F00] text-white font-semibold text-sm transition-colors"
              >
                Download Profile
              </a>
              <button
                type="button"
                onClick={() => setShowIpadModal(false)}
                className="px-4 py-3 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-semibold text-sm transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Android Install Guide Modal */}
      {showAndroidModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setShowAndroidModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white border border-neutral-200 p-6 shadow-2xl space-y-5 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="./pwa-192x192.png?v=2"
                  alt="Hangify"
                  className="w-12 h-12 rounded-2xl border border-neutral-200 shadow-sm"
                />
                <div>
                  <h3 className="text-lg font-extrabold text-[#111827]">Install Hangify on Android</h3>
                  <p className="text-xs text-neutral-500">Takes 5 seconds in Chrome — free, no Play Store needed</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close Android install guide"
                onClick={() => setShowAndroidModal(false)}
                className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <ol className="space-y-3 text-sm text-neutral-700">
              <li className="flex items-center gap-3 rounded-2xl bg-neutral-50 border border-neutral-200/80 p-3">
                <span className="w-8 h-8 rounded-full bg-[#90B800]/15 text-[#7A9C00] flex items-center justify-center shrink-0">
                  <MoreVertical size={16} />
                </span>
                <span>
                  Open this page in <strong>Google Chrome</strong> and tap the <strong>⋮ Menu</strong> button at the top right.
                </span>
              </li>
              <li className="flex items-center gap-3 rounded-2xl bg-neutral-50 border border-neutral-200/80 p-3">
                <span className="w-8 h-8 rounded-full bg-[#90B800]/15 text-[#7A9C00] flex items-center justify-center shrink-0">
                  <PlusSquare size={16} />
                </span>
                <span>
                  Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>) and confirm <strong>Install</strong>.
                </span>
              </li>
            </ol>

            <p className="text-xs text-neutral-500">
              Hangify will open full-screen like a native app from your home screen. A native floating-overlay Play Store app is coming next after beta testing!
            </p>

            <div className="flex items-center gap-2 pt-1">
              <a
                href="./?app=true"
                className="flex-1 text-center px-4 py-3 rounded-full bg-[#90B800] hover:bg-[#7A9C00] text-white font-semibold text-sm transition-colors"
              >
                Open Hangify App Now
              </a>
              <button
                type="button"
                onClick={() => setShowAndroidModal(false)}
                className="px-4 py-3 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-semibold text-sm transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Website Free 1-PC Key & Download Modal */}
      <LicenseDownloadModal
        isOpen={licenseModalPlatform !== null}
        platform={licenseModalPlatform || 'windows'}
        onClose={() => setLicenseModalPlatform(null)}
      />
    </section>
  );
};
