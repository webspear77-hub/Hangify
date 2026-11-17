import React from 'react';

interface RopeItem {
  id: string;
  name: string;
  material: string;
  description: string;
  image: string;
  glow?: boolean;
}

export const RopeStudio: React.FC = () => {
  const ropeList: RopeItem[] = [
    {
      id: 'thread',
      name: 'Thread',
      material: 'Twisted gold',
      description: 'Light, quick and quiet',
      image: '/ropes/thread.png',
    },
    {
      id: 'leather',
      name: 'Leather',
      material: 'A flat braid',
      description: 'Stiffer, settles sooner',
      image: '/ropes/leather.png',
    },
    {
      id: 'gold-chain',
      name: 'Gold Chain',
      material: 'Linked gold',
      description: 'Heaviest, slowest to swing',
      image: '/ropes/goldChain.png',
    },
    {
      id: 'silver-chain',
      name: 'Silver Chain',
      material: 'Linked silver',
      description: "A chain's weight, more life",
      image: '/ropes/silverChain.png',
    },
    {
      id: 'neon',
      name: 'Neon',
      material: 'A lit filament',
      description: 'Lightest, most responsive',
      image: '/ropes/neon.png',
      glow: true,
    },
    {
      id: 'spider-thread',
      name: 'Spider Thread',
      material: 'Spun silk',
      description: 'The thinnest cord of all',
      image: '/ropes/spiderThread.png',
    },
    {
      id: 'midnight-cord',
      name: 'Midnight Cord',
      material: 'A dark braid',
      description: 'Heavy, quiet, slow to give up',
      image: '/ropes/midnightCord.png',
    },
    {
      id: 'temple-thread',
      name: 'Temple Thread',
      material: 'Saffron and vermilion cotton',
      description: 'Soft, with some give',
      image: '/ropes/templeThread.png',
    },
    {
      id: 'silver-cord',
      name: 'Silver Cord',
      material: 'Woven silver',
      description: "A chain's shine, a cord's quickness",
      image: '/ropes/silverCord.png',
    },
  ];

  return (
    <section id="rope-studio" className="relative py-24 sm:py-32 bg-white border-b border-neutral-200 overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute right-10 top-1/3 w-[500px] h-[500px] rounded-full bg-[#E1E100]/10 blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        
        {/* Section Header (Matching Reference Image 1) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-5 h-[2px] bg-[#90B800]" />
              <span className="text-xs sm:text-[13px] font-semibold tracking-[0.2em] uppercase text-[#6B8A00]">
                NINE WAYS TO HANG ON.
              </span>
            </div>

            <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-neutral-900 leading-tight">
              Rope studio<span className="text-[#90B800]">.</span>
            </h2>
          </div>

          <div className="max-w-md pb-2">
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              Materials give each charm a different kind of presence.
            </p>
          </div>
        </div>

        {/* Full-Width 9 Ropes List (Matching Reference Images 1, 2, 3 - No right-side box) */}
        <div className="border-t border-neutral-200 divide-y divide-neutral-200">
          {ropeList.map((rope) => (
            <div
              key={rope.id}
              className="py-5 sm:py-6 px-2 sm:px-4 grid grid-cols-1 sm:grid-cols-12 items-center gap-4 hover:bg-[#F9FAF6] transition-colors group"
            >
              {/* Left Column: Vertical Swatch + Name + Subtitle Material */}
              <div className="sm:col-span-7 flex items-center gap-6 sm:gap-8">
                {/* Vertical Texture Swatch */}
                <div className="w-8 h-12 flex items-center justify-center shrink-0">
                  <img
                    src={rope.image}
                    alt={rope.name}
                    className={`h-11 w-auto max-w-[22px] object-contain select-none pointer-events-none ${
                      rope.glow
                        ? 'drop-shadow-[0_0_8px_rgba(225,225,0,0.85)]'
                        : 'drop-shadow-[0_2px_6px_rgba(0,0,0,0.25)]'
                    }`}
                  />
                </div>

                {/* Name & Material */}
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 group-hover:text-[#6B8A00] transition-colors">
                    {rope.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-500 mt-0.5 font-normal">
                    {rope.material}
                  </p>
                </div>
              </div>

              {/* Right Column: Description */}
              <div className="sm:col-span-5 pl-14 sm:pl-0">
                <p className="text-xs sm:text-sm text-neutral-600">
                  {rope.description}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
