import React from 'react';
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
  return (
    <div className="flex-shrink-0 w-full sm:w-[360px] md:w-[400px] lg:w-[420px] rounded-3xl bg-white border border-neutral-200 hover:border-[#90B800] transition-all duration-500 overflow-hidden flex flex-col justify-between shadow-lg hover:shadow-2xl hover:-translate-y-1 group relative select-none">
      
      {/* Visual Top Header Area with Real Hanging Charms and Golden Braided Ropes */}
      <div 
        className="relative h-80 sm:h-96 w-full bg-gradient-to-b from-[#FAFBF7] via-[#F3F7E8] to-[#E9F0D6] overflow-hidden flex flex-col justify-between border-b border-neutral-200/80"
      >
        {/* Top Badges */}
        <div className="flex items-center justify-between text-[11px] font-mono tracking-widest text-neutral-500 p-6 pb-0 z-20 pointer-events-none">
          <span className="uppercase font-semibold text-neutral-700">{collection.number}</span>
          <span className="uppercase text-neutral-500">{collection.availableOn}</span>
        </div>

        {/* Ambient radial glow behind charms */}
        <div className="absolute inset-0 bg-radial from-[#E1E100]/25 via-transparent to-transparent pointer-events-none" />

        {/* Three Real Hanging Charms Hanging from the Top Edge with Delicate Golden Threads */}
        <div className="absolute inset-0 flex items-start justify-between px-3 sm:px-4 pt-0 z-10">
          {collection.charms.map((c, idx) => (
            <div key={idx} className="flex-1 h-full relative overflow-visible flex justify-center">
              <RealisticHangingCharm
                charmId={c.id}
                ropeLength={c.ropeLength || (idx === 1 ? 114 : 102)}
                ropeStyle={c.ropeStyle || 'thread'}
                ropeWidth={1.2}
                initialSwing={c.initialSwing !== undefined ? c.initialSwing : (idx === 0 ? -6 : idx === 1 ? 0 : 6)}
                scale={c.scale || 0.88}
                className="w-full h-full"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Content Area */}
      <div className="p-7 sm:p-8 bg-white flex-1 flex flex-col justify-between space-y-6">
        <div className="space-y-3">
          <span className="text-[11px] font-bold tracking-[0.2em] text-[#6B8A00] uppercase block">
            {collection.tag}
          </span>

          <div className="flex items-center justify-between">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 group-hover:text-[#6B8A00] transition-colors">
              {collection.title}
            </h3>
            <ArrowUpRight size={22} className="text-neutral-800 group-hover:text-[#90B800] transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
          </div>

          <p className="text-sm text-neutral-600 leading-relaxed font-normal">
            {collection.subtitle}
          </p>
        </div>

        {/* Bottom Expand CTA */}
        <div className="pt-3 border-t border-neutral-100 flex items-center justify-between">
          <button
            onClick={() => {
              sound.playClick();
              if (onExplore) onExplore(collection);
            }}
            className="flex items-center gap-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900 transition-colors group/exp"
          >
            <span>Explore the collection</span>
            <Plus size={14} className="text-[#90B800] transform group-hover/exp:rotate-90 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};
