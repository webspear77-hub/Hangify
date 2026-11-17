import React from 'react';
import { Cpu, Wind, Shield } from 'lucide-react';
import { RealisticHangingCharm } from '../Physics/RealisticHangingCharm';

export const StorySection: React.FC = () => {
  return (
    <section id="story" className="relative py-28 sm:py-36 bg-white border-b border-neutral-200 overflow-hidden">
      
      {/* Background ambient lighting */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-[#E1E100]/10 blur-[180px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
        
        {/* Editorial Top Headline */}
        <div className="max-w-3xl space-y-6">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-[2px] bg-[#90B800]" />
            <span className="text-xs sm:text-[13px] font-semibold tracking-[0.2em] uppercase text-[#6B8A00]">
              OUR PHILOSOPHY
            </span>
          </div>

          <h2 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-neutral-900 leading-[1.05]">
            Small things. <br />
            <span className="text-[#90B800]">Big feelings.</span>
          </h2>

          <p className="text-lg sm:text-2xl text-neutral-600 font-normal leading-relaxed pt-2">
            OrbitKeeps turns meaningful memories, symbols, photographs and creative artwork into beautiful digital hanging companions.
          </p>
        </div>

        {/* 2-Column Editorial Story Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 sm:gap-16 items-center mt-16 sm:mt-24">
          
          {/* Left: Narrative text & quote */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-6 text-base sm:text-lg text-neutral-600 leading-relaxed">
              <p>
                In a world crowded with intrusive notifications and utilitarian dashboards, screens often feel exhausting. We asked a simple question: <em className="text-neutral-900 not-italic font-bold">what if a digital object had warmth?</em>
              </p>
              <p>
                We spent hundreds of hours tuning physical pendulum math, material resistance, and soft shadow reflections. The result is a desktop talisman that doesn’t demand your attention — it simply keeps you company.
              </p>
            </div>

            {/* Warm Editorial Quote Card */}
            <div className="rounded-3xl bg-[#F9FAF6] border border-neutral-200 p-8 sm:p-10 relative overflow-hidden shadow-lg">
              <div className="absolute top-0 right-0 w-48 h-48 bg-[#E1E100]/15 rounded-full blur-2xl pointer-events-none" />
              <div className="text-4xl text-[#90B800] mb-3 font-serif">“</div>
              <blockquote className="text-lg sm:text-xl font-medium text-neutral-900 leading-relaxed relative z-10">
                We didn’t want another productivity widget. We wanted a quiet companion that makes opening your laptop feel like coming home.
              </blockquote>
              <div className="mt-6 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#90B800]/20 border border-[#90B800]/40 flex items-center justify-center text-xs font-bold text-[#6B8A00]">
                  OK
                </div>
                <div>
                  <span className="text-xs font-bold text-neutral-900 block">OrbitKeeps Collective</span>
                  <span className="text-[11px] text-neutral-500">Design & Engineering Lab</span>
                </div>
              </div>
            </div>

            {/* 3 Technical Principles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
              <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-sm">
                <Cpu size={20} className="text-[#90B800] mb-2" />
                <h4 className="text-sm font-bold text-neutral-900">0% CPU at Idle</h4>
                <p className="text-xs text-neutral-500 mt-1">Pauses when you focus on full-screen apps.</p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-sm">
                <Wind size={20} className="text-[#90B800] mb-2" />
                <h4 className="text-sm font-bold text-neutral-900">Sub-Pixel Physics</h4>
                <p className="text-xs text-neutral-500 mt-1">Calculated at 120 FPS for organic swing.</p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-sm">
                <Shield size={20} className="text-[#90B800] mb-2" />
                <h4 className="text-sm font-bold text-neutral-900">Zero Cloud Tracking</h4>
                <p className="text-xs text-neutral-500 mt-1">All physics and models run 100% locally.</p>
              </div>
            </div>

          </div>

          {/* Right: Dual Hanging Showcase Stage with Golden Braided Ropes */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl bg-gradient-to-b from-[#FAFAF7] to-[#F2F5E8] border border-neutral-200 p-4 h-[480px] sm:h-[540px] flex items-center justify-around overflow-hidden shadow-xl">
              <div className="absolute inset-0 bg-radial from-[#E1E100]/20 via-transparent to-transparent pointer-events-none" />

              {/* Charm 1: Hamsa Hand */}
              <div className="w-36 h-full relative">
                <RealisticHangingCharm
                  charmId="hamsa-hand"
                  ropeLength={170}
                  ropeStyle="thread"
                  initialSwing={25}
                  scale={1.0}
                />
              </div>

              {/* Charm 2: Batman Emblem */}
              <div className="w-36 h-full relative">
                <RealisticHangingCharm
                  charmId="batman-emblem"
                  ropeLength={200}
                  ropeStyle="thread"
                  initialSwing={-28}
                  scale={1.0}
                />
              </div>

              <div className="absolute bottom-4 inset-x-8 text-center bg-white/80 backdrop-blur-sm border border-neutral-200 py-2 px-4 rounded-xl text-xs text-neutral-600 pointer-events-none shadow-sm">
                Every charm is weighted to swing with unique inertia.
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
