import React from 'react';

export const WhyOrbitKeepsSection: React.FC = () => {
  const points = [
    {
      number: '01',
      title: 'A workspace that feels genuinely yours',
      description:
        'Pin a sacred talisman, an iconic pop-culture hero, a personal memory, or craft a bespoke keepsake that reflects who you are.',
    },
    {
      number: '02',
      title: 'Movement with authentic soul',
      description:
        'True mathematical rope physics with realistic tensile weight, momentum, and tactile feedback every time you nudge or tug it.',
    },
    {
      number: '03',
      title: 'Subtle presence, lasting comfort',
      description:
        'An unobtrusive desktop companion that quietly hangs at your screen’s edge, adding warmth to the digital spaces where you live and work.',
    },
  ];

  return (
    <section
      id="why-hangify"
      data-alias-id="why-orbitkeeps"
      className="relative py-24 sm:py-32 bg-white border-b border-neutral-200 overflow-hidden"
    >
      <div id="why-orbitkeeps" className="absolute -top-20" />
      {/* Background ambient lighting */}
      <div className="absolute right-1/4 top-1/3 w-[500px] h-[500px] rounded-full bg-[#E1E100]/10 blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-16 sm:mb-20">
          <div className="flex items-center gap-2.5 mb-4">
            <span className="w-5 h-[2px] bg-[#90B800]" />
            <span className="text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#6B8A00]">
              THE DESKTOP, MADE PERSONAL.
            </span>
          </div>

          <h2 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-neutral-900 leading-tight">
            Why Hangify<span className="text-[#90B800]">?</span>
          </h2>
        </div>

        {/* 3 Horizontal Rows with Dividers */}
        <div className="border-t border-neutral-200">
          {points.map((point) => (
            <div
              key={point.number}
              className="border-b border-neutral-200 py-12 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-10 items-start md:items-center group"
            >
              {/* Number */}
              <div className="md:col-span-1">
                <span className="font-mono text-xs sm:text-sm font-bold tracking-widest text-[#6B8A00] group-hover:text-[#90B800] transition-colors">
                  {point.number}
                </span>
              </div>

              {/* Title */}
              <div className="md:col-span-6">
                <h3 className="text-2xl sm:text-3xl md:text-4xl lg:text-[42px] font-extrabold tracking-tight text-neutral-900 leading-[1.12]">
                  {point.title}
                </h3>
              </div>

              {/* Description */}
              <div className="md:col-span-5">
                <p className="text-sm sm:text-base text-neutral-600 font-normal leading-relaxed max-w-lg">
                  {point.description}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
