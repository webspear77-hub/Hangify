import React, { useState } from 'react';
import { ArrowUpRight, Play, Check, Download, Apple, Monitor } from 'lucide-react';
import { Hero3DScene } from './Hero3DScene';
import { sound } from '../../utils/sound';
import { downloadOrbitKeeps, Platform } from '../../utils/download';

interface HeroSectionProps {
  onOpenDemo?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenDemo }) => {
  const [downloadingPlatform, setDownloadingPlatform] = useState<Platform | null>(null);
  const [downloadedPlatform, setDownloadedPlatform] = useState<Platform | null>(null);
  const [showPlatformMenu, setShowPlatformMenu] = useState(false);

  const handleDownload = (platform: Platform = 'windows') => {
    setDownloadingPlatform(platform);
    setShowPlatformMenu(false);

    downloadOrbitKeeps({
      platform,
      onSuccess: () => {
        setTimeout(() => {
          setDownloadingPlatform(null);
          setDownloadedPlatform(platform);
          setTimeout(() => setDownloadedPlatform(null), 4500);
        }, 800);
      },
    });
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
    </section>
  );
};
