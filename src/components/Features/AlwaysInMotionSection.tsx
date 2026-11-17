import React from 'react';
import { ArrowUpRight, Terminal, Sparkles, CheckCircle, GitCommit, Layers } from 'lucide-react';
import { sound } from '../../utils/sound';

export const AlwaysInMotionSection: React.FC = () => {
  const releases = [
    {
      id: 'mac',
      os: 'macOS',
      date: 'OCTOBER 2026',
      badge: 'STABLE RELEASE',
      version: 'OrbitKeeps 2.4.0 for Mac',
      description:
        '161 curated charms, all 9 photographic rope textures, interactive Creator Studio with automated subject cut-out, and subtle physical haptics.',
      chips: ['Apple Silicon (M1–M4)', 'Intel 64-bit', 'Metal 3 GPU Acceleration'],
    },
    {
      id: 'windows',
      os: 'WINDOWS',
      date: 'OCTOBER 2026',
      badge: 'STABLE RELEASE',
      version: 'OrbitKeeps 2.4.0 for Windows',
      description:
        'The identical 161 charm library, all 9 rope styles, transparent drag-and-drop studio, and real-time pendulum physics with native high-DPI scaling.',
      chips: ['Windows 10 / 11 x64', 'Snapdragon ARM64', 'DirectX 12 Pipeline'],
    },
  ];

  return (
    <section
      id="releases"
      className="relative py-24 sm:py-32 bg-[#F9FAF6] border-b border-neutral-200 overflow-hidden"
    >
      {/* Background ambient lighting */}
      <div className="absolute right-1/3 top-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[#E1E100]/10 blur-[180px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
        
        {/* ================= 1. SECTION HEADER ================= */}
        <div className="max-w-3xl mb-16 sm:mb-20 space-y-4">
          <div className="inline-flex items-center gap-2.5">
            <span className="w-5 h-[2px] bg-[#90B800]" />
            <span className="text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#6B8A00]">
              WHAT’S CURRENT.
            </span>
          </div>

          <h2 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-neutral-900 leading-tight">
            Always in motion<span className="text-[#90B800]">.</span>
          </h2>
        </div>

        {/* ================= 2. TWO DUAL RELEASE CARDS ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {releases.map((release) => (
            <div
              key={release.id}
              className="group relative rounded-3xl bg-white border border-neutral-200 hover:border-[#90B800] p-8 sm:p-10 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-xl shadow-md overflow-hidden"
            >
              {/* Top ambient line */}
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-transparent to-transparent group-hover:via-[#90B800] transition-all duration-500" />

              <div>
                {/* Platform Tag & Date */}
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#90B800] animate-pulse" />
                    <span className="font-mono text-xs font-bold tracking-widest uppercase text-[#6B8A00]">
                      {release.os} · {release.date}
                    </span>
                  </div>

                  <span className="text-[10px] font-mono tracking-wider px-2.5 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-600">
                    {release.badge}
                  </span>
                </div>

                {/* Release Name */}
                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 mb-4 group-hover:text-[#6B8A00] transition-colors">
                  {release.version}
                </h3>

                {/* Description */}
                <p className="text-sm text-neutral-600 leading-relaxed mb-6 font-normal">
                  {release.description}
                </p>

                {/* Architecture Chips */}
                <div className="flex flex-wrap gap-2 pt-2">
                  {release.chips.map((chip, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] font-medium px-3 py-1.5 rounded-xl bg-[#F9FAF6] border border-neutral-200 text-neutral-700 flex items-center gap-1.5 group-hover:border-[#90B800]/40 transition-colors"
                    >
                      <CheckCircle size={11} className="text-[#90B800]" />
                      <span>{chip}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Subtle Status */}
              <div className="mt-8 pt-6 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
                <div className="flex items-center gap-2">
                  <GitCommit size={13} className="text-[#90B800]" />
                  <span className="font-mono text-[11px]">Build v2.4.0 verified</span>
                </div>

                <span className="text-neutral-600 group-hover:text-neutral-900 transition-colors">Auto-updates ready</span>
              </div>

            </div>
          ))}
        </div>

        {/* ================= 3. BOTTOM CHANGELOG & ROADMAP LINKS ================= */}
        <div className="mt-12 flex flex-wrap items-center gap-8 sm:gap-12 text-xs sm:text-sm">
          <a
            href="#changelog"
            onClick={(e) => {
              e.preventDefault();
              sound.playClick();
            }}
            className="group inline-flex items-center gap-2 font-semibold text-neutral-600 hover:text-[#90B800] transition-colors"
          >
            <span>View full changelog</span>
            <ArrowUpRight
              size={15}
              className="transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform text-[#90B800]"
            />
          </a>

          <a
            href="#roadmap"
            onClick={(e) => {
              e.preventDefault();
              sound.playClick();
            }}
            className="group inline-flex items-center gap-2 font-semibold text-neutral-600 hover:text-[#90B800] transition-colors"
          >
            <span>View public roadmap</span>
            <ArrowUpRight
              size={15}
              className="transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform text-[#90B800]"
            />
          </a>
        </div>

      </div>
    </section>
  );
};
