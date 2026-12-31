import React, { useState } from 'react';
import {
  RotateCcw,
  Sparkles,
  Columns,
  Grid,
  Square,
  CircleDot,
  Music,
  Settings,
  Battery,
  Wifi,
  Hand,
  ChevronDown,
} from 'lucide-react';
import { RealisticHangingCharm, RopeStyle } from './RealisticHangingCharm';
import { sound } from '../../utils/sound';

interface ShowcaseCharm {
  id: string;
  label: string;
  icon: string;
  ropeLength: number;
  scale: number;
}

export const RealtimePhysicsShowcase: React.FC = () => {
  const showcaseCharms: ShowcaseCharm[] = [
    {
      id: 'evil-eye',
      label: 'Nazar',
      icon: '/charms/evil-eye.svg',
      ropeLength: 108,
      scale: 1.72,
    },
    {
      id: 'daruma',
      label: 'Daruma',
      icon: '/charms/daruma.svg',
      ropeLength: 118,
      scale: 1.68,
    },
    {
      id: 'vinayaga',
      label: 'Vinayagar',
      icon: '/charms/vinayaga.svg',
      ropeLength: 112,
      scale: 1.68,
    },
    {
      id: 'spiderman-hanging',
      label: 'Spider-Man',
      icon: '/charms/spiderman.svg',
      ropeLength: 108,
      scale: 1.55,
    },
  ];

  const [activeCharm, setActiveCharm] = useState<ShowcaseCharm>(showcaseCharms[0]);
  const [nudgeKey, setNudgeKey] = useState(0);
  const [activeDockIcon, setActiveDockIcon] = useState(0);
  const [selectedRopeStyle, setSelectedRopeStyle] = useState<RopeStyle>('thread');
  const [charmSizePercent, setCharmSizePercent] = useState<number>(100);

  const handleSelectCharm = (charm: ShowcaseCharm) => {
    sound.playClick();
    setActiveCharm(charm);
    setNudgeKey((prev) => prev + 1);
  };

  const handleNudge = () => {
    sound.playNudge();
    setNudgeKey((prev) => prev + 1);
  };

  return (
    <section
      id="physics-showcase"
      className="relative py-24 sm:py-32 bg-[#F9FAF6] border-b border-neutral-200 overflow-hidden"
    >
      {/* Background ambient lighting */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] rounded-full bg-[#E1E100]/15 blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        
        {/* ================= 1. HEADER ================= */}
        <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16 space-y-4">
          <div className="inline-flex items-center gap-2.5 justify-center">
            <span className="w-6 h-[2px] bg-[#90B800]" />
            <span className="text-xs sm:text-[13px] font-semibold tracking-[0.2em] uppercase text-[#6B8A00]">
              GO ON. GIVE IT A LITTLE NUDGE.
            </span>
          </div>

          <h2 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.08]">
            <span className="text-neutral-900 block">Real-time rope</span>
            <span className="text-neutral-500 block">physics.</span>
          </h2>

          <p className="text-base sm:text-lg text-neutral-600 font-normal pt-1">
            Built to behave like an object, not an animation.
          </p>
        </div>

        {/* ================= 2. DESKTOP WINDOW BOX ================= */}
        <div className="max-w-5xl mx-auto">
          
          {/* Main Desktop Window Frame */}
          <div className="relative rounded-3xl bg-white border border-neutral-200 shadow-2xl overflow-hidden">
            
            {/* Top macOS Menu Bar */}
            <div className="h-9 px-5 bg-[#F8FAF2] border-b border-neutral-200 flex items-center justify-between text-[11px] text-neutral-600 select-none font-medium z-30 relative">
              <div className="flex items-center gap-4">
                <span className="text-[14px] leading-none text-neutral-800"></span>
                <span className="font-semibold text-neutral-900">Finder</span>
                <span className="hover:text-neutral-900 cursor-default transition-colors">File</span>
                <span className="hover:text-neutral-900 cursor-default transition-colors">Edit</span>
                <span className="hover:text-neutral-900 cursor-default transition-colors">View</span>
              </div>

              <div className="flex items-center gap-3 text-neutral-600">
                <Wifi size={13} strokeWidth={2.2} />
                <Battery size={14} strokeWidth={2.2} />
                <span className="font-mono text-[11px]">Mon 9:41 AM</span>
              </div>
            </div>

            {/* Desktop Screen Area */}
            <div className="relative h-[420px] sm:h-[480px] md:h-[520px] w-full overflow-hidden bg-gradient-to-br from-[#FAFAF7] via-[#F4F6EE] to-[#EBF0DC]">
              
              {/* Concentric Circular Ripples Wallpaper */}
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <radialGradient id="ringGlow" cx="68%" cy="46%" r="65%">
                    <stop offset="0%" stopColor="#90B800" stopOpacity="0.28" />
                    <stop offset="45%" stopColor="#5078DC" stopOpacity="0.10" />
                    <stop offset="100%" stopColor="#0b0d12" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect width="100%" height="100%" fill="url(#ringGlow)" />
                <circle cx="68%" cy="46%" r="130" fill="none" stroke="#90B800" strokeWidth="1" strokeOpacity="0.25" />
                <circle cx="68%" cy="46%" r="210" fill="none" stroke="#90B800" strokeWidth="1" strokeOpacity="0.20" />
                <circle cx="68%" cy="46%" r="300" fill="none" stroke="#90B800" strokeWidth="1" strokeOpacity="0.15" />
                <circle cx="68%" cy="46%" r="400" fill="none" stroke="#90B800" strokeWidth="1" strokeOpacity="0.10" />
                <circle cx="68%" cy="46%" r="510" fill="none" stroke="#90B800" strokeWidth="1" strokeOpacity="0.06" />
              </svg>

              {/* Left Screen Text */}
              <div className="absolute left-8 sm:left-14 top-1/2 -translate-y-1/2 max-w-sm space-y-3 z-20 pointer-events-none select-none">
                <h3 className="text-3xl sm:text-4xl md:text-5xl font-serif tracking-tight text-neutral-900 leading-[1.15]">
                  A little less <br />
                  ordinary.
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 flex items-center gap-2 font-sans font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#90B800]" />
                  <span>A small thing. A good feeling.</span>
                </p>
              </div>

              {/* Interactive Hanging Charm Rig (Right Side) */}
              <div className="absolute right-8 sm:right-16 md:right-24 top-0 w-52 sm:w-64 md:w-72 h-full z-20 pointer-events-auto">
                <RealisticHangingCharm
                  key={`${activeCharm.id}-${selectedRopeStyle}-${nudgeKey}`}
                  charmId={activeCharm.id}
                  ropeLength={activeCharm.ropeLength}
                  ropeStyle={selectedRopeStyle}
                  initialSwing={20}
                  scale={activeCharm.scale * (charmSizePercent / 100)}
                  className="w-full h-full"
                />

                {/* Hand Grab Prompt */}
                <div className="absolute bottom-16 sm:bottom-20 right-0 flex items-center gap-2 text-xs text-neutral-700 bg-white/85 backdrop-blur-sm px-3 py-1.5 rounded-full border border-neutral-200 pointer-events-none select-none shadow-sm font-medium">
                  <Hand size={13} className="text-[#90B800]" />
                  <span>Grab. Swing. Let go.</span>
                </div>
              </div>

              {/* Bottom Translucent Dock Bar (7 Controls) */}
              <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-20">
                <div className="bg-white/85 backdrop-blur-md border border-neutral-200/90 rounded-2xl px-3 py-2 flex items-center gap-2 sm:gap-3 shadow-lg">
                  {[
                    { icon: Columns, label: 'Split' },
                    { icon: Grid, label: 'Grid' },
                    { icon: Sparkles, label: 'Glow' },
                    { icon: Square, label: 'Frame' },
                    { icon: CircleDot, label: 'Focus' },
                    { icon: Music, label: 'Sound' },
                    { icon: Settings, label: 'Config' },
                  ].map((dock, idx) => {
                    const Icon = dock.icon;
                    const isSelected = activeDockIcon === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => {
                          sound.playClick();
                          setActiveDockIcon(idx);
                        }}
                        aria-label={dock.label}
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all ${
                          isSelected
                            ? 'bg-[#90B800]/15 text-[#6B8A00] border border-[#90B800]/40 shadow-sm'
                            : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                        }`}
                      >
                        <Icon size={16} strokeWidth={2} />
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>

          </div>

          {/* ================= 3. BOTTOM CONTROL BAR ================= */}
          <div className="mt-3.5 rounded-2xl bg-white border border-neutral-200 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 shadow-md">
            
            {/* 4 Charm Tabs: Nazar, Daruma, Vinayagar, Spider-Man */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {showcaseCharms.map((charm) => {
                const isActive = activeCharm.id === charm.id;
                return (
                  <button
                    key={charm.id}
                    onClick={() => handleSelectCharm(charm)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2.5 transition-all ${
                      isActive
                        ? 'bg-[#F4F6EE] border border-[#90B800] text-neutral-900 font-semibold shadow-sm'
                        : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 border border-transparent'
                    }`}
                  >
                    <div className="w-5 h-5 rounded-full overflow-hidden flex items-center justify-center shrink-0">
                      <img
                        src={charm.icon}
                        alt={charm.label}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span>{charm.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Right: Nudge Again Button */}
            <button
              onClick={handleNudge}
              className="group flex items-center gap-2 text-xs sm:text-sm text-neutral-600 hover:text-[#90B800] font-medium transition-colors"
            >
              <RotateCcw
                size={14}
                className="transform group-hover:-rotate-90 transition-transform text-[#90B800]"
              />
              <span>Nudge again</span>
            </button>

          </div>

          {/* ================= 4. SETTINGS CONTROLS ================= */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs sm:text-sm select-none">
            {/* Rope Style Dropdown */}
            <div className="flex items-center gap-3">
              <span className="text-neutral-700 font-medium">Rope style</span>
              <div className="relative">
                <select
                  value={selectedRopeStyle}
                  onChange={(e) => {
                    sound.playClick();
                    setSelectedRopeStyle(e.target.value as RopeStyle);
                  }}
                  className="appearance-none bg-white border border-neutral-300 hover:border-[#90B800] text-neutral-800 rounded-xl px-4 py-2 pr-9 font-medium text-xs sm:text-sm focus:outline-none focus:border-[#90B800] cursor-pointer transition-colors shadow-sm"
                >
                  <option value="thread">Thread</option>
                  <option value="leather">Leather</option>
                  <option value="gold-chain">Gold Chain</option>
                  <option value="silver-chain">Silver Chain</option>
                  <option value="neon">Neon</option>
                  <option value="spider-thread">Spider Thread</option>
                  <option value="midnight-cord">Midnight Cord</option>
                  <option value="temple-thread">Temple Thread</option>
                  <option value="silver-cord">Silver Cord</option>
                </select>
                <ChevronDown
                  size={14}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 pointer-events-none"
                />
              </div>
            </div>

            {/* Charm Size Slider */}
            <div className="flex items-center gap-3.5">
              <span className="text-neutral-700 font-medium">Charm size</span>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="50"
                  max="150"
                  step="1"
                  value={charmSizePercent}
                  onChange={(e) => setCharmSizePercent(Number(e.target.value))}
                  style={{
                    background: `linear-gradient(to right, #90B800 0%, #90B800 ${charmSizePercent - 50}%, rgba(255,255,255,0.14) ${charmSizePercent - 50}%, rgba(255,255,255,0.14) 100%)`,
                  }}
                  aria-label="Charm size slider"
                  className="charm-size-slider w-28 sm:w-36 appearance-none cursor-pointer"
                />
                <span className="font-mono text-xs sm:text-sm text-neutral-700 w-12 text-left tabular-nums font-semibold">
                  {charmSizePercent}%
                </span>
              </div>
            </div>
          </div>

          {/* Explanatory Footer Text */}
          <p className="mt-7 text-center text-xs sm:text-[13px] text-neutral-500 max-w-2xl mx-auto leading-relaxed select-none">
            A little taste of Hangify. The desktop apps bring full rope physics, multi-charm layouts, and all nine rope styles to macOS and Windows.
          </p>

        </div>

      </div>
    </section>
  );
};
