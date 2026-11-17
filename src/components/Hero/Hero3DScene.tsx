import React from 'react';
import { RealisticHangingCharm } from '../Physics/RealisticHangingCharm';
import { Sparkles } from 'lucide-react';

interface Hero3DSceneProps {
  onOpenDemo?: () => void;
}

export const Hero3DScene: React.FC<Hero3DSceneProps> = ({ onOpenDemo }) => {
  return (
    <div className="relative w-full h-[540px] sm:h-[620px] lg:h-[680px] flex items-center justify-center select-none overflow-visible">
      {/* 1. Large Glowing Lime & Radiant Yellow Celestial Disc / Sun Background */}
      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[340px] sm:w-[480px] lg:w-[580px] h-[340px] sm:h-[480px] lg:h-[580px] pointer-events-none">
        {/* Ambient Radial Warm Glow */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#90B800]/30 via-[#E1E100]/30 to-transparent blur-3xl opacity-80 animate-pulse-glow" />

        {/* Crisp Glowing Celestial Disc */}
        <div className="absolute inset-8 sm:inset-12 rounded-full bg-gradient-to-tr from-[#90B800] via-[#C8DC00] to-[#E1E100] opacity-95 shadow-[0_0_120px_rgba(225,225,0,0.45)] overflow-hidden">
          <div className="absolute -inset-4 rounded-full bg-gradient-to-bl from-transparent via-white/20 to-white/90" />
        </div>

        {/* Orbital rings */}
        <div className="absolute -inset-6 rounded-full border border-[#90B800]/30 pointer-events-none transform rotate-12" />
        <div className="absolute -inset-16 rounded-full border border-dashed border-[#E1E100]/40 pointer-events-none transform -rotate-6" />

        {/* 4-point sparkle star */}
        <div className="absolute top-10 left-10 text-[#E1E100] drop-shadow-[0_0_12px_#E1E100] animate-pulse">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" />
          </svg>
        </div>
      </div>

      {/* 2. Tilted Realistic Desktop Window Mockup with Spider-Man inside */}
      <div 
        className="relative z-10 w-[92%] sm:w-[86%] lg:w-[520px] aspect-[16/11] rounded-2xl bg-white border border-neutral-200 shadow-[0_25px_65px_rgba(0,0,0,0.08)] transform -rotate-3 hover:rotate-0 transition-transform duration-700 ease-out flex flex-col group overflow-visible"
      >
        {/* Window Title Bar */}
        <div className="h-9 px-4 bg-[#F8FAF2] border-b border-neutral-200 flex items-center justify-between text-[11px] text-neutral-600 rounded-t-2xl relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F56] opacity-90" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E] opacity-90" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#27C93F] opacity-90" />
            </div>
            <div className="hidden sm:flex items-center gap-2.5 pl-2 text-[10px] tracking-wide text-neutral-500 font-medium">
              <span className="font-semibold text-neutral-800">Finder</span>
              <span>File</span>
              <span>Edit</span>
              <span>View</span>
            </div>
          </div>

          <div className="text-[10px] font-mono tracking-tight text-neutral-500">
            Mon 9:41 AM
          </div>
        </div>

        {/* Desktop Screen Content */}
        <div className="flex-1 relative p-6 flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#FAFAF7] via-[#F4F6EE] to-[#EBF0DC] rounded-b-2xl">
          <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full border border-[#90B800]/20 pointer-events-none" />
          <div className="absolute -left-10 -top-10 w-60 h-60 rounded-full border border-[#90B800]/15 pointer-events-none" />

          <div className="relative z-10 my-auto text-left max-w-[240px]">
            <h4 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 mb-2 leading-tight">
              A little less ordinary.
            </h4>
            <p className="text-xs text-neutral-600 flex items-center gap-1.5 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#90B800] inline-block" />
              A small thing. A good feeling.
            </p>
          </div>

          {/* Bottom Desktop Dock */}
          <div className="relative z-10 self-center px-4 py-2 rounded-2xl bg-white/80 backdrop-blur-md border border-neutral-200/80 flex items-center gap-3 shadow-md">
            {['🗂️', '🎨', '✨', '🎵', '⚙️'].map((icon, idx) => (
              <div
                key={idx}
                className="w-7 h-7 rounded-xl bg-neutral-100 hover:bg-[#90B800]/20 hover:scale-110 transition-all flex items-center justify-center text-xs border border-neutral-200"
              >
                {icon}
              </div>
            ))}
          </div>

          <div 
            onClick={onOpenDemo}
            className="absolute bottom-3 right-3 text-[9px] uppercase tracking-wider text-[#637F00] bg-white/80 hover:bg-white px-2 py-0.5 rounded border border-[#90B800]/30 hover:border-[#90B800] flex items-center gap-1 cursor-pointer transition-colors z-10 shadow-sm"
          >
            <Sparkles size={10} className="text-[#90B800]" />
            <span>Interactive Demo</span>
          </div>
        </div>

        {/* Interactive Hanging Spider-Man Charm: INSIDE THE BOX, hanging from top edge */}
        <div className="absolute inset-0 z-20 pointer-events-auto overflow-visible">
          <RealisticHangingCharm
            charmId="spiderman-hanging"
            ropeLength={78}
            ropeStyle="thread"
            ropeWidth={1.2}
            anchorXOffset={75}
            initialSwing={6}
            scale={0.75}
            interactive={true}
            className="w-full h-full"
          />
        </div>
      </div>

      {/* 4. Small Objects, Real Feelings Vertical Editorial Typography along Right Edge */}
      <div className="hidden xl:block absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none transform rotate-90 origin-right translate-x-4">
        <span className="text-[10px] tracking-[0.35em] uppercase text-neutral-400 font-mono">
          SMALL OBJECTS, REAL FEELINGS
        </span>
      </div>
    </div>
  );
};
