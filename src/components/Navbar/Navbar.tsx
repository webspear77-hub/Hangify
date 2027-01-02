import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Menu, X, ArrowUpRight, Monitor, Apple } from 'lucide-react';
import { sound } from '../../utils/sound';
import { downloadOrbitKeeps } from '../../utils/download';

interface NavbarProps {
  onOpenDemo?: () => void;
  onOpenCustomModal?: () => void;
  onOpenStandalone?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenDemo, onOpenCustomModal, onOpenStandalone }) => {
  const [scrolled, setScrolled] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    sound.enabled = next;
    if (next) sound.playClick();
  };

  const navLinks = [
    { label: 'Made for Your World', href: '#story', highlight: true },
    { label: 'Features', href: '#features' },
    { label: 'Collections', href: '#collections' },
    { label: 'Rope Studio', href: '#rope-studio' },
    { label: 'The Story', href: '#story' },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-md border-b border-neutral-200/80 py-3.5 shadow-sm'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <a
          href="#"
          className="flex items-center gap-3 group focus:outline-none"
          onClick={() => sound.playClick()}
        >
          {/* Hangify Official App Icon */}
          <img
            src="./app-icon.png?v=2"
            alt="Hangify logo"
            className="w-9 h-9 rounded-xl object-cover shadow-[0_6px_18px_rgba(144,184,0,0.28)] ring-1 ring-[#90B800]/30 transition-transform duration-300 group-hover:scale-105"
          />

          <div className="flex items-center gap-1.5">
            <span className="font-bold tracking-tight text-lg sm:text-xl text-neutral-900 group-hover:text-black transition-colors">
              Hangify
            </span>
            <span className="text-[10px] text-neutral-400 font-medium tracking-widest relative -top-1">
              ™
            </span>
          </div>
        </a>

        {/* Center Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => sound.playClick()}
              className={`text-sm transition-all duration-200 relative py-1 ${
                link.highlight
                  ? 'text-[#7A9C00] font-semibold hover:text-[#90B800]'
                  : 'text-neutral-600 hover:text-[#90B800]'
              }`}
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Right CTA & Sound Controls */}
        <div className="hidden sm:flex items-center gap-3">
          {/* Sound Synthesizer Toggle */}
          <button
            onClick={toggleSound}
            aria-label="Toggle Sound Effects"
            className="w-9 h-9 rounded-full bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-600 hover:text-[#90B800] hover:border-[#90B800]/40 transition-colors"
            title={soundEnabled ? 'Mute physics audio' : 'Enable physics audio'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          {/* Direct Software UI Test Button */}
          <button
            onClick={() => {
              sound.playClick();
              if (onOpenStandalone) {
                onOpenStandalone();
              } else if (onOpenDemo) {
                onOpenDemo();
              }
            }}
            className="group px-4 py-2 rounded-full bg-neutral-100 hover:bg-neutral-200/80 border border-neutral-300 hover:border-[#90B800] transition-all duration-300 flex items-center gap-2 shadow-sm"
          >
            <Monitor size={14} className="text-[#90B800]" />
            <span className="text-xs font-semibold text-neutral-800">
              Test Software UI
            </span>
          </button>

          {/* Get OrbitKeeps CTA */}
          <button
            onClick={() => {
              sound.playClick();
              if (onOpenDemo) onOpenDemo();
            }}
            className="group px-5 py-2 rounded-full bg-[#90B800] hover:bg-[#7D9F00] text-white transition-all duration-300 flex items-center gap-2 shadow-[0_4px_15px_rgba(144,184,0,0.35)]"
          >
            <span className="text-sm font-semibold">
              Get Hangify
            </span>
            <ArrowUpRight
              size={15}
              className="text-white transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
            />
          </button>
        </div>

        {/* Mobile Menu Button */}
        <div className="flex sm:hidden items-center gap-2">
          <button
            onClick={toggleSound}
            aria-label="Toggle Sound"
            className="w-9 h-9 rounded-full bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-600"
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="w-10 h-10 rounded-full bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-800"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="sm:hidden border-b px-6 py-6 space-y-4 shadow-2xl"
          style={{
            backgroundColor: '#0F131C',
            borderColor: 'rgba(255, 255, 255, 0.12)',
          }}
        >
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => {
                sound.playClick();
                setMobileMenuOpen(false);
              }}
              className="block text-base font-medium py-2 transition-colors hover:text-[#B7E21E]"
              style={{ color: link.highlight ? '#B7E21E' : '#EDEFF5' }}
            >
              {link.label}
            </a>
          ))}
          <div
            className="pt-4 border-t flex flex-col gap-2.5"
            style={{ borderColor: 'rgba(255, 255, 255, 0.12)' }}
          >
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                downloadOrbitKeeps({ platform: 'windows' });
              }}
              className="w-full py-3 rounded-full bg-[#90B800] hover:bg-[#7D9F00] font-semibold text-center flex items-center justify-center gap-2 shadow-md transition-colors"
              style={{ color: '#0B0D12' }}
            >
              <span>Download for Windows</span>
              <ArrowUpRight size={16} />
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                downloadOrbitKeeps({ platform: 'mac' });
              }}
              className="w-full py-3 rounded-full font-semibold text-center flex items-center justify-center gap-2 shadow-md transition-colors border"
              style={{ backgroundColor: '#1B2030', color: '#EDEFF5', borderColor: 'rgba(255,255,255,0.12)' }}
            >
              <Apple size={16} />
              <span>Download for macOS</span>
              <ArrowUpRight size={16} />
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenDemo) onOpenDemo();
              }}
              className="w-full py-2.5 rounded-full text-sm font-medium transition-colors border"
              style={{ backgroundColor: '#141822', color: '#EDEFF5', borderColor: 'rgba(144,184,0,0.45)' }}
            >
              Try iOS / Android &amp; Demo
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenCustomModal) onOpenCustomModal();
              }}
              className="w-full py-2.5 rounded-full text-sm font-medium transition-colors border"
              style={{ backgroundColor: '#141822', color: '#C5CBE0', borderColor: 'rgba(255,255,255,0.1)' }}
            >
              Create a Charm
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};
