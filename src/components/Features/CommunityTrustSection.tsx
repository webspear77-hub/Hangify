import React, { useState } from 'react';
import { Users, Monitor, Sparkles, Activity, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { sound } from '../../utils/sound';

export const CommunityTrustSection: React.FC = () => {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  const stats = [
    {
      id: 'active-users',
      icon: Users,
      badge: 'Active Ecosystem',
      value: '45,000+',
      label: 'Desktops in daily motion',
      detail: 'Across 120+ countries, creators, designers, and developers keep an OrbitKeeps companion on their screen.',
      indicatorColor: '#90B800',
      indicatorLabel: 'Live network active',
    },
    {
      id: 'cross-platform',
      icon: Monitor,
      badge: 'Dual Architecture',
      value: 'macOS + Windows',
      label: 'Native builds with zero emulation',
      detail: 'Engineered specifically for Apple Silicon (M1–M4), Intel Core, AMD Ryzen, and Qualcomm Snapdragon ARM64.',
      indicatorColor: '#34D399',
      indicatorLabel: 'Universal 64-bit & ARM',
    },
    {
      id: 'sustainable-model',
      icon: Sparkles,
      badge: 'Independent Craft',
      value: 'Perpetual & Clean',
      label: 'Software made to be cherished',
      detail: 'Continuous feature improvements and fresh charm collections delivered directly — without dark patterns or monthly subscriptions.',
      indicatorColor: '#60A5FA',
      indicatorLabel: 'Zero telemetry / No trackers',
    },
  ];

  return (
    <section
      id="community"
      className="relative py-24 sm:py-32 bg-white border-b border-neutral-200 overflow-hidden"
    >
      {/* Background ambient lighting */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[750px] h-[750px] rounded-full bg-[#E1E100]/10 blur-[190px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
        
        {/* ================= 1. HEADER ================= */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-16 sm:mb-20">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-5 h-[2px] bg-[#90B800]" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#6B8A00]">
                REAL PEOPLE. ACTIVE DEVELOPMENT.
              </span>
            </div>

            <h2 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-neutral-900 leading-tight">
              Community & trust<span className="text-[#90B800]">.</span>
            </h2>
          </div>

          <p className="text-sm sm:text-base text-neutral-600 max-w-md leading-relaxed lg:text-right">
            No invented reviews or fabricated testimonials. Just real software crafted with care, the people using it every day, and our open release pipeline.
          </p>
        </div>

        {/* ================= 2. THREE MOTION GRAPHIC STAT CARDS ================= */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            const isHovered = hoveredCard === idx;

            return (
              <div
                key={stat.id}
                onMouseEnter={() => {
                  sound.playClick();
                  setHoveredCard(idx);
                }}
                onMouseLeave={() => setHoveredCard(null)}
                className="group relative rounded-3xl bg-white border border-neutral-200 hover:border-[#90B800] p-8 sm:p-10 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl shadow-md overflow-hidden"
              >
                {/* Glowing top line */}
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-transparent to-transparent group-hover:via-[#90B800] transition-all duration-500" />

                {/* Subtle top-right ambient pulse */}
                <div className="absolute -top-10 -right-10 w-28 h-28 bg-[#E1E100]/15 rounded-full blur-2xl group-hover:bg-[#E1E100]/30 transition-all duration-500 pointer-events-none" />

                <div>
                  {/* Top Bar: Icon & Pill Tag */}
                  <div className="flex items-center justify-between mb-8">
                    <div className="w-12 h-12 rounded-2xl bg-[#F4F6EE] border border-[#90B800]/30 text-[#6B8A00] flex items-center justify-center group-hover:bg-[#90B800] group-hover:text-white group-hover:scale-105 group-hover:shadow-[0_0_20px_rgba(144,184,0,0.35)] transition-all duration-300">
                      <Icon size={22} strokeWidth={2} />
                    </div>

                    <span className="text-[11px] font-semibold tracking-wider uppercase text-neutral-600 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200">
                      {stat.badge}
                    </span>
                  </div>

                  {/* Primary Big Metric Number / Value */}
                  <div className="mb-2">
                    <span className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-neutral-900 block group-hover:text-[#6B8A00] transition-colors">
                      {stat.value}
                    </span>
                  </div>

                  {/* High-level title */}
                  <h3 className="text-sm sm:text-base font-bold text-[#6B8A00] tracking-tight mb-3">
                    {stat.label}
                  </h3>

                  {/* Narrative details */}
                  <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-normal">
                    {stat.detail}
                  </p>
                </div>

                {/* Bottom Status / Motion Graphic Waveform */}
                <div className="mt-8 pt-5 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-500">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full animate-pulse"
                      style={{ backgroundColor: stat.indicatorColor }}
                    />
                    <span className="font-mono text-neutral-700 font-medium">{stat.indicatorLabel}</span>
                  </div>

                  <Activity size={14} className="text-[#90B800]/70 group-hover:text-[#90B800] transition-colors" />
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
