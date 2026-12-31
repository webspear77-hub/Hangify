import React, { useState, useEffect } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { RealisticHangingCharm, RopeStyle } from '../Physics/RealisticHangingCharm';
import { sound } from '../../utils/sound';

export interface CharmItemData {
  id: string;
  name: string;
  ropeLength?: number;
  ropeStyle?: RopeStyle;
  initialSwing?: number;
  scale?: number;
}

export interface CollectionItem {
  id: string;
  number: string;
  category: string;
  tag: string;
  title: string;
  subtitle: string;
  availableOn: string;
  bgGradient?: string;
  charms: CharmItemData[];
}

interface CollectionCardProps {
  collection: CollectionItem;
  onExplore?: (collection: CollectionItem) => void;
}

export const CollectionCard: React.FC<CollectionCardProps> = ({
  collection,
  onExplore,
}) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(typeof window !== 'undefined' && window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <div className="w-full h-full rounded-3xl bg-white border border-neutral-200 hover:border-[#90B800] transition-all duration-500 overflow-hidden flex flex-col justify-between shadow-lg hover:shadow-2xl hover:-translate-y-1 group relative select-none">
      
      {/* Visual Top Header Area with Real Hanging Charms and Golden Braided Ropes */}
      <div 
        className="relative h-60 sm:h-72 lg:h-80 xl:h-84 w-full bg-gradient-to-b from-[#FAFBF7] via-[#F3F7E8] to-[#E9F0D6] overflow-hidden flex flex-col justify-end border-b border-neutral-200/80"
      >
        {/* Ambient radial glow behind charms */}
        <div className="absolute inset-0 bg-radial from-[#E1E100]/25 via-transparent to-transparent pointer-events-none" />

        {/* Three Real Hanging Charms Hanging from the Top Edge with Delicate Golden Threads */}
        <div className="absolute inset-0 flex items-start justify-between px-2 sm:px-4 pt-0 z-10 pointer-events-none">
          {collection.charms.map((c, idx) => {
            const ropeLen = isMobile
              ? Math.round((c.ropeLength || (idx === 1 ? 114 : 102)) * 0.72)
              : (c.ropeLength || (idx === 1 ? 114 : 102));
            const charmScale = isMobile
              ? ((c.scale || 0.88) * 0.82)
              : (c.scale || 0.88);

            return (
              <div key={idx} className="flex-1 h-full relative overflow-visible flex justify-center pointer-events-auto">
                <RealisticHangingCharm
                  charmId={c.id}
                  ropeLength={ropeLen}
                  ropeStyle={c.ropeStyle || 'thread'}
                  ropeWidth={isMobile ? 1.0 : 1.2}
                  initialSwing={c.initialSwing !== undefined ? c.initialSwing : (idx === 0 ? -5 : idx === 1 ? 0 : 5)}
                  scale={charmScale}
                  className="w-full h-full"
                />
              </div>
            );
          })}
        </div>

        {/* Collection & Availability Labels — placed cleanly in the open space below the charms */}
        <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono tracking-widest text-neutral-500 px-4 sm:px-6 pb-3.5 sm:pb-4 z-20 pointer-events-none">
          <span className="uppercase font-semibold text-neutral-700">{collection.number}</span>
          <span className="uppercase text-neutral-500">{collection.availableOn}</span>
        </div>
      </div>

      {/* Bottom Content Area */}
      <div className="p-5 sm:p-7 lg:p-8 bg-white flex-1 flex flex-col justify-between space-y-4 sm:space-y-6">
        <div className="space-y-2 sm:space-y-3">
          <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] text-[#6B8A00] uppercase block">
            {collection.tag}
          </span>

          <div className="flex items-center justify-between">
            <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-neutral-900 group-hover:text-[#6B8A00] transition-colors">
              {collection.title}
            </h3>
            <ArrowUpRight size={20} className="text-neutral-800 group-hover:text-[#90B800] transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
          </div>

          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-normal line-clamp-2 sm:line-clamp-none">
            {collection.subtitle}
          </p>
        </div>

        {/* Bottom Expand CTA */}
        <div className="pt-2 sm:pt-3 border-t border-neutral-100 flex items-center justify-between">
          <button
            onClick={() => {
              sound.playClick();
              if (onExplore) onExplore(collection);
            }}
            className="flex items-center gap-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900 transition-colors group/exp cursor-pointer"
          >
            <span>Explore the collection</span>
            <Plus size={14} className="text-[#90B800] transform group-hover/exp:rotate-90 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};
