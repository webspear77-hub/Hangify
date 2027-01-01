import React, { useState, useRef } from 'react';
import { Sparkles, Shield, Cpu, Heart, Award, ArrowUpRight, CheckCircle2, Quote } from 'lucide-react';
import { sound } from '../../utils/sound';
import { useCreatorProfile } from '../../utils/creatorProfile';
import { getAssetUrl } from '../../utils/assetUrl';
import { CreatorSocialBar } from './CreatorSocialBar';

interface CreatorShowcaseSectionProps {
  onOpenDemo?: () => void;
}

export const CreatorShowcaseSection: React.FC<CreatorShowcaseSectionProps> = ({ onOpenDemo }) => {
  const { profile, resolvedPhotoUrl } = useCreatorProfile();
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Max 12 deg tilt for a sophisticated 3D depth effect
    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 10;

    setRotate({ x: rotateX, y: rotateY });
    setGlare({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
      opacity: 0.35,
    });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotate({ x: 0, y: 0 });
    setGlare({ x: 50, y: 50, opacity: 0 });
  };

  const pillars = [
    {
      icon: Cpu,
      title: 'Verlet Physics Engine',
      desc: 'Engineered from mathematical first-principles for fluid 60 FPS pendulum inertia, air drag, and gravity response.',
      accent: '#90B800',
    },
    {
      icon: Heart,
      title: 'Handcrafted With Love',
      desc: 'Over 160+ unique charms and 9 photographic rope textures individually designed and balanced for modern desktops.',
      accent: '#F59E0B',
    },
    {
      icon: Shield,
      title: '100% Private & Clean',
      desc: 'Zero telemetry, zero trackers, and zero background subscriptions. True standalone craftsmanship.',
      accent: '#38BDF8',
    },
  ];

  return (
    <section
      id="creator"
      className="relative py-28 sm:py-36 bg-[#0B0F17] text-white overflow-hidden border-b border-neutral-800"
    >
      {/* Cinematic Ambient Background Lights */}
      <div className="absolute top-1/4 -left-48 w-[600px] h-[600px] rounded-full bg-cyan-500/10 blur-[160px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-48 w-[650px] h-[650px] rounded-full bg-amber-500/10 blur-[180px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-[#90B800]/5 blur-[220px] pointer-events-none" />

      {/* Subtle Grid Texture */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
          backgroundSize: '36px 36px',
        }}
      />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
        
        {/* ================= SECTION EYEBROW ================= */}
        <div className="flex flex-col items-center text-center mb-16 sm:mb-20">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-5">
            <span className="w-2 h-2 rounded-full bg-[#90B800] animate-pulse" />
            <span className="text-[11px] sm:text-xs font-semibold tracking-[0.25em] uppercase text-[#B2DC10]">
              THE VISION & CRAFTSMANSHIP
            </span>
            <Sparkles size={13} className="text-[#E1E100]" />
          </div>

          <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight max-w-4xl">
            Created by{' '}
            <span className="bg-gradient-to-r from-white via-[#E1E100] to-[#90B800] bg-clip-text text-transparent">
              {profile.name}
            </span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-neutral-400 font-medium max-w-2xl">
            Founder & Lead Architect behind Hangify™ — bringing physical weight, delight, and living motion to digital screens worldwide.
          </p>
        </div>

        {/* ================= 3D CINEMATIC SHOWCASE GRID ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* LEFT: 3D INTERACTIVE TILT PORTRAIT CARD (7 Cols) */}
          <div className="lg:col-span-6 xl:col-span-7 flex justify-center">
            <div
              className="relative w-full max-w-lg lg:max-w-none perspective-[1400px]"
              onMouseMove={handleMouseMove}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={handleMouseLeave}
            >
              {/* Outer Radiant Glow Rings */}
              <div className="absolute -inset-2 rounded-[36px] bg-gradient-to-tr from-cyan-500/20 via-[#90B800]/25 to-amber-500/25 blur-xl opacity-75 group-hover:opacity-100 transition-all duration-700 pointer-events-none" />

              {/* Subtle mobile/idle floating tilt animation keyframes */}
              <style>{`
                @keyframes hangifyCreatorFloat {
                  0%, 100% { transform: perspective(1200px) rotateX(1.2deg) rotateY(-1.8deg) translateY(0px); }
                  50% { transform: perspective(1200px) rotateX(-1.2deg) rotateY(1.8deg) translateY(-6px); }
                }
              `}</style>

              {/* 3D Tilted Card Container */}
              <div
                ref={cardRef}
                style={{
                  transform: isHovered
                    ? `perspective(1200px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) scale3d(1.02, 1.02, 1)`
                    : undefined,
                  transition: isHovered ? 'transform 0.1s ease-out' : 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
                  animation: isHovered ? 'none' : 'hangifyCreatorFloat 6.5s ease-in-out infinite',
                  transformStyle: 'preserve-3d',
                }}
                className="relative rounded-[32px] overflow-hidden border border-white/15 bg-gradient-to-b from-neutral-900/90 to-black/90 shadow-[0_30px_90px_rgba(0,0,0,0.8)] backdrop-blur-2xl"
              >
                {/* Mobile Top Badges Row — cleanly ABOVE the portrait, zero head overlap */}
                <div className="sm:hidden flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#0e131e] border-b border-white/10">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 border border-white/15">
                    <Award size={12} className="text-[#E1E100]" />
                    <span className="text-[11px] font-semibold text-white whitespace-nowrap">
                      Creator &amp; Founder
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                    <span className="text-[10px] font-medium text-cyan-200 whitespace-nowrap">
                      {profile.badge}
                    </span>
                  </div>
                </div>

                {/* Portrait Image */}
                <div className="relative aspect-[4/5] sm:aspect-[16/14] lg:aspect-[4/5] w-full overflow-hidden bg-neutral-950">
                  <img
                    src={resolvedPhotoUrl || '/creator-vinodkumar-jain.jpg'}
                    alt={`${profile.name} - ${profile.title}`}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/creator-vinodkumar-jain.jpg';
                    }}
                    className="w-full h-full object-cover object-top transition-transform duration-700 ease-out"
                    style={{
                      transform: isHovered ? 'scale(1.04)' : 'scale(1.0)',
                    }}
                    loading="eager"
                  />

                  {/* Cinematic Edge Gradients & Vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17]/70 via-transparent to-black/20 pointer-events-none" />
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-950/20 via-transparent to-amber-950/20 pointer-events-none" />

                  {/* Interactive Glare / Specular Reflection */}
                  <div
                    className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                    style={{
                      background: `radial-gradient(circle 380px at ${glare.x}% ${glare.y}%, rgba(255,255,255,${glare.opacity}), transparent 70%)`,
                    }}
                  />

                  {/* Desktop Top-Left Floating Badge */}
                  <div
                    style={{ transform: 'translateZ(45px)' }}
                    className="hidden sm:inline-flex absolute top-5 left-5 items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/60 border border-white/20 backdrop-blur-md shadow-lg"
                  >
                    <Award size={14} className="text-[#E1E100]" />
                    <span className="text-xs font-semibold text-white tracking-wide">
                      Creator &amp; Founder
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#90B800]" />
                  </div>

                  {/* Desktop Top-Right Floating Badge */}
                  <div
                    style={{ transform: 'translateZ(40px)' }}
                    className="hidden sm:inline-flex absolute top-5 right-5 items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md shadow-lg"
                  >
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                    <span className="text-[11px] font-medium text-cyan-200">
                      {profile.badge}
                    </span>
                  </div>

                  {/* Desktop Bottom Cinematic Identity Bar */}
                  <div
                    style={{ transform: 'translateZ(55px)' }}
                    className="hidden sm:block absolute bottom-6 left-6 right-6 p-5 rounded-2xl bg-black/75 border border-white/15 backdrop-blur-xl shadow-2xl"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                            {profile.name}
                          </h3>
                          <CheckCircle2 size={18} className="text-[#90B800] fill-[#90B800]/20 flex-shrink-0" />
                        </div>
                        <p className="text-xs sm:text-sm text-[#B2DC10] font-semibold mt-0.5">
                          {profile.title}
                        </p>
                      </div>

                      <div className="flex flex-col items-end text-right">
                        <span className="text-[11px] uppercase tracking-wider text-neutral-400 font-mono">
                          Native Precision
                        </span>
                        <span className="text-xs font-bold text-white">
                          60 FPS Realtime Verlet
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mobile Bottom Identity Bar — sits cleanly BELOW the photo, zero body overlap */}
                <div className="sm:hidden p-4 bg-[#0e131e] border-t border-white/10">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black text-white tracking-tight">
                      {profile.name}
                    </h3>
                    <CheckCircle2 size={16} className="text-[#90B800] fill-[#90B800]/20 flex-shrink-0" />
                  </div>
                  <p className="text-xs text-[#B2DC10] font-semibold mt-0.5">
                    {profile.title}
                  </p>
                </div>

                {/* 3D Border Trim */}
                <div className="absolute inset-0 rounded-[32px] border border-white/10 pointer-events-none" />
              </div>

              {/* Floating Ambient Badge 1 - Bottom Left */}
              <div
                style={{
                  transform: `translate3d(-20px, 15px, 60px) rotateX(${rotate.x * 0.5}deg) rotateY(${rotate.y * 0.5}deg)`,
                  transition: 'transform 0.2s ease-out',
                }}
                className="hidden sm:flex absolute -bottom-5 -left-4 items-center gap-3 px-4 py-3 rounded-2xl bg-[#161D2B]/95 border border-cyan-500/30 backdrop-blur-xl shadow-[0_15px_35px_rgba(0,0,0,0.6)]"
              >
                <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <Cpu size={18} />
                </div>
                <div>
                  <div className="text-[11px] text-neutral-400 uppercase tracking-wider font-semibold">
                    Native Engine
                  </div>
                  <div className="text-xs font-bold text-white">
                    macOS & Windows Architecture
                  </div>
                </div>
              </div>

              {/* Floating Ambient Badge 2 - Top Right */}
              <div
                style={{
                  transform: `translate3d(15px, -15px, 60px) rotateX(${rotate.x * 0.5}deg) rotateY(${rotate.y * 0.5}deg)`,
                  transition: 'transform 0.2s ease-out',
                }}
                className="hidden sm:flex absolute -top-5 -right-4 items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#1D1A16]/95 border border-amber-500/30 backdrop-blur-xl shadow-[0_15px_35px_rgba(0,0,0,0.6)]"
              >
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Sparkles size={16} />
                </div>
                <div>
                  <div className="text-[10px] text-amber-300 uppercase tracking-wider font-semibold">
                    Artisan Craft
                  </div>
                  <div className="text-xs font-bold text-white">
                    160+ Curated Physics Charms
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* RIGHT: STORY, STATEMENT & PHILOSOPHY (5-6 Cols) */}
          <div className="lg:col-span-6 xl:col-span-5 space-y-8">
            
            {/* The Visionary Quote Box */}
            <div className="relative p-6 sm:p-8 rounded-3xl bg-white/[0.04] border border-white/10 backdrop-blur-xl shadow-xl">
              <Quote
                size={38}
                className="text-[#90B800]/40 absolute top-6 right-6 pointer-events-none"
              />
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#90B800]/10 border border-[#90B800]/30 text-[#B2DC10] text-xs font-semibold">
                  A Word from the Creator
                </div>
                <p className="text-lg sm:text-xl text-neutral-200 font-medium leading-relaxed italic">
                  {profile.quote}
                </p>
                <div className="pt-2 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-[#90B800] bg-neutral-900 flex-shrink-0">
                    <img
                      src={resolvedPhotoUrl || '/creator-vinodkumar-jain.jpg'}
                      alt={profile.name}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = '/creator-vinodkumar-jain.jpg';
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">{profile.name}</div>
                    <div className="text-xs text-neutral-400">{profile.title}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Three Craftsmanship Pillars */}
            <div className="space-y-4">
              {pillars.map((pillar, index) => {
                const IconComponent = pillar.icon;
                return (
                  <div
                    key={index}
                    className="group p-4 sm:p-5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/5 hover:border-white/15 transition-all duration-300 flex items-start gap-4"
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
                      style={{
                        backgroundColor: `${pillar.accent}15`,
                        border: `1px solid ${pillar.accent}35`,
                        color: pillar.accent,
                      }}
                    >
                      <IconComponent size={20} />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-base font-semibold text-white group-hover:text-[#B2DC10] transition-colors">
                        {pillar.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <a
                href="#collections"
                onClick={() => sound.playClick()}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#90B800] to-[#A8D400] hover:from-[#7A9C00] hover:to-[#90B800] text-neutral-950 font-bold text-sm tracking-wide shadow-[0_10px_30px_rgba(144,184,0,0.3)] hover:shadow-[0_15px_40px_rgba(144,184,0,0.45)] transition-all flex items-center gap-2 hover:scale-105 active:scale-95"
              >
                <span>Explore 160+ Charms</span>
                <ArrowUpRight size={16} />
              </a>

              {onOpenDemo && (
                <button
                  onClick={() => {
                    sound.playClick();
                    onOpenDemo();
                  }}
                  className="px-6 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white font-semibold text-sm transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
                >
                  <Sparkles size={16} className="text-[#E1E100]" />
                  <span>Interactive Live Studio</span>
                </button>
              )}
            </div>

          </div>

        </div>

        {/* Centered Motion Social Media Hub */}
        <CreatorSocialBar socialLinks={profile.socialLinks} />

      </div>
    </section>
  );
};
