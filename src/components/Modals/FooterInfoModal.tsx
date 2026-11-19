import React, { useState, useEffect } from 'react';
import {
  X,
  HelpCircle,
  Shield,
  BookOpen,
  Download,
  History,
  Compass,
  Layers,
  Sparkles,
  CheckCircle2,
  ExternalLink,
  Laptop,
  Monitor,
  ChevronRight,
  Cpu,
  Heart,
  Terminal,
  Zap,
} from 'lucide-react';
import { sound } from '../../utils/sound';
import { downloadOrbitKeeps } from '../../utils/download';

export type FooterModalTab =
  | 'faq'
  | 'privacy'
  | 'guides'
  | 'install'
  | 'changelog'
  | 'roadmap'
  | 'products'
  | 'collection-guide';

interface FooterInfoModalProps {
  isOpen: boolean;
  initialTab?: FooterModalTab;
  onClose: () => void;
  onOpenCustomModal?: () => void;
  onOpenDemo?: () => void;
}

export const FooterInfoModal: React.FC<FooterInfoModalProps> = ({
  isOpen,
  initialTab = 'faq',
  onClose,
  onOpenCustomModal,
  onOpenDemo,
}) => {
  const [activeTab, setActiveTab] = useState<FooterModalTab>(initialTab);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const tabs: { id: FooterModalTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'faq', label: 'FAQ', icon: HelpCircle },
    { id: 'guides', label: 'Guides & Manuals', icon: BookOpen },
    { id: 'install', label: 'Install Guide', icon: Download },
    { id: 'collection-guide', label: 'Collection Guide', icon: Layers },
    { id: 'changelog', label: 'Changelog', icon: History },
    { id: 'roadmap', label: 'Roadmap', icon: Compass },
    { id: 'privacy', label: 'Privacy & Safety', icon: Shield },
    { id: 'products', label: 'More Products', icon: Sparkles },
  ];

  const faqs = [
    {
      q: 'Does Hangify consume high CPU, GPU, or battery when running?',
      a: 'Virtually zero! Hangify is built from mathematical first-principles using Verlet integration physics. When your desktop charm comes to rest, animation loops automatically pause (0.0% CPU, <30MB RAM footprint). It wakes up only when your cursor passes near or when you give it a playful nudge.',
    },
    {
      q: 'How do I make my charms appear automatically whenever I power on my PC or laptop?',
      a: 'Hangify includes built-in Auto-Launch on Windows Startup. Once installed, it registers safely with your operating system (openAtLogin). Your chosen charm, rope texture, and exact screen position are saved permanently on your hard drive (desktop-charm-config.json) and restore instantly every time you boot up.',
    },
    {
      q: 'Can I hang multiple charms together on the same cord?',
      a: 'Yes! Hangify supports cascading multi-charm rigs. You can suspend 1, 2, or 3 charms connected vertically with realistic golden jump rings and cylindrical end caps. Each charm reacts to the inertia and swing of the charm above it.',
    },
    {
      q: 'Can I upload and use my own personal image or photo as a charm?',
      a: 'Absolutely! You can open the built-in "Hangify Studio" or Custom Charm Creator, upload any PNG, SVG, or JPG from your computer, set the attachment hook point, and preview your own collectible hanging on your desktop in real time.',
    },
    {
      q: 'Does Hangify support multiple monitors, ultra-wide screens, and 4K displays?',
      a: 'Yes. Hangify seamlessly handles multi-monitor workspaces and high-DPI displays. You can adjust the horizontal position slider from 0% to 100% to hang your charm from any display edge or notch.',
    },
    {
      q: 'Is Hangify safe, clean, and private?',
      a: '100% standalone and private. Hangify contains zero trackers, zero telemetry, zero background ads, and requires no cloud account. All your preferences and custom charms stay completely local to your computer.',
    },
  ];

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 backdrop-blur-md p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl max-h-[90vh] bg-[#0E1308] border border-[#90B800]/30 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-neutral-100">
        
        {/* Modal Top Header Bar */}
        <div className="px-6 py-4 bg-[#141C0C] border-b border-[#90B800]/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#90B800] to-[#E1E100] flex items-center justify-center shadow-lg shadow-[#90B800]/20">
              <Sparkles className="w-5 h-5 text-black" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-wider text-white">HANGIFY™</span>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#90B800]/20 text-[#E1E100] border border-[#90B800]/40 uppercase">
                  Documentation & Knowledge Base
                </span>
              </div>
              <p className="text-[11px] text-neutral-400">Complete Guides, FAQs, System Requirements & Policies</p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Left Tab Navigation + Right Content */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* Navigation Sidebar */}
          <div className="w-full md:w-64 bg-[#11170A] border-b md:border-b-0 md:border-r border-[#90B800]/20 p-3 sm:p-4 flex flex-row md:flex-col gap-1.5 overflow-x-auto md:overflow-x-visible shrink-0">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    sound.playClick();
                    setActiveTab(tab.id);
                  }}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all text-left whitespace-nowrap md:whitespace-normal cursor-pointer ${
                    isSelected
                      ? 'bg-[#90B800] text-black shadow-lg shadow-[#90B800]/20'
                      : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}

            <div className="hidden md:block mt-auto p-3 rounded-2xl bg-black/40 border border-[#90B800]/20">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-[#90B800] animate-pulse" />
                <span className="text-[11px] font-bold text-white">Hangify v2.4.0</span>
              </div>
              <p className="text-[10px] text-neutral-400">60 FPS Verlet Physics Engine</p>
            </div>
          </div>

          {/* Right Main Content Scroll Area */}
          <div className="flex-1 p-6 sm:p-8 overflow-y-auto">
            
            {/* 1. FAQ TAB */}
            {activeTab === 'faq' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-black text-white flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-[#90B800]" />
                    Frequently Asked Questions
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    Everything you need to know about Hangify physics, system performance, and desktop setup.
                  </p>
                </div>

                <div className="space-y-3">
                  {faqs.map((item, idx) => {
                    const isOpenFaq = expandedFaq === idx;
                    return (
                      <div
                        key={idx}
                        className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden transition-colors hover:border-[#90B800]/40"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setExpandedFaq(isOpenFaq ? null : idx);
                          }}
                          className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-bold text-sm text-white cursor-pointer"
                        >
                          <span>{item.q}</span>
                          <span
                            className={`w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-xs shrink-0 transition-transform ${
                              isOpenFaq ? 'rotate-90 text-[#90B800]' : 'text-neutral-400'
                            }`}
                          >
                            <ChevronRight size={14} />
                          </span>
                        </button>
                        {isOpenFaq && (
                          <div className="px-5 pb-4 text-xs text-neutral-300 leading-relaxed border-t border-white/5 pt-3">
                            {item.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. GUIDES & MANUALS TAB */}
            {activeTab === 'guides' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-black text-white flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#90B800]" />
                    User & Customization Guides
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    Learn how to master physics nudging, cascading charms, and custom artwork imports.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl bg-[#141C0C] border border-[#90B800]/20 space-y-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#90B800]/20 border border-[#90B800]/40 flex items-center justify-center text-[#E1E100]">
                      <Zap size={18} />
                    </div>
                    <h4 className="text-sm font-bold text-white">1. Realtime Physics Nudging</h4>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      Click and hold any charm to swing it. Move your cursor gently nearby to induce harmonic atmospheric drift, or drag upwards to tuck the cord into your monitor bezel.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#141C0C] border border-[#90B800]/20 space-y-2.5">
                    <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300">
                      <Layers size={18} />
                    </div>
                    <h4 className="text-sm font-bold text-white">2. Multi-Charm Cascading</h4>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      Select 2 or 3 slots in Hangify Studio. The top charm connects to the ceiling cord, while subsequent charms attach via golden jump rings and metal caps, swinging in coupled double pendulum physics.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#141C0C] border border-[#90B800]/20 space-y-2.5">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300">
                      <Sparkles size={18} />
                    </div>
                    <h4 className="text-sm font-bold text-white">3. Custom Charm Creation</h4>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      Use transparent PNG or SVG images (512×512 recommended). Use our Creator Studio to position the hook ring anchor point at the top center of your custom artwork.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenCustomModal?.();
                      }}
                      className="text-xs font-bold text-[#E1E100] hover:underline flex items-center gap-1 cursor-pointer pt-1"
                    >
                      Open Custom Charm Studio <ExternalLink size={12} />
                    </button>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#141C0C] border border-[#90B800]/20 space-y-2.5">
                    <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300">
                      <Monitor size={18} />
                    </div>
                    <h4 className="text-sm font-bold text-white">4. Multi-Monitor Setup</h4>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      Use the horizontal positioning slider (0% to 100%) to position the hanging anchor anywhere along your screen width, including dual-display setups or around webcams.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 3. INSTALL GUIDE TAB */}
            {activeTab === 'install' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-black text-white flex items-center gap-2">
                    <Download className="w-5 h-5 text-[#90B800]" />
                    Installation Guide & System Requirements
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    Easy step-by-step instructions to set up Hangify on Windows and macOS.
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Windows Setup Card */}
                  <div className="p-5 rounded-2xl bg-[#141C0C] border border-[#90B800]/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5 text-sm font-bold text-white">
                        <Laptop className="w-4 h-4 text-[#90B800]" />
                        Windows x64 & Windows ARM64 Setup
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#90B800]/20 text-[#E1E100]">
                        Windows 10 / 11
                      </span>
                    </div>

                    <ol className="text-xs text-neutral-300 space-y-2 list-decimal list-inside leading-relaxed">
                      <li>
                        Download the Windows setup package using the button below or from the main banner.
                      </li>
                      <li>
                        Run <code className="text-[#E1E100] bg-black/40 px-1 rounded">Hangify-Windows-2.4.0-Setup.exe</code>.
                      </li>
                      <li>
                        If Windows SmartScreen displays <em>"Windows protected your PC"</em>, click{' '}
                        <strong className="text-white">"More info"</strong> and then{' '}
                        <strong className="text-white">"Run anyway"</strong> (this appears on newly published independent software).
                      </li>
                      <li>
                        Hangify will start immediately with Spider-Man swinging from your top screen edge.
                      </li>
                      <li>
                        Right-click the system tray icon or click the charm to open the configuration menu.
                      </li>
                    </ol>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => downloadOrbitKeeps({ platform: 'windows' })}
                        className="px-4 py-2 rounded-xl bg-[#90B800] text-black font-extrabold text-xs hover:brightness-110 transition-all flex items-center gap-2 cursor-pointer shadow-md"
                      >
                        <Download size={14} /> Download Windows Setup (v2.4.0)
                      </button>
                    </div>
                  </div>

                  {/* macOS Setup Card */}
                  <div className="p-5 rounded-2xl bg-[#141C0C] border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5 text-sm font-bold text-white">
                        <Laptop className="w-4 h-4 text-neutral-300" />
                        macOS Setup (Apple Silicon & Intel)
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-neutral-300">
                        macOS 12+
                      </span>
                    </div>

                    <ol className="text-xs text-neutral-300 space-y-2 list-decimal list-inside leading-relaxed">
                      <li>Download the Hangify <code className="text-white bg-black/40 px-1 rounded">.dmg</code> file.</li>
                      <li>Drag <strong className="text-white">Hangify.app</strong> into your Applications folder.</li>
                      <li>Open Hangify from Applications or Launchpad.</li>
                      <li>Ensure Accessibility permissions are granted if prompted to enable physics dragging.</li>
                    </ol>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => downloadOrbitKeeps({ platform: 'mac' })}
                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-extrabold text-xs transition-colors flex items-center gap-2 cursor-pointer"
                      >
                        <Download size={14} /> Download macOS DMG
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. COLLECTION GUIDE TAB */}
            {activeTab === 'collection-guide' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-black text-white flex items-center gap-2">
                    <Layers className="w-5 h-5 text-[#90B800]" />
                    Complete Curated Collectibles Directory
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    Over 160+ charms organized across 8 hand-curated thematic categories.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1.5">
                    <span className="text-[#90B800] font-bold text-[10px] uppercase tracking-wider">Collection 01</span>
                    <h4 className="text-white font-extrabold text-sm">Protection & Good Luck</h4>
                    <p className="text-neutral-300 leading-relaxed">
                      Nazar boncuğu evil-eye amulet, Golden Hamsa Hand, Nimbu Mirchi, and traditional warding charms.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1.5">
                    <span className="text-red-400 font-bold text-[10px] uppercase tracking-wider">Collection 02</span>
                    <h4 className="text-white font-extrabold text-sm">Marvel Legends</h4>
                    <p className="text-neutral-300 leading-relaxed">
                      Thor Hammer (Mjölnir), Captain America Shield, Iron Man Helmet, Spider-Man Swinging, Hulk Fist.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1.5">
                    <span className="text-blue-400 font-bold text-[10px] uppercase tracking-wider">Collection 03</span>
                    <h4 className="text-white font-extrabold text-sm">DC Universe</h4>
                    <p className="text-neutral-300 leading-relaxed">
                      Bat-Man Batarang & Emblem, Super-Man Crest, Wonder Woman Tiara, The Flash insignia.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1.5">
                    <span className="text-amber-400 font-bold text-[10px] uppercase tracking-wider">Collection 04</span>
                    <h4 className="text-white font-extrabold text-sm">Spirituality & Devotion</h4>
                    <p className="text-neutral-300 leading-relaxed">
                      Muruga Golden Vel, Vinayagar Medallion, Sacred Om symbol, Karuppasamy Bronze Statue.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1.5">
                    <span className="text-orange-400 font-bold text-[10px] uppercase tracking-wider">Collection 05</span>
                    <h4 className="text-white font-extrabold text-sm">Anime & Manga</h4>
                    <p className="text-neutral-300 leading-relaxed">
                      Luffy Straw Hat, Zoro Wado Ichimonji, Naruto Uzumaki, Levi Ackerman, Eren Yeager.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1.5">
                    <span className="text-emerald-400 font-bold text-[10px] uppercase tracking-wider">Collection 06</span>
                    <h4 className="text-white font-extrabold text-sm">Football & Sports</h4>
                    <p className="text-neutral-300 leading-relaxed">
                      Cristiano Ronaldo 7 & Bicycle Kick, Lionel Messi 10, Neymar Jr, retro golden trophy medallion.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#141C0C] border border-[#90B800]/20 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white">Browse all 160+ charms interactively</h4>
                    <p className="text-xs text-neutral-400">Open the desktop simulation to test any charm on your cord.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenDemo?.();
                    }}
                    className="px-4 py-2 rounded-xl bg-[#90B800] text-black font-extrabold text-xs hover:brightness-110 transition-all cursor-pointer"
                  >
                    Open Library Demo
                  </button>
                </div>
              </div>
            )}

            {/* 5. CHANGELOG TAB */}
            {activeTab === 'changelog' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-black text-white flex items-center gap-2">
                    <History className="w-5 h-5 text-[#90B800]" />
                    Product Changelog & Updates
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    Continuous updates, performance refinements, and new collectibles.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-[#141C0C] border border-[#90B800]/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-[#E1E100]">v2.4.0 (Latest Release)</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#90B800]/20 text-[#B2DC10]">Current</span>
                    </div>
                    <ul className="text-xs text-neutral-300 space-y-1.5 list-disc list-inside leading-relaxed">
                      <li>Added Founder & Creator photo uploader with instant real-time live preview and server sync.</li>
                      <li>Normalized all charm SVG paths to clean ASCII for 100% Linux/LiteSpeed hosting compatibility.</li>
                      <li>Integrated Windows Auto-Launch on Startup (`openAtLogin: true`).</li>
                      <li>Added local hard-disk configuration storage (`desktop-charm-config.json`).</li>
                      <li>New circular orbital brand favicon across desktop and web application.</li>
                    </ul>
                  </div>

                  <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-white">v2.3.0</span>
                      <span className="text-[10px] text-neutral-400">Previous</span>
                    </div>
                    <ul className="text-xs text-neutral-300 space-y-1.5 list-disc list-inside leading-relaxed">
                      <li>Added 9 photographic rope styles: Golden Chain, Red Silk, Braided Cord, Dark Jute, and Steel Cable.</li>
                      <li>Expanded curated catalog to 160+ charms across 8 cultural and pop themes.</li>
                      <li>Enhanced multi-monitor coordinates and DPI scaling.</li>
                    </ul>
                  </div>

                  <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-white">v2.2.0</span>
                      <span className="text-[10px] text-neutral-400">Foundational</span>
                    </div>
                    <ul className="text-xs text-neutral-300 space-y-1.5 list-disc list-inside leading-relaxed">
                      <li>Introduced Verlet integration physics engine for true 60 FPS pendulum inertia.</li>
                      <li>Added audio sound effects for charm clicks, swing nudges, and cord snaps.</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* 6. ROADMAP TAB */}
            {activeTab === 'roadmap' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-black text-white flex items-center gap-2">
                    <Compass className="w-5 h-5 text-[#90B800]" />
                    Hangify Development Roadmap
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    What’s coming next to your desktop screen in 2027.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-[#141C0C] border border-[#90B800]/30 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#90B800] text-black">Q1 2027</span>
                      <h4 className="text-sm font-bold text-white">Interactive Physics Desktop Widgets</h4>
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      Hanging weather medallions that shift with local forecasts, analog clock pendulums, and Spotify/Apple Music vinyl record charms that spin when sound is playing.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-neutral-300">Q2 2027</span>
                      <h4 className="text-sm font-bold text-white">Community Charm Workshop</h4>
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      Publish and discover user-created charms, vote on community designs, and install one-click packs created by digital artists worldwide.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-neutral-300">Q3 2027</span>
                      <h4 className="text-sm font-bold text-white">Native Linux Release (.deb, .rpm, Flatpak)</h4>
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      Bringing full desktop hanging physics to Ubuntu, Fedora, and Arch with seamless Wayland and X11 floating window overlay support.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 7. PRIVACY TAB */}
            {activeTab === 'privacy' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-black text-white flex items-center gap-2">
                    <Shield className="w-5 h-5 text-emerald-400" />
                    Privacy & Standalone Software Charter
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    Your desktop is your sanctuary. Hangify is engineered to keep it that way.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-[#141C0C] border border-emerald-500/20 space-y-2">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-emerald-400" />
                      Zero Telemetry & Zero Activity Tracking
                    </h4>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      Hangify does not record keystrokes, does not read desktop files, and does not monitor screen contents. It only renders your charm asset on an unobtrusive transparent canvas.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#141C0C] border border-emerald-500/20 space-y-2">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-emerald-400" />
                      100% Local Hard-Disk Storage
                    </h4>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      All preferences, chosen charms, rope lengths, and custom uploaded images are stored strictly on your local computer. No cloud sync is required for the desktop app.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#141C0C] border border-emerald-500/20 space-y-2">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-emerald-400" />
                      Complete Offline Functionality
                    </h4>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      Once downloaded, Hangify does not require an internet connection to run. You can use it on airplanes, remote cabins, or air-gapped workstations without interruption.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 8. MORE PRODUCTS TAB */}
            {activeTab === 'products' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-black text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#90B800]" />
                    Hangify Ecosystem & Products
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    Explore our suite of desktop aesthetics and interactive physics tools.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl bg-[#141C0C] border border-[#90B800]/20 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white">Hangify Desktop Core</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#90B800]/20 text-[#B2DC10]">Available</span>
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      The flagship desktop software for Windows 10/11 and macOS. Runs quietly at your screen edge with zero CPU footprint.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#141C0C] border border-[#90B800]/20 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white">Hangify Creator Studio</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300">Live in Browser</span>
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      An interactive design workspace to craft custom charms, set attachment hooks, and preview physics swings directly on the web.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenCustomModal?.();
                      }}
                      className="text-xs font-bold text-[#E1E100] hover:underline flex items-center gap-1 cursor-pointer pt-1"
                    >
                      Open Creator Studio <ExternalLink size={12} />
                    </button>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#141C0C] border border-[#90B800]/20 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white">Hangify Verlet Engine</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300">Open Core</span>
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      Mathematical pendulum and rope physics solver built for 60 FPS real-time rendering with quadratic Bezier curvature.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#141C0C] border border-[#90B800]/20 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white">Hangify Custom Rig Kit</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-400/20 text-purple-300">Assets</span>
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      High-resolution 3D connectors, golden jump rings, metal end caps, and 9 photographic rope textures for creators.
                    </p>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Modal Bottom Footer Bar */}
        <div className="px-6 py-3.5 bg-[#141C0C] border-t border-[#90B800]/20 flex items-center justify-between text-xs text-neutral-400">
          <span>Created with passion by Mr. Vinodkumar Jain</span>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
