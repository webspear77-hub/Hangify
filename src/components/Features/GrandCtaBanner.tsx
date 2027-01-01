import React from 'react';
import { ArrowUpRight, Laptop, Compass, Sparkles, Monitor, Apple } from 'lucide-react';
import { RealisticHangingCharm } from '../Physics/RealisticHangingCharm';
import { sound } from '../../utils/sound';
import { downloadOrbitKeeps } from '../../utils/download';

interface GrandCtaBannerProps {
  onOpenDemo?: () => void;
}

export const GrandCtaBanner: React.FC<GrandCtaBannerProps> = ({ onOpenDemo }) => {
  const handleScrollToCollections = (e: React.MouseEvent) => {
    e.preventDefault();
    sound.playClick();
    const el = document.getElementById('collections');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDownload = (platform: 'windows' | 'mac' = 'windows') => {
    downloadOrbitKeeps({ platform });
  };

  return (
    <section id="download" className="relative py-16 sm:py-24 bg-white px-4 sm:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        
        {/* ================= GRAND RADIANT LIME & YELLOW BANNER ================= */}
        <div className="relative rounded-[36px] bg-gradient-to-br from-[#90B800] via-[#A2CB00] to-[#BEE605] shadow-[0_35px_90px_rgba(144,184,0,0.32)] overflow-hidden p-8 sm:p-14 lg:p-20 text-[#182600] border border-[#DCF840]/60">
          
          {/* Concentric Animated Circular Ripple Wallpaper (Motion Graphics) */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none opacity-40 mix-blend-overlay"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <radialGradient id="ctaRippleGlow" cx="75%" cy="50%" r="65%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
                <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.10" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#ctaRippleGlow)" />
            <circle cx="75%" cy="50%" r="140" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity="0.30" />
            <circle cx="75%" cy="50%" r="240" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity="0.22" />
            <circle cx="75%" cy="50%" r="350" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity="0.16" />
            <circle cx="75%" cy="50%" r="480" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity="0.10" />
            <circle cx="75%" cy="50%" r="620" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity="0.05" />
          </svg>

          {/* Hanging Charm Rig on the Right (Desktop & Tablet: zero text overlap) */}
          <div className="hidden sm:block absolute right-10 md:right-20 lg:right-32 top-0 w-48 sm:w-56 h-full z-20 pointer-events-auto">
            <RealisticHangingCharm
              charmId="evil-eye"
              ropeStyle="thread"
              ropeLength={95}
              scale={1.45}
              initialSwing={12}
              className="w-full h-full"
            />
          </div>

          {/* Mobile: Compact Hanging Charm tucked cleanly at top-right ABOVE text */}
          <div className="sm:hidden relative w-full h-36 -mt-8 mb-2 flex justify-center pointer-events-auto">
            <div className="w-36 h-36">
              <RealisticHangingCharm
                charmId="evil-eye"
                ropeStyle="thread"
                ropeLength={48}
                scale={0.95}
                initialSwing={12}
                className="w-full h-full"
              />
            </div>
          </div>

          {/* Left Content Area */}
          <div className="relative z-20 max-w-2xl space-y-6 sm:space-y-7">
            
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-2">
              <span className="w-5 h-[2px] bg-[#182600]" />
              <span className="text-[11px] sm:text-xs font-bold tracking-[0.2em] uppercase text-[#233700]">
                ONE LITTLE DOWNLOAD. A LITTLE MORE YOU.
              </span>
            </div>

            {/* Headline */}
            <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-[68px] font-extrabold tracking-tight text-[#182600] leading-[1.04]">
              Your desktop deserves <br className="hidden sm:block" />
              more personality<span className="text-white">.</span>
            </h2>

            {/* Interactive Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-3">
              <button
                onClick={() => handleDownload('windows')}
                className="group px-6 py-3.5 rounded-2xl bg-[#182600] hover:bg-black text-white text-sm sm:text-base font-bold shadow-2xl flex items-center gap-2.5 transition-all hover:scale-[1.02] hover:shadow-[0_15px_30px_rgba(0,0,0,0.4)] active:scale-95"
              >
                <Monitor size={17} className="text-[#E1E100]" />
                <span>Windows (x64)</span>
                <ArrowUpRight
                  size={15}
                  className="transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </button>

              <button
                onClick={() => handleDownload('mac')}
                className="group px-6 py-3.5 rounded-2xl bg-[#182600] hover:bg-black text-white text-sm sm:text-base font-bold shadow-2xl flex items-center gap-2.5 transition-all hover:scale-[1.02] hover:shadow-[0_15px_30px_rgba(0,0,0,0.4)] active:scale-95"
              >
                <Apple size={17} className="text-[#E1E100]" />
                <span>macOS</span>
                <ArrowUpRight
                  size={15}
                  className="transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  if (onOpenDemo) onOpenDemo();
                }}
                className="group inline-flex items-center gap-2 text-sm sm:text-base font-bold text-[#182600] hover:text-black transition-colors px-2 py-2"
              >
                <span>Try Desktop Demo</span>
                <ArrowUpRight
                  size={16}
                  className="transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </button>
            </div>

            {/* Footnote details */}
            <div className="pt-4 text-xs font-semibold text-[#283C00]/90 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>Free download</span>
              <span>•</span>
              <span>Windows 10/11, macOS 12+, iPad/iOS &amp; Android</span>
              <span>•</span>
              <span>Apple Silicon, Intel, ARM64 &amp; PWA</span>
              <span>•</span>
              <a
                href="#help"
                onClick={(e) => {
                  e.preventDefault();
                  sound.playClick();
                }}
                className="underline hover:text-black transition-colors"
              >
                Install guide
              </a>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
