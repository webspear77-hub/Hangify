import React, { useState } from 'react';
import { ArrowUpRight, Check, Sparkles, ShieldCheck } from 'lucide-react';
import { sound } from '../../utils/sound';

interface FooterProps {
  onOpenAdmin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAdmin }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [secretClicks, setSecretClicks] = useState(0);

  // Secret Admin Portal trigger (3 quick clicks on copyright text)
  const handleSecretAdminTrigger = () => {
    const next = secretClicks + 1;
    if (next >= 3) {
      sound.playChime();
      onOpenAdmin?.();
      setSecretClicks(0);
    } else {
      setSecretClicks(next);
      setTimeout(() => setSecretClicks(0), 1500);
    }
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    sound.playChime();
    setSubscribed(true);
    setTimeout(() => {
      setEmail('');
      setSubscribed(false);
    }, 3500);
  };

  const linkRows = [
    [
      { label: 'Features', href: '#features' },
      { label: 'macOS', href: '#releases' },
      { label: 'Windows', href: '#releases' },
      { label: 'Windows ARM64', href: '#releases' },
      { label: 'Creator Studio', href: '#features' },
      { label: 'Collection guide', href: '#collections' },
      { label: 'Rope styles', href: '#rope-studio' },
    ],
    [
      { label: 'Accessibility', href: '#setup-integration' },
      { label: 'Multi-monitor', href: '#setup-integration' },
      { label: 'Collections', href: '#collections' },
      { label: 'Charms', href: '#collections' },
      { label: 'Download', href: '#download' },
      { label: 'Install', href: '#download' },
      { label: 'Changelog', href: '#releases' },
      { label: 'Stats', href: '#community' },
      { label: 'Roadmap', href: '#releases' },
    ],
    [
      { label: 'Compare', href: '#why-orbitkeeps' },
      { label: 'FAQ', href: '#faq' },
      { label: 'Guides', href: '#guides' },
      { label: 'About', href: '#community' },
      { label: 'Privacy', href: '#privacy' },
      { label: 'More products', href: '#products' },
      { label: 'Hangify Studio', href: '#creator-studio' },
    ],
  ];

  return (
    <footer className="relative bg-[#F9FAF6] text-neutral-600 pt-16 pb-14 border-t border-neutral-200 overflow-hidden">
      
      {/* Subtle bottom warm glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-44 bg-[#E1E100]/15 blur-[150px] pointer-events-none rounded-t-full" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
        
        {/* Brand & Sitemap */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10 sm:gap-14 py-8">
          
          {/* Brand Info (Left) */}
          <div className="space-y-2 shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative w-8 h-8 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border border-[#90B800]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#90B800] shadow-[0_0_12px_#E1E100]" />
              </div>
              <span className="font-extrabold tracking-tight text-2xl text-neutral-900">
                Hangify<span className="text-[10px] text-neutral-400 ml-1">™</span>
              </span>
            </div>

            <p className="text-xs sm:text-sm text-neutral-500 font-normal">
              A tiny piece of motion for your desktop.
            </p>
          </div>

          {/* Sitemap Rows (Right - 3 Clean Rows) */}
          <div className="space-y-4 text-xs sm:text-sm">
            {/* Row 1 */}
            <div className="flex flex-wrap items-center gap-x-6 sm:gap-x-8 gap-y-2.5 text-neutral-800">
              {linkRows[0].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => sound.playClick()}
                  className="hover:text-[#90B800] transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </div>

            {/* Row 2 */}
            <div className="flex flex-wrap items-center gap-x-6 sm:gap-x-8 gap-y-2.5 text-neutral-600">
              {linkRows[1].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => sound.playClick()}
                  className="hover:text-[#90B800] transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </div>

            {/* Row 3 */}
            <div className="flex flex-wrap items-center gap-x-6 sm:gap-x-8 gap-y-2.5 text-neutral-500">
              {linkRows[2].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => sound.playClick()}
                  className="hover:text-[#90B800] transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

        </div>

        {/* Bottom subtle copyright line */}
        <div className="pt-8 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-4 text-[11px] text-neutral-400">
          <span
            onClick={handleSecretAdminTrigger}
            title="Hangify"
            className="select-none cursor-default hover:text-neutral-500 transition-colors"
          >
            © 2026 Hangify Inc. Built with love and real physics.
          </span>
          <span>Crafted for macOS & Windows</span>
        </div>

      </div>
    </footer>
  );
};
