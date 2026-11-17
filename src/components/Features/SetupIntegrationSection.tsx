import React from 'react';
import {
  Monitor,
  MousePointerClick,
  Cpu,
  RefreshCw,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

export const SetupIntegrationSection: React.FC = () => {
  const integrations = [
    {
      id: 'multi-display',
      number: '01',
      icon: Monitor,
      title: 'Multi-Display Harmony',
      description:
        'Pin OrbitKeeps to your main workspace or secondary ultrawide monitor. Intelligently adapts to per-monitor DPI scaling, notch positions, and full-screen apps.',
      statusText: 'Auto display detection',
    },
    {
      id: 'click-through',
      number: '02',
      icon: MousePointerClick,
      title: 'Frictionless Click-Through',
      description:
        'Never obstructs your clicks. Every cursor interaction passes cleanly through to underlying windows, responding only when you intentionally grab the charm.',
      statusText: 'Zero desktop interference',
    },
    {
      id: 'native-performance',
      number: '03',
      icon: Cpu,
      title: 'Native Lightweight Engine',
      description:
        'Built with low-level GPU acceleration to idle under 0.1% CPU. Stays virtually weightless on system RAM and preserves all-day laptop battery life.',
      statusText: '< 0.1% CPU idle footprint',
    },
    {
      id: 'cloud-updates',
      number: '04',
      icon: RefreshCw,
      title: 'One-Click Cloud Sync',
      description:
        'Discovers newly dropped charm collections and physics optimizations in the background. Upgrades effortlessly in one tap without resetting your custom layout.',
      statusText: 'Silent background sync',
    },
  ];

  return (
    <section
      id="setup-integration"
      className="relative py-24 sm:py-32 bg-[#F9FAF6] border-b border-neutral-200 overflow-hidden"
    >
      {/* Background ambient lighting */}
      <div className="absolute left-1/3 top-1/2 -translate-y-1/2 w-[650px] h-[650px] rounded-full bg-[#E1E100]/10 blur-[180px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
        
        {/* ================= 1. SECTION HEADER ================= */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16 sm:mb-20">
          
          {/* Left Title */}
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-5 h-[2px] bg-[#90B800]" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#6B8A00]">
                MADE FOR THE DESKTOP YOU ALREADY HAVE.
              </span>
            </div>

            <h2 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.06]">
              <span className="text-neutral-900 block">Engineered for</span>
              <span className="text-neutral-500 block">how you work.</span>
            </h2>
          </div>

          {/* Right Subtitle & OS Badge */}
          <div className="max-w-md space-y-4 lg:text-right">
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              Thoughtful desktop integrations built for creators, coders, and thinkers — designed to elevate your screen without hidden constraints.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-neutral-300 text-[11px] font-medium text-neutral-700 shadow-sm">
              <Sparkles size={12} className="text-[#90B800]" />
              <span>Native support for macOS & Windows</span>
            </div>
          </div>

        </div>

        {/* ================= 2. ATTRACTIVE 4-CARD MODERN GRID ================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {integrations.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="group relative rounded-3xl bg-white border border-neutral-200 hover:border-[#90B800] p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl shadow-md overflow-hidden"
              >
                {/* Subtle top edge glowing highlight */}
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-transparent to-transparent group-hover:via-[#90B800] transition-all duration-500" />

                {/* Top Corner Ambient Glow */}
                <div className="absolute -top-12 -right-12 w-28 h-28 bg-[#E1E100]/15 rounded-full blur-2xl group-hover:bg-[#E1E100]/35 transition-all duration-500 pointer-events-none" />

                {/* Card Top: Icon & Number Badge */}
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-[#F4F6EE] border border-[#90B800]/30 text-[#6B8A00] flex items-center justify-center group-hover:bg-[#90B800] group-hover:text-white group-hover:scale-105 group-hover:shadow-[0_0_20px_rgba(144,184,0,0.35)] transition-all duration-300">
                      <Icon size={22} strokeWidth={2} />
                    </div>

                    <span className="font-mono text-xs font-semibold tracking-widest text-neutral-400 group-hover:text-[#6B8A00] transition-colors">
                      {item.number}
                    </span>
                  </div>

                  {/* Card Title */}
                  <h3 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight leading-snug mb-3 group-hover:text-[#6B8A00] transition-colors">
                    {item.title}
                  </h3>

                  {/* Card Description */}
                  <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-normal">
                    {item.description}
                  </p>
                </div>

                {/* Card Bottom: Verified Status Chip */}
                <div className="mt-8 pt-4 border-t border-neutral-100 flex items-center gap-2 text-[11px] font-medium text-neutral-500 group-hover:text-neutral-700 transition-colors">
                  <CheckCircle2 size={13} className="text-[#90B800] shrink-0" />
                  <span className="truncate">{item.statusText}</span>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
