import React, { useState } from 'react';
import { X, Upload, Sparkles, Check } from 'lucide-react';
import { RealisticHangingCharm, RopeStyle } from '../Physics/RealisticHangingCharm';
import { sound } from '../../utils/sound';
import confetti from 'canvas-confetti';

interface CustomCharmModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CustomCharmModal: React.FC<CustomCharmModalProps> = ({ isOpen, onClose }) => {
  const [charmTitle, setCharmTitle] = useState('Bronze Warrior');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('bronze-warrior');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedRope, setSelectedRope] = useState<RopeStyle>('thread');
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const presets = [
    {
      id: 'bronze-warrior',
      name: 'Bronze Warrior',
      emoji: '🗿',
    },
    {
      id: 'spiderman-hanging',
      name: 'Spider-Man',
      emoji: '🕷️',
    },
    {
      id: 'lemon-chillies',
      name: 'Nimbu Mirchi',
      emoji: '🍋',
    },
    {
      id: 'ganesha-medallion',
      name: 'Gold Relic',
      emoji: '🪙',
    },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      sound.playClick();
      const reader = new FileReader();
      reader.onload = () => {
        setUploadedImage(reader.result as string);
        setCharmTitle(file.name.replace(/\.[^/.]+$/, ''));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveCharm = () => {
    sound.playChime();
    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#90B800', '#E1E100', '#B5DE00'],
    });
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="relative w-full max-w-4xl bg-white border border-neutral-200 rounded-3xl p-6 sm:p-10 shadow-2xl flex flex-col space-y-8 max-h-[92vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-1 bg-[#90B800] rounded-full" />
              <span className="text-[11px] font-mono tracking-widest text-[#6B8A00] font-bold uppercase">
                CHARM CREATOR STUDIO
              </span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mt-1">
              Design Your OrbitKeep
            </h3>
          </div>

          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-600 hover:text-neutral-900 flex items-center justify-center transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* 2-Column Creator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* LEFT: Live Preview Stage with Golden Braided Rope */}
          <div className="lg:col-span-5 rounded-2xl bg-gradient-to-b from-[#FAFAF7] to-[#EEF4DB] border border-neutral-200 h-84 sm:h-96 relative flex items-center justify-center overflow-hidden shadow-inner">
            <div className="absolute inset-0 bg-radial from-[#E1E100]/25 via-transparent to-transparent pointer-events-none" />

            <div className="w-full h-full relative">
              {uploadedImage ? (
                <RealisticHangingCharm
                  key={`custom-${selectedRope}-${uploadedImage}`}
                  charmId="custom"
                  customCharm={{
                    src: uploadedImage,
                    width: 90,
                    height: 125,
                    attachOffsetX: 0,
                    attachOffsetY: 6,
                    name: charmTitle,
                  }}
                  ropeLength={140}
                  ropeStyle={selectedRope}
                  initialSwing={28}
                  scale={1.05}
                />
              ) : (
                <RealisticHangingCharm
                  key={`${selectedRope}-${selectedPresetId}`}
                  charmId={selectedPresetId}
                  ropeLength={140}
                  ropeStyle={selectedRope}
                  initialSwing={28}
                  scale={1.05}
                />
              )}
            </div>

            <div className="absolute bottom-3 text-[10px] text-neutral-700 bg-white/80 px-3 py-1 rounded-full border border-neutral-200 pointer-events-none font-medium shadow-sm">
              Golden Braided Rope • Pull to swing
            </div>
          </div>

          {/* RIGHT: Configuration Controls */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Charm Title Input */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-600 uppercase tracking-wider block">
                Charm Name / Inscription
              </label>
              <input
                type="text"
                value={charmTitle}
                onChange={(e) => setCharmTitle(e.target.value)}
                maxLength={24}
                className="w-full bg-neutral-50 border border-neutral-300 focus:border-[#90B800] text-neutral-900 text-sm px-4 py-3 rounded-xl outline-none transition-colors"
              />
            </div>

            {/* Upload or Choose Presets */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-600 uppercase tracking-wider block">
                Artwork / Subject
              </label>

              {/* Upload Input */}
              <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-neutral-300 hover:border-[#90B800] bg-neutral-50 hover:bg-[#F9FAF6] cursor-pointer text-xs text-neutral-700 hover:text-neutral-900 transition-colors">
                <Upload size={14} className="text-[#90B800]" />
                <span className="font-medium">Upload PNG, JPG or SVG photo</span>
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>

              {/* Presets Row */}
              <div className="grid grid-cols-4 gap-2 pt-1">
                {presets.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => {
                      sound.playClick();
                      setUploadedImage(null);
                      setSelectedPresetId(preset.id);
                      setCharmTitle(preset.name);
                    }}
                    className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                      selectedPresetId === preset.id && !uploadedImage
                        ? 'bg-[#F4F6EE] border-[#90B800] text-neutral-900 font-semibold shadow-sm'
                        : 'bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100'
                    }`}
                  >
                    <span className="text-xl">{preset.emoji}</span>
                    <span className="text-[10px] truncate max-w-full font-medium">{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Rope Material Choice */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-600 uppercase tracking-wider block">
                Select Rope Suspension
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'thread', name: 'Twisted Gold' },
                  { id: 'leather', name: 'Leather' },
                  { id: 'gold-chain', name: 'Gold Chain' },
                  { id: 'neon', name: 'Neon Filament' },
                ].map((rope) => (
                  <button
                    key={rope.id}
                    onClick={() => {
                      sound.playNudge();
                      setSelectedRope(rope.id as RopeStyle);
                    }}
                    className={`py-2 px-3 rounded-xl text-xs font-medium border transition-colors ${
                      selectedRope === rope.id
                        ? 'bg-[#90B800] text-white font-semibold border-[#90B800] shadow-sm'
                        : 'bg-neutral-50 border-neutral-200 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {rope.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-neutral-200 flex items-center justify-between">
              <span className="text-xs text-neutral-500">
                Saved directly into your local library
              </span>
              <button
                onClick={handleSaveCharm}
                className="px-6 py-3 rounded-full bg-[#90B800] hover:bg-[#7D9E00] text-white font-bold text-sm flex items-center gap-2 transition-all active:scale-95 shadow-md"
              >
                {saved ? <Check size={16} /> : <Sparkles size={16} />}
                <span>{saved ? 'Charm Generated!' : 'Save & Hang on Desktop'}</span>
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
