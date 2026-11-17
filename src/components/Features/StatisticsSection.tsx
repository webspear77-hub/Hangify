import React from 'react';
import { ArrowDown, Shapes, Users, Palette, Feather } from 'lucide-react';
import { RealisticHangingCharm } from '../Physics/RealisticHangingCharm';
import { sound } from '../../utils/sound';

export const StatisticsSection: React.FC = () => {
  const stats = [
    {
      id: '01',
      icon: Shapes,
      value: '161 charms',
      description: 'a little collection for every mood',
    },
    {
      id: '02',
      icon: Users,
      value: '40,000+ installs',
      description: 'on Mac and Windows desktops so far',
    },
    {
      id: '03',
      icon: Palette,
      value: 'Your style',
      description: 'make every hanging charm feel like yours',
    },
    {
      id: '04',
      icon: Feather,
      value: 'Light as air',
      description: 'a tiny companion that stays out of the way',
    },
  ];

  const scrollToCards = () => {
    sound.playClick();
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative bg-[#F9FAF6] border-b border-neutral-200 overflow-hidden">
      {/* Continuing hanging Spider-Man on the far right rope (Matching Reference Screenshot 2) */}
      <div className="absolute top-0 right-4 sm:right-10 lg:right-16 w-36 h-80 pointer-events-auto z-20 hidden md:block overflow-visible">
        <RealisticHangingCharm
          charmId="spiderman-hanging"
          ropeLength={75}
          ropeStyle="thread"
          ropeWidth={1.2}
          initialSwing={8}
          scale={0.85}
          className="w-full h-full"
        />
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-10 sm:py-14">
        {/* Top Header Row */}
        <div className="flex items-center justify-between pb-10 text-xs sm:text-sm">
          <span className="font-semibold tracking-[0.2em] text-neutral-500 uppercase">
            DESIGNED TO MAKE YOU FEEL SOMETHING.
          </span>

          <button
            onClick={scrollToCards}
            className="group flex items-center gap-2 text-neutral-600 hover:text-[#90B800] transition-colors font-medium"
          >
            <span>A little more to discover</span>
            <ArrowDown size={14} className="transform group-hover:translate-y-1 transition-transform text-[#90B800]" />
          </button>
        </div>

        {/* 4 Feature Columns with subtle vertical dividers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.id}
                className={`py-6 sm:py-2 ${
                  idx === 0 ? 'sm:pr-8' : idx === stats.length - 1 ? 'sm:pl-8' : 'sm:px-8'
                } space-y-3 group`}
              >
                <div className="text-[#90B800] group-hover:scale-110 transition-transform inline-block">
                  <Icon size={20} strokeWidth={1.8} />
                </div>

                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 group-hover:text-black transition-colors">
                  {stat.value}
                </h3>

                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-normal">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
