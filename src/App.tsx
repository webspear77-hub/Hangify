import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar/Navbar';
import { HeroSection } from './components/Hero/HeroSection';
import { StatisticsSection } from './components/Features/StatisticsSection';
import { FeatureCards } from './components/Features/FeatureCards';
import { CollectionCarousel } from './components/Collections/CollectionCarousel';
import { RopeStudio } from './components/RopeStudio/RopeStudio';
import { RealtimePhysicsShowcase } from './components/Physics/RealtimePhysicsShowcase';
import { WhyOrbitKeepsSection } from './components/Features/WhyOrbitKeepsSection';
import { SetupIntegrationSection } from './components/Features/SetupIntegrationSection';
import { CommunityTrustSection } from './components/Features/CommunityTrustSection';
import { CreatorShowcaseSection } from './components/Features/CreatorShowcaseSection';
import { AlwaysInMotionSection } from './components/Features/AlwaysInMotionSection';
import { GrandCtaBanner } from './components/Features/GrandCtaBanner';
import { Footer } from './components/Footer/Footer';
import { DesktopDemoModal } from './components/Modals/DesktopDemoModal';
import { CustomCharmModal } from './components/Modals/CustomCharmModal';
import { DesktopOverlay } from './components/DesktopOverlay/DesktopOverlay';
import { ActivationScreen } from './components/Activation/ActivationScreen';
import { AdminPanelModal } from './components/Admin/AdminPanelModal';
import { Monitor, Sparkles, ShieldCheck } from 'lucide-react';
import { sound } from './utils/sound';
import { trackPageView } from './utils/analytics';

const NativeCompanionGate: React.FC = () => {
  const [status, setStatus] = useState<'checking' | 'locked' | 'active'>('checking');
  const [error, setError] = useState('');

  useEffect(() => {
    const native = (window as any).orbitkeepsNative;
    if (!native?.getActivationStatus) {
      setStatus('active');
      return;
    }
    native
      .getActivationStatus()
      .then((res: any) => {
        if (res && res.activated) {
          setStatus('active');
        } else {
          setError(res?.error || '');
          setStatus('locked');
        }
      })
      .catch(() => setStatus('locked'));
  }, []);

  if (status === 'checking') {
    return (
      <div className="site-theme-bs min-h-screen flex items-center justify-center text-[#98a0b4] text-sm">
        Checking Hangify activation...
      </div>
    );
  }

  if (status === 'locked') {
    return (
      <ActivationScreen
        initialError={error}
        onActivated={() => setStatus('active')}
      />
    );
  }

  return (
    <div className="site-theme-bs min-h-screen text-[#edeff5] selection:bg-[#90b800] selection:text-[#0b0d12]">
      <DesktopDemoModal
        isOpen={true}
        isStandalone={true}
        isNativeApp={true}
        onClose={() => {
          (window as any).orbitkeepsNative?.closeCompanionWindow?.();
        }}
      />
    </div>
  );
};

export const App: React.FC = () => {
  const isNative = typeof window !== 'undefined' && Boolean((window as any).orbitkeepsNative?.isNative);

  // If running inside the installed Electron desktop software:
  // It MUST ONLY open the desktop companion or overlay — NEVER the marketing website!
  if (isNative) {
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const isOverlay =
      params?.get('overlay') === 'true' ||
      params?.get('floating') === 'true' ||
      Boolean((window as any).orbitkeepsNative?.isOverlay);

    if (isOverlay) {
      return <DesktopOverlay />;
    }

    return <NativeCompanionGate />;
  }

  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [isStandaloneApp, setIsStandaloneApp] = useState(false);
  const [isOverlayMode, setIsOverlayMode] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const isAndroidApp = typeof window !== 'undefined' && Boolean((window as any).HangifyAndroid);
  const openAppView = () => {
    sound.playClick();
    setIsStandaloneApp(true);
    try {
      window.history.replaceState(null, '', '/?app=true');
    } catch {}
  };

  // Track page view on first visit
  useEffect(() => {
    trackPageView('Home');
  }, []);

  // Check URL query parameters and hash for direct UI testing without download:
  // Examples:
  // - http://localhost:5173/?admin=true or #admin
  // - http://localhost:5173/?app=true
  // - http://localhost:5173/?overlay=true
  // - http://localhost:5173/?demo=true
  // - http://localhost:5173/#app
  // - http://localhost:5173/#demo
  useEffect(() => {
    const checkDirectUiLinks = () => {
      const params = new URLSearchParams(window.location.search);
      const hash = window.location.hash.toLowerCase();

      if (
        params.get('admin') === 'true' ||
        params.get('portal') === 'admin' ||
        params.get('owner') === 'true' ||
        hash === '#secret-admin' ||
        hash === '#admin' ||
        hash === '#panel'
      ) {
        setIsAdminOpen(true);
      } else if (
        params.get('overlay') === 'true' ||
        params.get('floating') === 'true' ||
        hash === '#overlay' ||
        hash === '#floating'
      ) {
        setIsOverlayMode(true);
      } else if (
        params.get('app') === 'true' ||
        params.get('standalone') === 'true' ||
        params.get('view') === 'app' ||
        params.get('software') === 'true' ||
        hash === '#app' ||
        hash === '#software' ||
        window.matchMedia?.('(display-mode: standalone)')?.matches ||
        (window.navigator as any)?.standalone === true
      ) {
        setIsStandaloneApp(true);
      } else if (
        params.get('demo') === 'true' ||
        hash === '#demo' ||
        hash === '#preview'
      ) {
        setIsDemoModalOpen(true);
      }
    };

    checkDirectUiLinks();
    window.addEventListener('hashchange', checkDirectUiLinks);

    // Secret Owner Shortcut: Press Ctrl + Shift + A (or Cmd + Shift + A) to open Admin Portal
    const handleSecretKeyCombination = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        sound.playChime();
        setIsAdminOpen(true);
      }
    };
    window.addEventListener('keydown', handleSecretKeyCombination);

    return () => {
      window.removeEventListener('hashchange', checkDirectUiLinks);
      window.removeEventListener('keydown', handleSecretKeyCombination);
    };
  }, []);

  // If in transparent desktop overlay mode (hanging charm on Windows screen)
  if (isOverlayMode) {
    return <DesktopOverlay />;
  }

  // If in standalone software app mode (direct link testing / iPad PWA)
  if (isStandaloneApp) {
    return (
      <div className="site-theme-bs min-h-screen text-[#edeff5] selection:bg-[#90b800] selection:text-[#0b0d12]">
        <DesktopDemoModal
          isOpen={true}
          isStandalone={true}
          onClose={() => {
            sound.playClick();
            setIsStandaloneApp(false);
            window.history.replaceState(null, '', window.location.pathname);
          }}
        />
      </div>
    );
  }

  return (
    <div className="site-theme-bs min-h-screen text-[#edeff5] selection:bg-[#90b800] selection:text-[#0b0d12] font-sans relative overflow-x-hidden">
      {/* Top Fixed / Sticky Navigation Bar */}
      <Navbar
        onOpenDemo={() => setIsDemoModalOpen(true)}
        onOpenCustomModal={() => setIsCustomModalOpen(true)}
        onOpenStandalone={openAppView}
      />

      {/* Main Content Sections */}
      <main>
        {/* 1. Hero Section (Matching Screenshot 1) */}
        <HeroSection onOpenDemo={() => setIsDemoModalOpen(true)} />

        {/* 2. Features Introduction & 4 Statistics (Matching Screenshot 2) */}
        <StatisticsSection />

        {/* 3. Three Large Feature Cards (Matching Screenshot 3) */}
        <FeatureCards
          onOpenCustomModal={() => setIsCustomModalOpen(true)}
          onOpenDemo={() => setIsDemoModalOpen(true)}
        />

        {/* 4. Collections Section & Carousel (Matching Screenshots 4 & 5) */}
        <CollectionCarousel
          onOpenDemo={() => setIsDemoModalOpen(true)}
          onOpenCustomModal={() => setIsCustomModalOpen(true)}
        />

        {/* 5. Rope Studio Section (9 Materials & Live Physics Rig) */}
        <RopeStudio />

        {/* 6. Real-Time Rope Physics Showcase (Matching User Images 1 & 2) */}
        <RealtimePhysicsShowcase />

        {/* 7. Why OrbitKeeps Section (Matching User Reference Image) */}
        <WhyOrbitKeepsSection />

        {/* 8. Works With Your Setup (Desktop Integration Section) */}
        <SetupIntegrationSection />

        {/* 9. Community & Trust Section (Real people, Active development) */}
        <CommunityTrustSection />

        {/* 9.5 Creator Showcase Section - Mr. Vinodkumar Jain */}
        <CreatorShowcaseSection onOpenDemo={() => setIsDemoModalOpen(true)} />

        {/* 10. Always In Motion Section (Current Releases & Roadmap) */}
        <AlwaysInMotionSection />

        {/* 11. Grand Radiant Banner */}
        <GrandCtaBanner onOpenDemo={() => setIsDemoModalOpen(true)} />
      </main>

      {/* Modern Light Clean Footer */}
      <Footer
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenCustomModal={() => setIsCustomModalOpen(true)}
        onOpenDemo={() => setIsDemoModalOpen(true)}
      />

      {/* Floating Back-to-App pill (above Hide Charm button on Android) / Direct Software UI Test badge on web */}
      {isAndroidApp ? (
        <div className="fixed bottom-[76px] left-1/2 -translate-x-1/2 z-40">
          <button
            type="button"
            onClick={openAppView}
            className="px-4 py-2 rounded-full bg-[#141822]/95 hover:bg-[#1d2332] border border-[#90B800] text-[#edeff5] text-xs font-bold shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md flex items-center gap-2 whitespace-nowrap transition-all active:scale-95"
          >
            <Sparkles size={13} className="text-[#b7e21e] shrink-0" />
            <span>← Back to Hangify App</span>
          </button>
        </div>
      ) : (
        <div className="fixed bottom-6 right-6 z-40">
          <button
            onClick={openAppView}
            className="group px-4 py-2.5 rounded-full bg-white/95 hover:bg-neutral-50 border border-[#90B800] hover:border-[#7A9C00] text-[#111827] text-xs font-semibold shadow-[0_10px_30px_rgba(144,184,0,0.25)] backdrop-blur-md flex items-center gap-2.5 transition-all hover:scale-105"
          >
            <div className="w-2 h-2 rounded-full bg-[#90B800] animate-ping" />
            <Monitor size={14} className="text-[#90B800]" />
            <span>Direct Software UI Test</span>
            <span className="text-[10px] text-neutral-600 bg-neutral-100 px-1.5 py-0.5 rounded-md">
              No Download
            </span>
          </button>
        </div>
      )}

      {/* Admin Panel Modal */}
      <AdminPanelModal
        isOpen={isAdminOpen}
        onClose={() => {
          setIsAdminOpen(false);
          if (
            window.location.hash === '#secret-admin' ||
            window.location.hash === '#admin' ||
            window.location.hash === '#panel'
          ) {
            window.history.pushState(null, '', window.location.pathname);
          }
        }}
      />

      {/* Interactive Desktop Simulation Modal */}
      <DesktopDemoModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
      />

      {/* Interactive Custom Charm Creator Modal */}
      <CustomCharmModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
      />
    </div>
  );
};

export default App;
