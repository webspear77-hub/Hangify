import React, { useState } from 'react';
import { ArrowUpRight, PenTool, Layers, ArrowRight } from 'lucide-react';
import { RealisticHangingCharm } from '../Physics/RealisticHangingCharm';
import { sound } from '../../utils/sound';

interface FeatureCardsProps {
  onOpenCustomModal?: () => void;
  onOpenDemo?: () => void;
}

export const FeatureCards: React.FC<FeatureCardsProps> = ({
  onOpenCustomModal,
}) => {
  const [card1Key, setCard1Key] = useState(0);

  const triggerCard1Swing = () => {
    sound.playNudge();
    setCard1Key((prev) => prev + 1);
  };

  const scrollToCollections = () => {
    sound.playClick();
    document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="features" className="relative py-20 sm:py-28 bg-white border-b border-neutral-200 overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-1/2 left-1/3 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[#90B800]/5 blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        {/* 3-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          
          {/* ================= CARD ONE: Natural Physics ================= */}
          <div className="group relative rounded-3xl bg-white border border-neutral-200 hover:border-[#90B800] transition-all duration-500 overflow-hidden flex flex-col justify-between shadow-md hover:shadow-xl">
            {/* Top Visual Area: Real 3D Lemon & Chillies with Hanging Rope */}
            <div className="relative h-72 sm:h-80 w-full overflow-hidden bg-gradient-to-b from-[#F7F9F2] to-white rounded-t-3xl flex items-center justify-center">
              <div className="absolute inset-0 bg-radial from-[#90B800]/10 via-transparent to-transparent pointer-events-none" />

              <div className="w-full h-full relative">
                <RealisticHangingCharm
                  key={card1Key}
                  charmId="lemon-chillies"
                  ropeLength={95}
                  ropeStyle="thread"
                  ropeWidth={1.2}
                  initialSwing={24}
                  scale={1.0}
                  className="w-full h-full"
                />
              </div>

              <div className="absolute top-4 right-4 text-[10px] text-neutral-600 bg-white/80 border border-neutral-200 px-2.5 py-1 rounded-full pointer-events-none shadow-sm">
                Interactive Rope
              </div>
            </div>

            {/* Bottom Content Area */}
            <div className="p-7 sm:p-8 border-t border-neutral-100 flex-1 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="text-[#90B800]">
                  <ArrowUpRight size={20} />
                </div>

                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
                  Natural physics<span className="text-[#90B800]">.</span>
                </h3>

                <p className="text-sm text-[#4B5563] leading-relaxed font-normal">
                  Weight, momentum, and a response when you nudge it. Real-time rope physics.
                </p>
              </div>

              <div>
                <button
                  onClick={triggerCard1Swing}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-900 hover:text-[#90B800] transition-colors group/btn"
                >
                  <span>See it move</span>
                  <ArrowUpRight size={16} className="text-[#90B800] transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                </button>
              </div>
            </div>
          </div>

          {/* ================= CARD TWO: Create a Charm ================= */}
          <div className="group relative rounded-3xl bg-white border border-neutral-200 hover:border-[#90B800] transition-all duration-500 overflow-hidden flex flex-col justify-between shadow-md hover:shadow-xl">
            {/* Top Visual Area */}
            <div className="relative h-72 sm:h-80 w-full overflow-hidden bg-gradient-to-b from-[#F7F9F2] to-white rounded-t-3xl flex items-center justify-between px-6 sm:px-8">
              
              {/* Left: Cutout Artwork on Checkered Grid */}
              <div className="relative flex flex-col items-center z-10">
                <div
                  className="w-28 sm:w-32 h-36 sm:h-40 rounded-xl overflow-hidden border border-neutral-300 shadow-lg p-2 flex items-center justify-center transform -rotate-6 hover:rotate-0 transition-all duration-300"
                  style={{
                    background: 'repeating-conic-gradient(#f0f0ea 0 25%, #e2e2da 0 50%) 0 / 16px 16px',
                  }}
                >
                  <img
                    src="/charms/karuppu.svg"
                    alt="Karuppu statue artwork"
                    className="w-full h-full object-contain filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.25)]"
                  />
                </div>
              </div>

              {/* Center: Transformation Flow Arrow */}
              <div className="text-[#90B800] flex items-center justify-center z-10">
                <ArrowRight size={22} className="stroke-[2.5]" />
              </div>

              {/* Right: Actual 3D Hanging Figurine */}
              <div className="flex-1 h-full relative overflow-visible flex justify-center">
                <RealisticHangingCharm
                  charmId="bronze-warrior"
                  ropeLength={88}
                  ropeStyle="thread"
                  ropeWidth={1.2}
                  initialSwing={0}
                  scale={0.92}
                  className="w-full h-full"
                />
              </div>
            </div>

            {/* Bottom Content Area */}
            <div className="p-7 sm:p-8 border-t border-neutral-100 flex-1 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="text-[#90B800]">
                  <PenTool size={20} />
                </div>

                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
                  Create a charm<span className="text-[#90B800]">.</span>
                </h3>

                <p className="text-sm text-[#4B5563] leading-relaxed font-normal">
                  Photos, art, logos, inside jokes, and memories — made into something you can keep close.
                </p>
              </div>

              <div>
                <button
                  onClick={() => {
                    sound.playClick();
                    if (onOpenCustomModal) onOpenCustomModal();
                  }}
                  className="group/pill px-6 py-3 rounded-full bg-[#90B800] hover:bg-[#7D9F00] text-white font-semibold text-xs sm:text-sm flex items-center gap-2.5 transition-all duration-300 shadow-md active:scale-95"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M0 3.449L9.75 2.1v9.451H0m10.949-9.602L24 0v11.4H10.949M0 12.6h9.75v9.451L0 20.699M10.949 12.6H24V24l-13.051-1.8" />
                  </svg>
                  <span>Create your own</span>
                  <ArrowUpRight size={14} className="transform group-hover/pill:translate-x-0.5 group-hover/pill:-translate-y-0.5 transition-transform" />
                </button>
              </div>
            </div>
          </div>

          {/* ================= CARD THREE: A World to Collect ================= */}
          <div className="group relative rounded-3xl bg-white border border-neutral-200 hover:border-[#90B800] transition-all duration-500 overflow-hidden flex flex-col justify-between shadow-md hover:shadow-xl">
            {/* Top Visual Area */}
            <div className="relative h-72 sm:h-80 w-full overflow-hidden bg-gradient-to-b from-[#F7F9F2] to-white rounded-t-3xl flex items-start justify-between px-3 sm:px-6 pt-0">
              
              {/* 1. Blue Glass Evil Eye */}
              <div className="flex-1 h-full relative overflow-visible flex justify-center">
                <RealisticHangingCharm
                  charmId="evil-eye"
                  ropeLength={92}
                  ropeStyle="thread"
                  ropeWidth={1.2}
                  initialSwing={-8}
                  scale={0.88}
                  className="w-full h-full"
                />
              </div>

              {/* 2. Original Upside-Down Spider-Man */}
              <div className="flex-1 h-full relative overflow-visible flex justify-center">
                <RealisticHangingCharm
                  charmId="spiderman-card3"
                  ropeLength={105}
                  ropeStyle="thread"
                  ropeWidth={1.2}
                  initialSwing={0}
                  scale={0.92}
                  className="w-full h-full"
                />
              </div>

              {/* 3. Embossed Ganesha Gold Medallion */}
              <div className="flex-1 h-full relative overflow-visible flex justify-center">
                <RealisticHangingCharm
                  charmId="ganesha-medallion"
                  ropeLength={92}
                  ropeStyle="thread"
                  ropeWidth={1.2}
                  initialSwing={8}
                  scale={0.88}
                  className="w-full h-full"
                />
              </div>

              <div className="absolute top-4 right-4 text-[10px] text-neutral-600 bg-white/80 border border-neutral-200 px-2.5 py-1 rounded-full pointer-events-none z-30 shadow-sm">
                3 Ropes
              </div>
            </div>

            {/* Bottom Content Area */}
            <div className="p-7 sm:p-8 border-t border-neutral-100 flex-1 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="text-[#90B800]">
                  <Layers size={20} />
                </div>

                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
                  A world to collect<span className="text-[#90B800]">.</span>
                </h3>

                <p className="text-sm text-[#4B5563] leading-relaxed font-normal">
                  Lucky charms, favourite characters, and symbols that say something about you.
                </p>
              </div>

              <div>
                <button
                  onClick={scrollToCollections}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-900 hover:text-[#90B800] transition-colors group/btn"
                >
                  <span>Explore collections</span>
                  <ArrowUpRight size={16} className="text-[#90B800] transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
