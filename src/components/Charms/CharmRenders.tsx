import React from 'react';

interface CharmProps {
  className?: string;
  size?: number;
  highlighted?: boolean;
}

// 1. Blue Glass Evil Eye Charm (Nazar Amulet)
export const EvilEyeCharm: React.FC<CharmProps> = ({ className = '', size = 120 }) => {
  return (
    <div className={`relative flex flex-col items-center select-none ${className}`} style={{ width: size, height: size * 1.5 }}>
      {/* Golden top beads */}
      <div className="flex flex-col items-center -space-y-0.5 z-10">
        <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#FFE082] via-[#FFB300] to-[#8D5800] shadow-[0_2px_4px_rgba(0,0,0,0.6)]" />
        <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#FFF9C4] via-[#FFA000] to-[#6D3F00] shadow-[0_2px_6px_rgba(0,0,0,0.6)]" />
        <div className="w-3 h-3 rounded-full bg-gradient-to-br from-[#FFE082] via-[#FFB300] to-[#8D5800] shadow-[0_2px_4px_rgba(0,0,0,0.6)]" />
      </div>

      {/* Main Glass Orb */}
      <div className="relative mt-1 group">
        {/* Glow behind */}
        <div className="absolute inset-0 rounded-full bg-[#1e40af]/40 blur-xl scale-125" />
        
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className="relative drop-shadow-[0_15px_25px_rgba(0,0,0,0.85)] filter"
        >
          <defs>
            <radialGradient id="glassSphere" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="25%" stopColor="#2563eb" />
              <stop offset="65%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#0f172a" />
            </radialGradient>
            <radialGradient id="cyanRing" cx="40%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="40%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </radialGradient>
            <radialGradient id="pupilGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#1e1e1e" />
              <stop offset="100%" stopColor="#000000" />
            </radialGradient>
            <linearGradient id="goldHanger" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE57F" />
              <stop offset="50%" stopColor="#FFB300" />
              <stop offset="100%" stopColor="#8D5800" />
            </linearGradient>
            <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.4" />
            </filter>
          </defs>

          {/* Golden ring mount */}
          <circle cx="50" cy="10" r="5" fill="none" stroke="url(#goldHanger)" strokeWidth="2.5" />

          {/* Outer Glass Disc */}
          <circle cx="50" cy="52" r="44" fill="url(#glassSphere)" />

          {/* Glass specular rim reflection */}
          <ellipse cx="50" cy="52" rx="42" ry="42" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />

          {/* White Disc */}
          <circle cx="50" cy="52" r="28" fill="#F8FAFC" filter="url(#softShadow)" />

          {/* Light Turquoise / Sky Blue Iris */}
          <circle cx="50" cy="52" r="19" fill="url(#cyanRing)" />

          {/* Deep Black Pupil */}
          <circle cx="50" cy="52" r="9" fill="url(#pupilGrad)" />

          {/* Glass high-gloss specular shine (top-left) */}
          <ellipse cx="36" cy="38" rx="10" ry="6" fill="#FFFFFF" opacity="0.65" transform="rotate(-30 36 38)" />
          <circle cx="62" cy="64" r="2.5" fill="#FFFFFF" opacity="0.4" />
        </svg>
      </div>
    </div>
  );
};

// 2. Lemon and Green Chillies Charm (Nimbu Mirchi Protection)
export const LemonChilliCharm: React.FC<CharmProps> = ({ className = '', size = 120 }) => {
  return (
    <div className={`relative flex flex-col items-center select-none ${className}`} style={{ width: size, height: size * 1.6 }}>
      {/* Top Black Stone / Charcoal bead */}
      <div className="w-5 h-4 rounded-full bg-gradient-to-br from-[#333333] via-[#1a1a1a] to-[#0a0a0a] shadow-[0_4px_8px_rgba(0,0,0,0.8)] border border-white/5" />
      <div className="w-0.5 h-3 bg-[#111111]" />

      <svg
        width={size}
        height={size * 1.3}
        viewBox="0 0 100 130"
        className="drop-shadow-[0_20px_30px_rgba(0,0,0,0.9)]"
      >
        <defs>
          {/* Lemon gradient */}
          <radialGradient id="lemonGrad" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#FFF9A6" />
            <stop offset="45%" stopColor="#FFD600" />
            <stop offset="80%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>
          {/* Chilli gradient 1 */}
          <linearGradient id="chilliGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4ADE80" />
            <stop offset="40%" stopColor="#16A34A" />
            <stop offset="100%" stopColor="#14532D" />
          </linearGradient>
          <linearGradient id="chilliGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#86EFAC" />
            <stop offset="50%" stopColor="#15803D" />
            <stop offset="100%" stopColor="#052E16" />
          </linearGradient>
        </defs>

        {/* 7 Crisp Curved Green Chillies */}
        <g strokeLinecap="round">
          {/* Chilli Left 3 */}
          <path d="M 50 22 C 30 18, 12 16, 5 20 C 18 25, 34 26, 50 25" fill="url(#chilliGrad1)" />
          {/* Chilli Right 3 */}
          <path d="M 50 22 C 70 18, 88 16, 95 20 C 82 25, 66 26, 50 25" fill="url(#chilliGrad2)" />
          {/* Chilli Left 2 */}
          <path d="M 50 27 C 28 25, 15 28, 8 34 C 20 37, 36 34, 50 30" fill="url(#chilliGrad2)" />
          {/* Chilli Right 2 */}
          <path d="M 50 27 C 72 25, 85 28, 92 34 C 80 37, 64 34, 50 30" fill="url(#chilliGrad1)" />
          {/* Chilli Left 1 */}
          <path d="M 50 32 C 32 32, 20 38, 14 46 C 26 47, 38 42, 50 36" fill="url(#chilliGrad1)" />
          {/* Chilli Right 1 */}
          <path d="M 50 32 C 68 32, 80 38, 86 46 C 74 47, 62 42, 50 36" fill="url(#chilliGrad2)" />
          {/* Center Chilli Pointing Down */}
          <path d="M 47 22 C 45 35, 47 48, 50 54 C 53 48, 55 35, 53 22 Z" fill="url(#chilliGrad1)" />
        </g>

        {/* Tie thread around chillies */}
        <rect x="46" y="20" width="8" height="15" rx="3" fill="#18181b" stroke="#09090b" strokeWidth="1" />

        {/* Lemon Body */}
        <ellipse cx="50" cy="74" rx="28" ry="24" fill="url(#lemonGrad)" />
        {/* Lemon tip bottom */}
        <path d="M 47 96 C 49 99, 51 99, 53 96 C 52 95, 48 95, 47 96 Z" fill="#F59E0B" />
        {/* Lemon specular shine */}
        <ellipse cx="42" cy="66" rx="8" ry="5" fill="#FFFFFF" opacity="0.55" transform="rotate(-25 42 66)" />

        {/* Bottom Charcoal / Black bead */}
        <circle cx="50" cy="112" r="7.5" fill="#18181b" stroke="#27272a" strokeWidth="1" />
        <circle cx="48" cy="110" r="2" fill="#52525b" opacity="0.6" />
      </svg>
    </div>
  );
};

// 3. Golden Hamsa Hand of Protection
export const HamsaCharm: React.FC<CharmProps> = ({ className = '', size = 120 }) => {
  return (
    <div className={`relative flex flex-col items-center select-none ${className}`} style={{ width: size, height: size * 1.5 }}>
      {/* Golden top beads */}
      <div className="flex flex-col items-center -space-y-0.5 z-10">
        <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#FFE082] via-[#FFB300] to-[#8D5800] shadow-[0_2px_4px_rgba(0,0,0,0.6)]" />
        <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#FFF9C4] via-[#FFA000] to-[#6D3F00] shadow-[0_2px_6px_rgba(0,0,0,0.6)]" />
      </div>

      <svg
        width={size}
        height={size * 1.3}
        viewBox="0 0 100 130"
        className="drop-shadow-[0_20px_35px_rgba(0,0,0,0.9)]"
      >
        <defs>
          <linearGradient id="hamsaGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF176" />
            <stop offset="30%" stopColor="#FFD54F" />
            <stop offset="70%" stopColor="#FFA000" />
            <stop offset="100%" stopColor="#FF6F00" />
          </linearGradient>
          <linearGradient id="turquoiseEnamel" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0891b2" />
            <stop offset="100%" stopColor="#0e7490" />
          </linearGradient>
        </defs>

        {/* Outer Golden Hamsa Silhouette */}
        <path
          d="M 50 10 
             C 55 10, 60 18, 60 40 
             C 65 32, 72 38, 72 52 
             C 72 65, 85 62, 85 75 
             C 85 95, 75 110, 50 110 
             C 25 110, 15 95, 15 75 
             C 15 62, 28 65, 28 52 
             C 28 38, 35 32, 40 40 
             C 40 18, 45 10, 50 10 Z"
          fill="url(#hamsaGold)"
          stroke="#FFE082"
          strokeWidth="1.5"
        />

        {/* Inner Turquoise Enamel Layer */}
        <path
          d="M 50 18 
             C 54 18, 57 24, 57 42 
             C 61 36, 67 41, 67 53 
             C 67 66, 78 65, 78 75 
             C 78 90, 70 102, 50 102 
             C 30 102, 22 90, 22 75 
             C 22 65, 33 66, 33 53 
             C 33 41, 39 36, 43 42 
             C 43 24, 46 18, 50 18 Z"
          fill="url(#turquoiseEnamel)"
          stroke="#FFD54F"
          strokeWidth="1"
        />

        {/* Filigree Golden Details */}
        <path d="M 50 20 L 50 48" stroke="#FFE082" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M 38 48 C 45 42, 55 42, 62 48" fill="none" stroke="#FFE082" strokeWidth="1" />
        <circle cx="50" cy="30" r="2.5" fill="#FFE082" />

        {/* Center Evil Eye Jewel */}
        <ellipse cx="50" cy="72" rx="16" ry="10" fill="#FFFFFF" stroke="#FFD54F" strokeWidth="1" />
        <circle cx="50" cy="72" r="7.5" fill="#0284c7" />
        <circle cx="50" cy="72" r="4" fill="#09090b" />
        <circle cx="48" cy="70" r="1.5" fill="#FFFFFF" />

        {/* Decorative Lotus Petals at Bottom */}
        <path d="M 42 92 C 46 88, 54 88, 58 92 C 54 96, 46 96, 42 92 Z" fill="#FFE082" />
      </svg>
    </div>
  );
};

// 4. Vibranium Star Shield Charm (Marvel Superhero Inspired)
export const StarShieldCharm: React.FC<CharmProps> = ({ className = '', size = 120 }) => {
  return (
    <div className={`relative flex flex-col items-center select-none ${className}`} style={{ width: size, height: size * 1.4 }}>
      {/* Top golden mounting loop */}
      <div className="w-3 h-3 rounded-full border-2 border-[#FFA000] -mb-1 z-10 bg-[#090909]" />

      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="drop-shadow-[0_20px_35px_rgba(220,38,38,0.35)] filter"
      >
        <defs>
          <linearGradient id="shieldRed" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="50%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#7F1D1D" />
          </linearGradient>
          <linearGradient id="shieldSilver" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="40%" stopColor="#E2E8F0" />
            <stop offset="80%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
          <radialGradient id="shieldBlue" cx="45%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="60%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </radialGradient>
        </defs>

        {/* Ring 1 - Red */}
        <circle cx="50" cy="50" r="46" fill="url(#shieldRed)" stroke="#B91C1C" strokeWidth="1" />
        {/* Ring 2 - Silver */}
        <circle cx="50" cy="50" r="36" fill="url(#shieldSilver)" />
        {/* Ring 3 - Red */}
        <circle cx="50" cy="50" r="26" fill="url(#shieldRed)" />
        {/* Center - Blue */}
        <circle cx="50" cy="50" r="16" fill="url(#shieldBlue)" />

        {/* 5-Point Silver Star */}
        <polygon
          points="50,37 53.5,45 62,45 55,50.5 58,58.5 50,53.5 42,58.5 45,50.5 38,45 46.5,45"
          fill="url(#shieldSilver)"
          stroke="#CBD5E1"
          strokeWidth="0.5"
        />

        {/* Metallic Bevel / Sheen */}
        <path d="M 15 25 A 46 46 0 0 1 85 25" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
      </svg>
    </div>
  );
};

// 5. High-Tech Armor Helmet Charm (Iron Hero Inspired)
export const TechHelmetCharm: React.FC<CharmProps> = ({ className = '', size = 120 }) => {
  return (
    <div className={`relative flex flex-col items-center select-none ${className}`} style={{ width: size, height: size * 1.4 }}>
      {/* Top hanger loop */}
      <div className="w-2.5 h-2.5 rounded-full border-2 border-[#FFD700] -mb-1 z-10 bg-[#090909]" />

      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="drop-shadow-[0_20px_35px_rgba(255,120,23,0.4)] filter"
      >
        <defs>
          <linearGradient id="armorGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF59D" />
            <stop offset="50%" stopColor="#FBC02D" />
            <stop offset="100%" stopColor="#F57F17" />
          </linearGradient>
          <linearGradient id="armorCrimson" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E53935" />
            <stop offset="50%" stopColor="#C62828" />
            <stop offset="100%" stopColor="#8E0000" />
          </linearGradient>
          <linearGradient id="eyeGlow" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E0F7FA" />
            <stop offset="100%" stopColor="#26C6DA" />
          </linearGradient>
        </defs>

        {/* Red Helmet Crown & Cheeks */}
        <path
          d="M 50 12 C 30 12, 18 25, 18 50 C 18 72, 30 88, 50 92 C 70 88, 82 72, 82 50 C 82 25, 70 12, 50 12 Z"
          fill="url(#armorCrimson)"
        />

        {/* Gold Faceplate */}
        <path
          d="M 50 24 
             C 38 24, 30 32, 28 45 
             C 27 54, 32 64, 34 76 
             C 36 84, 45 87, 50 87 
             C 55 87, 64 84, 66 76 
             C 68 64, 73 54, 72 45 
             C 70 32, 62 24, 50 24 Z"
          fill="url(#armorGold)"
          stroke="#F9A825"
          strokeWidth="1"
        />

        {/* Forehead Ridge Line */}
        <polygon points="50,26 44,38 56,38" fill="url(#armorCrimson)" />

        {/* Glowing High-Tech Visor Eyes */}
        <polygon points="34,50 45,52 44,56 34,53" fill="url(#eyeGlow)" className="drop-shadow-[0_0_8px_#00E5FF]" />
        <polygon points="66,50 55,52 56,56 66,53" fill="url(#eyeGlow)" className="drop-shadow-[0_0_8px_#00E5FF]" />

        {/* Mouth Plate Slits */}
        <line x1="44" y1="74" x2="56" y2="74" stroke="#8E0000" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="46" y1="78" x2="54" y2="78" stroke="#8E0000" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
};

// 6. Nordic Thunder Hammer Charm (Mjolnir Fantasy Inspired)
export const ThunderHammerCharm: React.FC<CharmProps> = ({ className = '', size = 120 }) => {
  return (
    <div className={`relative flex flex-col items-center select-none ${className}`} style={{ width: size, height: size * 1.5 }}>
      {/* Top hanger link */}
      <div className="w-2.5 h-3 border-2 border-[#94A3B8] rounded-full -mb-1 bg-[#090909]" />

      <svg
        width={size}
        height={size * 1.3}
        viewBox="0 0 100 130"
        className="drop-shadow-[0_20px_35px_rgba(56,189,248,0.4)] filter"
      >
        <defs>
          <linearGradient id="hammerHandle" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#451A03" />
            <stop offset="50%" stopColor="#9A3412" />
            <stop offset="100%" stopColor="#451A03" />
          </linearGradient>
          <linearGradient id="stoneHead" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="30%" stopColor="#64748B" />
            <stop offset="70%" stopColor="#334155" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
        </defs>

        {/* Leather-wrapped handle extending up */}
        <rect x="46" y="10" width="8" height="50" rx="3" fill="url(#hammerHandle)" stroke="#292524" strokeWidth="1" />
        {/* Handle wrap strips */}
        {[18, 26, 34, 42, 50].map((y) => (
          <line key={y} x1="46" y1={y} x2="54" y2={y + 3} stroke="#FDE047" strokeWidth="1" opacity="0.7" />
        ))}
        {/* Silver pommel strap loop at top */}
        <circle cx="50" cy="12" r="3" fill="#94A3B8" />

        {/* Heavy Stone Hammerhead */}
        <rect x="18" y="60" width="64" height="42" rx="4" fill="url(#stoneHead)" stroke="#CBD5E1" strokeWidth="1" />
        {/* Beveled Hammer facets */}
        <polygon points="18,60 25,66 75,66 82,60" fill="#CBD5E1" opacity="0.3" />
        <polygon points="18,102 25,96 75,96 82,102" fill="#0F172A" opacity="0.6" />

        {/* Glowing Electric Blue Norse Rune */}
        <g stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" className="drop-shadow-[0_0_8px_#38BDF8]">
          <path d="M 46 72 L 54 80 L 46 88" fill="none" />
          <line x1="50" y1="70" x2="50" y2="92" />
        </g>
      </svg>
    </div>
  );
};

// 7. Dynamic Swinging Acrobat Hero Character (Suspended from Rope)
export const AcrobatHeroCharm: React.FC<CharmProps & { upsideDown?: boolean }> = ({
  className = '',
  size = 130,
  upsideDown = false,
}) => {
  return (
    <div
      className={`relative select-none ${className}`}
      style={{
        width: size,
        height: size * 1.5,
        transform: upsideDown ? 'rotate(180deg)' : 'none',
      }}
    >
      <svg
        width={size}
        height={size * 1.5}
        viewBox="0 0 120 180"
        className="drop-shadow-[0_25px_40px_rgba(0,0,0,0.85)] filter"
      >
        <defs>
          <linearGradient id="suitRed" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF3B30" />
            <stop offset="50%" stopColor="#E60000" />
            <stop offset="100%" stopColor="#990000" />
          </linearGradient>
          <linearGradient id="suitBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="60%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="heroEyes" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>

        {/* Rope gripped by hand at top */}
        <line x1="60" y1="0" x2="60" y2="30" stroke="#FFB300" strokeWidth="2.5" strokeDasharray="3 2" />

        {/* Left Arm grasping rope */}
        <path d="M 60 25 C 55 30, 45 42, 42 55" fill="none" stroke="url(#suitRed)" strokeWidth="8" strokeLinecap="round" />
        {/* Right Arm grasping rope */}
        <path d="M 60 22 C 68 28, 75 40, 78 52" fill="none" stroke="url(#suitRed)" strokeWidth="8" strokeLinecap="round" />

        {/* Head with mask */}
        <ellipse cx="60" cy="58" rx="14" ry="16" fill="url(#suitRed)" stroke="#7F1D1D" strokeWidth="0.8" />
        
        {/* Angular High-Contrast Mask Eyes */}
        <polygon points="52,56 57,60 52,63 48,58" fill="url(#heroEyes)" stroke="#09090b" strokeWidth="1.5" />
        <polygon points="68,56 63,60 68,63 72,58" fill="url(#heroEyes)" stroke="#09090b" strokeWidth="1.5" />

        {/* Torso */}
        <path d="M 45 70 C 45 92, 50 102, 60 104 C 70 102, 75 92, 75 70 Z" fill="url(#suitRed)" />
        {/* Blue suit flank inserts */}
        <path d="M 45 76 C 48 88, 52 96, 55 102 L 48 102 Z" fill="url(#suitBlue)" />
        <path d="M 75 76 C 72 88, 68 96, 65 102 L 72 102 Z" fill="url(#suitBlue)" />

        {/* Spider chest insignia */}
        <circle cx="60" cy="82" r="3" fill="#09090b" />
        <path d="M 60 82 L 53 77 M 60 82 L 67 77 M 60 82 L 54 89 M 60 82 L 66 89" stroke="#09090b" strokeWidth="1.2" strokeLinecap="round" />

        {/* Dynamic Crouched/Hanging Legs */}
        {/* Left Leg bent */}
        <path d="M 52 102 C 40 115, 30 130, 36 148 C 42 144, 48 135, 52 120" fill="url(#suitBlue)" stroke="#1E3A8A" strokeWidth="1" />
        {/* Left Boot */}
        <path d="M 36 148 C 32 154, 28 162, 35 168 C 40 166, 42 158, 40 150 Z" fill="url(#suitRed)" />

        {/* Right Leg tucked */}
        <path d="M 68 102 C 80 112, 92 128, 86 146 C 80 142, 74 132, 68 120" fill="url(#suitBlue)" stroke="#1E3A8A" strokeWidth="1" />
        {/* Right Boot */}
        <path d="M 86 146 C 90 152, 94 160, 87 166 C 82 164, 80 156, 82 148 Z" fill="url(#suitRed)" />
      </svg>
    </div>
  );
};

// 8. Winged Dark Knight Emblem Charm
export const DarkBatCharm: React.FC<CharmProps> = ({ className = '', size = 120 }) => {
  return (
    <div className={`relative flex flex-col items-center select-none ${className}`} style={{ width: size, height: size * 1.3 }}>
      {/* Top hanger ring */}
      <div className="w-2.5 h-2.5 rounded-full border-2 border-[#94A3B8] -mb-1 z-10 bg-[#090909]" />
      
      <svg
        width={size}
        height={size * 0.8}
        viewBox="0 0 100 65"
        className="drop-shadow-[0_15px_30px_rgba(0,0,0,0.95)] filter"
      >
        <defs>
          <linearGradient id="batMatte" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3F3F46" />
            <stop offset="50%" stopColor="#18181B" />
            <stop offset="100%" stopColor="#09090B" />
          </linearGradient>
        </defs>

        {/* Winged Bat Silhouette */}
        <path
          d="M 50 12 
             C 52 18, 56 16, 60 14 
             C 72 20, 85 15, 96 26 
             C 88 34, 85 46, 75 48 
             C 68 50, 62 44, 58 48 
             C 54 52, 52 58, 50 62 
             C 48 58, 46 52, 42 48 
             C 38 44, 32 50, 25 48 
             C 15 46, 12 34, 4 26 
             C 15 15, 28 20, 40 14 
             C 44 16, 48 18, 50 12 Z"
          fill="url(#batMatte)"
          stroke="#52525B"
          strokeWidth="1.2"
        />
        {/* Bat Head Ears */}
        <polygon points="46,15 48,8 50,14" fill="#3F3F46" />
        <polygon points="54,15 52,8 50,14" fill="#3F3F46" />
        {/* Beveled Center Spine Highlight */}
        <line x1="50" y1="14" x2="50" y2="58" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
      </svg>
    </div>
  );
};

// 9. Solar Krypton Diamond Shield Charm
export const SolarShieldCharm: React.FC<CharmProps> = ({ className = '', size = 120 }) => {
  return (
    <div className={`relative flex flex-col items-center select-none ${className}`} style={{ width: size, height: size * 1.4 }}>
      {/* Top hanger loop */}
      <div className="w-2.5 h-2.5 rounded-full border-2 border-[#F59E0B] -mb-1 z-10 bg-[#090909]" />

      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="drop-shadow-[0_20px_35px_rgba(239,68,68,0.4)] filter"
      >
        <defs>
          <linearGradient id="shieldBorder" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="50%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#78350F" />
          </linearGradient>
          <linearGradient id="crimsonField" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#7F1D1D" />
          </linearGradient>
          <linearGradient id="sYellow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="60%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>

        {/* Diamond Shield Outer Rim */}
        <polygon
          points="20,20 80,20 95,45 50,90 5,45"
          fill="url(#shieldBorder)"
          stroke="#FDE047"
          strokeWidth="1.5"
        />
        {/* Diamond Inner Crimson Field */}
        <polygon
          points="24,24 76,24 88,45 50,84 12,45"
          fill="url(#crimsonField)"
        />

        {/* Bold Sculpted S Emblem */}
        <path
          d="M 68 30 C 58 26, 40 28, 36 38 C 34 44, 40 48, 48 50 C 60 53, 66 58, 64 68 C 61 78, 46 80, 32 75 L 36 67 C 45 71, 54 70, 56 65 C 57 60, 52 57, 44 54 C 32 50, 26 44, 28 35 C 31 23, 50 20, 70 24 Z"
          fill="url(#sYellow)"
          stroke="#B45309"
          strokeWidth="0.8"
        />
      </svg>
    </div>
  );
};

// 10. Ornate Embossed Gold Medallion Charm (Ganesha / Sun Emblem)
export const GoldMedallionCharm: React.FC<CharmProps> = ({ className = '', size = 120 }) => {
  return (
    <div className={`relative flex flex-col items-center select-none ${className}`} style={{ width: size, height: size * 1.4 }}>
      <div className="w-3 h-3 rounded-full border-2 border-[#FFE082] -mb-1 z-10 bg-[#090909]" />
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="drop-shadow-[0_20px_35px_rgba(245,158,11,0.35)] filter"
      >
        <defs>
          <linearGradient id="coinGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF9C4" />
            <stop offset="25%" stopColor="#FFD54F" />
            <stop offset="65%" stopColor="#FF8F00" />
            <stop offset="100%" stopColor="#E65100" />
          </linearGradient>
          <radialGradient id="sunBurst" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE082" />
            <stop offset="70%" stopColor="#FFA000" />
            <stop offset="100%" stopColor="#8D5800" />
          </radialGradient>
        </defs>

        {/* Outer Beaded Coin Rim */}
        <circle cx="50" cy="50" r="46" fill="url(#coinGold)" stroke="#FFF59D" strokeWidth="1.5" />
        {/* Beaded rim dots */}
        {Array.from({ length: 24 }).map((_, i) => {
          const angle = (i * 360) / 24;
          const rad = (angle * Math.PI) / 180;
          const x = 50 + 41 * Math.cos(rad);
          const y = 50 + 41 * Math.sin(rad);
          return <circle key={i} cx={x} cy={y} r="1.5" fill="#FFE082" />;
        })}

        {/* Inner Sun Recessed Disc */}
        <circle cx="50" cy="50" r="36" fill="url(#sunBurst)" stroke="#FFB300" strokeWidth="1" />

        {/* Embossed Deity / Sun Motif */}
        <circle cx="50" cy="42" r="10" fill="#FFF9C4" opacity="0.9" />
        <path d="M 46 54 C 42 62, 38 72, 50 74 C 62 72, 58 62, 54 54 Z" fill="#FFE082" />
        <ellipse cx="50" cy="46" rx="3.5" ry="7" fill="#FFA000" />
        
        {/* Radiating Light Rays */}
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i * 360) / 8;
          const rad = (angle * Math.PI) / 180;
          const x1 = 50 + 16 * Math.cos(rad);
          const y1 = 50 + 16 * Math.sin(rad);
          const x2 = 50 + 30 * Math.cos(rad);
          const y2 = 50 + 30 * Math.sin(rad);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#FFF9C4" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />;
        })}
      </svg>
    </div>
  );
};

// 11. Wonder Amazon Tiara Charm
export const WonderTiaraCharm: React.FC<CharmProps> = ({ className = '', size = 120 }) => {
  return (
    <div className={`relative flex flex-col items-center select-none ${className}`} style={{ width: size, height: size * 1.3 }}>
      <div className="w-2.5 h-2.5 rounded-full border-2 border-[#FFD54F] -mb-1 z-10 bg-[#090909]" />
      <svg
        width={size}
        height={size * 0.8}
        viewBox="0 0 100 65"
        className="drop-shadow-[0_20px_35px_rgba(245,158,11,0.4)] filter"
      >
        <defs>
          <linearGradient id="tiaraGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF9C4" />
            <stop offset="50%" stopColor="#FFC107" />
            <stop offset="100%" stopColor="#FF8F00" />
          </linearGradient>
        </defs>

        {/* Tiara Crown Shape */}
        <polygon
          points="8,38 28,32 50,14 72,32 92,38 84,52 50,38 16,52"
          fill="url(#tiaraGold)"
          stroke="#FFE082"
          strokeWidth="1.2"
        />

        {/* Inlaid Ruby Star */}
        <polygon
          points="50,22 52,27 57,27 53,30 55,35 50,32 45,35 47,30 43,27 48,27"
          fill="#DC2626"
          stroke="#B91C1C"
          strokeWidth="0.5"
        />
        <circle cx="50" cy="28" r="1.5" fill="#FFFFFF" opacity="0.8" />
      </svg>
    </div>
  );
};

// 12. Custom Photo Polaroid Charm (For "Create a charm" demonstration)
export const CustomPolaroidCharm: React.FC<CharmProps & { imageSrc?: string; title?: string }> = ({
  className = '',
  size = 130,
  imageSrc,
  title = "My Best Friend",
}) => {
  return (
    <div className={`relative flex flex-col items-center select-none ${className}`} style={{ width: size }}>
      {/* Golden top beads */}
      <div className="flex flex-col items-center -space-y-0.5 z-10">
        <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#FFE082] via-[#FFB300] to-[#8D5800]" />
        <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#FFF9C4] via-[#FFA000] to-[#6D3F00]" />
      </div>

      {/* Mini metallic bulldog clip */}
      <div className="w-5 h-3.5 bg-gradient-to-b from-[#A1A1AA] to-[#52525B] rounded-t border border-white/20 shadow-md z-10 -mb-1" />

      {/* Polaroid frame */}
      <div className="w-full bg-[#1F1B17] p-2 pb-3 rounded-lg border border-[#30271F] shadow-[0_20px_35px_rgba(0,0,0,0.85)] transform rotate-[-2deg] transition-transform duration-300 hover:rotate-0">
        {/* Inner photo box */}
        <div className="aspect-[4/5] w-full rounded bg-neutral-900 overflow-hidden relative border border-white/5 flex items-center justify-center">
          {imageSrc ? (
            <img src={imageSrc} alt={title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-amber-900/40 via-orange-950/30 to-black flex flex-col items-center justify-center p-3 text-center">
              <div className="w-12 h-12 rounded-full bg-[#FF7817]/20 border border-[#FF7817]/40 flex items-center justify-center mb-2">
                <span className="text-xl">✨</span>
              </div>
              <span className="text-[11px] font-semibold text-white/90">Custom Charm</span>
              <span className="text-[9px] text-neutral-400">Your photo here</span>
            </div>
          )}
        </div>
        <div className="mt-2 text-center">
          <span className="text-[10px] font-mono tracking-wider text-[#FF9B3D] truncate block">
            {title}
          </span>
        </div>
      </div>
    </div>
  );
};
