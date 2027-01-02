import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  RefreshCw,
  Search,
  Star,
  Plus,
  Sliders,
  Sparkles,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Monitor,
  Apple,
  Smartphone,
  Tablet,
  Volume2,
  Check,
  Smile,
  ArrowUp,
  ArrowDown,
  Wand2,
  HelpCircle,
  RotateCcw,
  Folder,
  Undo2,
  Redo2,
  Image as ImageIcon,
  Edit3,
  Loader2,
  CheckSquare,
  Square,
  Trash2,
  Download,
  Heart,
  Minus,
  Maximize2,
  Minimize2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { RealisticHangingCharm, RopeStyle, getDefaultRopeWidth, registerCustomCharmConfig, ROPE_IMAGE_PATHS } from '../Physics/RealisticHangingCharm';
import { sound, getCharmSound } from '../../utils/sound';
import { ImageSvgPicture } from '../../utils/imageSvgPicture';
import { FrameAudit, LiveObjects, globalFrameAudit } from '../../utils/frameAudit';
import { globalDisplayTiming } from '../../utils/displayTiming';
import { downloadOrbitKeeps, Platform } from '../../utils/download';
import { getApiUrl } from '../../utils/apiBase';
import { HanglyPrimaryButton, HanglySecondaryButton } from '../UI/HanglyButtons';
import { AppIconImage, AppInfo, SupportCard } from '../../utils/appIconImage';
import { SupportSheet } from './SupportSheet';
import {
  ALL_CHARMS_CATALOG,
  CHARM_CATEGORIES,
  CATEGORY_SECTION_TITLES,
  LibraryCharmItem,
  registerCustomCharm,
  deleteCustomCharm,
} from '../../data/charmsCatalog';
import { getCharmAnchor } from '../../data/charmAnchors';
import { clockFaceFor } from '../../data/clockCharms';
import ClockHandsOverlay from '../Physics/ClockHandsOverlay';
import { CATEGORY_FEED_CARDS, CategoryFeedCardItem } from '../../data/categoryCardsData';
import { processCharmImage, IsolationMode } from '../../utils/backgroundRemoval';
import { CharmThumbnails } from '../../utils/charmThumbnails';
import { RopeSwatches } from '../../utils/ropeSwatches';
import { getAssetUrl } from '../../utils/assetUrl';

// High-DPI authentic rope swatch component (Hangly RopeSwatches.cs)
const RopeSwatchImage: React.FC<{
  style: RopeStyle;
  alt: string;
  className?: string;
}> = ({
  style,
  alt,
  className = 'w-full h-full object-contain filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.9)]',
}) => {
  const [src, setSrc] = useState<string>(() => RopeSwatches.cachedPathFor(style) || ROPE_IMAGE_PATHS[style] || '/ropes/thread.png');

  useEffect(() => {
    let active = true;
    RopeSwatches.pathFor(style).then((url) => {
      if (active && url) setSrc(url);
    });
    return () => {
      active = false;
    };
  }, [style]);

  return <img src={src} alt={alt} className={className} loading="lazy" />;
};

// High-DPI authentic charm thumbnail component (direct URI loading + robust fallback)
const CharmThumbnailImage = React.memo<{
  charm: LibraryCharmItem;
  className?: string;
}>(({
  charm,
  className = 'max-h-full max-w-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.7)] group-hover:scale-110 transition-transform duration-200',
}) => {
  const [src, setSrc] = useState<string>(() => getAssetUrl(charm.icon));
  const [attempt, setAttempt] = useState(0);
  const clockFace = clockFaceFor(charm.id) || clockFaceFor(charm.icon);

  useEffect(() => {
    setSrc(getAssetUrl(charm.icon));
    setAttempt(0);
  }, [charm.id, charm.icon]);

  const imgEl = (
    <img
      src={src}
      alt={charm.name}
      className={clockFace ? 'w-full h-full object-contain filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.7)]' : className}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (attempt === 0) {
          // Attempt 1: Raw relative path without leading slash
          setAttempt(1);
          const raw = charm.icon.replace(/^\/+/, '');
          setSrc(`./${raw}`);
        } else if (attempt === 1) {
          // Attempt 2: Cached path if available
          setAttempt(2);
          const cached = CharmThumbnails.cachedPathFor(charm);
          if (cached) setSrc(cached);
        }
      }}
    />
  );

  if (!clockFace) return imgEl;

  return (
    <div
      className="relative max-h-full max-w-full h-full flex items-center justify-center group-hover:scale-110 transition-transform duration-200"
      style={{ aspectRatio: `${clockFace.vbWidth} / ${clockFace.vbHeight}` }}
    >
      {imgEl}
      <ClockHandsOverlay face={clockFace} />
    </div>
  );
});

interface DesktopDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  isStandalone?: boolean;
  isNativeApp?: boolean;
}

type MainTab = 'library' | 'create' | 'appearance' | 'about';
type LibrarySubTab = 'charms' | 'ropes';

// Authentic Library Charms Catalog (All 161 charms across all categories)
const charmsCatalog: LibraryCharmItem[] = ALL_CHARMS_CATALOG;

// Canonical charm finder supporting canonical IDs and legacy aliases
function findCharm(id: string): LibraryCharmItem {
  if (!id) return charmsCatalog[0];
  const canonical =
    id === 'hulk' ? 'hulkFist' :
    id === 'ironman-helmet' ? 'ironManHelmet' :
    id === 'spiderman-swinging' || id === 'spiderman-hanging' ? 'spiderManSwinging' :
    id === 'spiderman' ? 'spiderMan' :
    id === 'captain-shield' ? 'captainAmericaShield' :
    id === 'thor-hammer' ? 'thorHammer' :
    id === 'evil-eye' ? 'nazar' : id;

  const exact = charmsCatalog.find((c) => c.id === canonical || c.id === id);
  if (exact) return exact;
  const lower = canonical.toLowerCase();
  const matchLower = charmsCatalog.find((c) => c.id.toLowerCase() === lower);
  if (matchLower) return matchLower;
  const clean = lower.replace(/[^a-z0-9]/g, '');
  const matchClean = charmsCatalog.find((c) => c.id.toLowerCase().replace(/[^a-z0-9]/g, '') === clean);
  if (matchClean) return matchClean;
  return charmsCatalog[0];
}

export const DesktopDemoModal: React.FC<DesktopDemoModalProps> = ({
  isOpen,
  onClose,
  isStandalone = false,
  isNativeApp = false,
}) => {
  const isNative = isNativeApp || (typeof window !== 'undefined' && Boolean((window as any).orbitkeepsNative?.isNative));
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<MainTab>('library');
  const [librarySubTab, setLibrarySubTab] = useState<LibrarySubTab>('charms');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const categoryCarouselRef = useRef<HTMLDivElement | null>(null);
  const categoryPillsRef = useRef<HTMLDivElement | null>(null);
  const [carouselScrollProgress, setCarouselScrollProgress] = useState(0);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(
    new Set(['hulkFist', 'spiderManSwinging', 'captainAmericaShield', 'pikachu', 'airJordan1Chicago'])
  );

  // Ropes View State (Matching CustomizeWindow.xaml.cs RefreshRopes / RopeFilter)
  const [favoriteRopes, setFavoriteRopes] = useState<Set<RopeStyle>>(
    new Set(['thread', 'gold-chain', 'leather'])
  );
  const [ropeFilter, setRopeFilter] = useState<'all' | 'favourites'>('all');

  // Custom Charm Deletion Confirmation Dialog (ConfirmAndDeleteAsync)
  const [deleteConfirmCharm, setDeleteConfirmCharm] = useState<LibraryCharmItem | null>(null);

  // Right-click context flyout state (CharmTemplate ContextFlyout)
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    charm: LibraryCharmItem;
  } | null>(null);

  // Multi-Charm Slots State (1, 2, or 3 charms)
  // Default to 1st charm only on startup as requested
  const [charmSlotsCount, setCharmSlotsCount] = useState<1 | 2 | 3>(1);
  const [slotCharmIds, setSlotCharmIds] = useState<string[]>([
    'hulkFist',
    'ironManHelmet',
    'spiderManSwinging',
  ]);
  const [activeSlotIndex, setActiveSlotIndex] = useState<number>(0); // 1st charm active initially

  // Rope Style & Appearance Physics State
  // Persistent selected rope: User's chosen style is preserved across charm clicks
  const [selectedRopeStyle, setSelectedRopeStyle] = useState<RopeStyle>('thread');
  const [charmSizePercent, setCharmSizePercent] = useState<number>(145); // 145% matching Image 2
  const [horizontalPosPercent, setHorizontalPosPercent] = useState<number>(93); // 93% matching Image 2
  const [verticalOffsetPx, setVerticalOffsetPx] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('orbitkeeps_vertical_offset');
      return saved !== null ? Number(saved) : 0;
    } catch {
      return 0;
    }
  });
  const [charmOpacity, setCharmOpacity] = useState<number>(100); // 100% matching Image 2
  const [ropeLengthPx, setRopeLengthPx] = useState<number>(105); // 105% matching Image 2
  const [ropeWidthPx, setRopeWidthPx] = useState<number>(8.5);
  const [glowIntensity, setGlowIntensity] = useState<'off' | 'soft' | 'strong'>('off'); // Off matching Image 2
  const [ropeType, setRopeType] = useState<'standard' | 'elastic'>('standard');
  const [mouseInteraction, setMouseInteraction] = useState<'normal' | 'reactive'>('reactive');
  // Desktop charm visibility - always starts ON when Hangify launches so the charm hangs
  // immediately on the desktop; users can toggle it off anytime during the session.
  const [showCharmOnDesktop, setShowCharmOnDesktop] = useState<boolean>(true);
  const [resetDefaultsToast, setResetDefaultsToast] = useState(false);
  const [isPrivacyExpanded, setIsPrivacyExpanded] = useState(false);

  // Reset Position Handler (Matching Image 2 button)
  const handleResetPosition = () => {
    sound.playClick();
    setHorizontalPosPercent(88);
    setVerticalOffsetPx(0);
    try {
      localStorage.setItem('orbitkeeps_vertical_offset', '0');
    } catch {}
  };

  // Live Preview Stage visibility (Hidden by default on startup for full big screen attractive view)
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [showGetAppMenu, setShowGetAppMenu] = useState(false);
  const [mobileInstallGuide, setMobileInstallGuide] = useState<null | 'android' | 'ios'>(null);
  const isAndroidApp = typeof window !== 'undefined' && Boolean((window as any).HangifyAndroid);
  const isMobileDevice =
    isAndroidApp ||
    (typeof window !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent));
  const maxCharmSize = isMobileDevice ? 300 : 180;

  // Window Maximized State (supports native desktop Electron & web fullscreen)
  const [isWindowMaximized, setIsWindowMaximized] = useState(false);

  useEffect(() => {
    const native = (window as any).orbitkeepsNative;
    if (native && native.onMaximizedChange) {
      native.onMaximizedChange((maximized: boolean) => {
        setIsWindowMaximized(maximized);
      });
    }
    if (native && native.isMaximized) {
      native.isMaximized().then((m: boolean) => {
        if (typeof m === 'boolean') setIsWindowMaximized(m);
      }).catch(() => {});
    }

    const handleFsChange = () => {
      setIsWindowMaximized(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, [isNative]);

  const handleMaximize = () => {
    sound.playClick();
    if (isNative && (window as any).orbitkeepsNative?.maximizeCompanionWindow) {
      (window as any).orbitkeepsNative.maximizeCompanionWindow();
    } else {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().then(() => setIsWindowMaximized(true)).catch(() => {
          setIsWindowMaximized((prev) => !prev);
        });
      } else {
        document.exitFullscreen?.().then(() => setIsWindowMaximized(false)).catch(() => {
          setIsWindowMaximized((prev) => !prev);
        });
      }
    }
  };

  // Window Behaviour Toggles - with localStorage persistence & native sync
  const [alwaysOnTop, setAlwaysOnTop] = useState(() => {
    try {
      const saved = localStorage.getItem('orbitkeeps_always_on_top');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });
  const [onTheDesktop, setOnTheDesktop] = useState(() => {
    try {
      const saved = localStorage.getItem('orbitkeeps_on_the_desktop');
      return saved !== null ? saved === 'true' : false;
    } catch {
      return false;
    }
  });
  const [launchAtLogin, setLaunchAtLogin] = useState(() => {
    try {
      const saved = localStorage.getItem('orbitkeeps_launch_at_login');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });
  const [autoHideFullscreen, setAutoHideFullscreen] = useState(() => {
    try {
      const saved = localStorage.getItem('orbitkeeps_autohide_fullscreen');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });
  const [spiderManEntrance, setSpiderManEntrance] = useState(() => {
    try {
      const saved = localStorage.getItem('orbitkeeps_spiderman_entrance');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });
  const [swingOnLaunch, setSwingOnLaunch] = useState(() => {
    try {
      const saved = localStorage.getItem('orbitkeeps_swing_on_launch');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });
  const [soundVolume, setSoundVolume] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('orbitkeeps_sound_volume');
      return saved !== null ? Number(saved) : 85;
    } catch {
      return 85;
    }
  });
  const [username, setUsername] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('orbitkeeps_username');
      return saved || 'Vinodkumar';
    } catch {
      return 'Vinodkumar';
    }
  });

  // Query native system login item settings and persistent charm config on start
  useEffect(() => {
    const native = (window as any).orbitkeepsNative;
    if (native && native.getLaunchAtLogin) {
      native.getLaunchAtLogin().then((val: boolean) => {
        if (typeof val === 'boolean') {
          setLaunchAtLogin(val);
        }
      }).catch(() => {});
    }

    if (native && native.getInitialCharmConfig) {
      native.getInitialCharmConfig().then((cfg: any) => {
        if (cfg && cfg.charmIds && cfg.charmIds.length > 0) {
          setSlotCharmIds((prev) => {
            const merged = [...prev];
            cfg.charmIds.forEach((id: string, idx: number) => {
              if (idx < merged.length) merged[idx] = id;
            });
            return merged;
          });
          if (cfg.ropeLength) setRopeLengthPx(cfg.ropeLength);
          if (cfg.ropeWidth) setRopeWidthPx(cfg.ropeWidth);
          if (cfg.ropeStyle) setSelectedRopeStyle(cfg.ropeStyle);
          if (cfg.scale) setCharmSizePercent(Math.round(cfg.scale * 100));
          if (cfg.anchorXRatio) setHorizontalPosPercent(Math.round(cfg.anchorXRatio * 100));
          if (cfg.verticalOffset !== undefined) setVerticalOffsetPx(cfg.verticalOffset);
          if (cfg.opacity !== undefined) setCharmOpacity(cfg.opacity);
          if (cfg.glow) setGlowIntensity(cfg.glow);
          setShowCharmOnDesktop(true);
          try { localStorage.setItem('orbitkeeps_show_charm', 'true'); } catch {}
        }
      }).catch(() => {});
    }
  }, []);

  // Hide / show the charm on the desktop. The config effect below already carries
  // `visible: showCharmOnDesktop` to the overlay window and to disk, so this only has
  // to remember the choice.
  const handleToggleShowCharm = (val: boolean) => {
    setShowCharmOnDesktop(val);
    try { localStorage.setItem('orbitkeeps_show_charm', String(val)); } catch {}
  };

  const handleToggleAlwaysOnTop = (val: boolean) => {
    setAlwaysOnTop(val);
    if (val) {
      setOnTheDesktop(false);
      try { localStorage.setItem('orbitkeeps_on_the_desktop', 'false'); } catch {}
    }
    try { localStorage.setItem('orbitkeeps_always_on_top', String(val)); } catch {}
    const native = (window as any).orbitkeepsNative;
    if (native?.setAlwaysOnTop) {
      native.setAlwaysOnTop(val);
    }
  };

  const handleToggleOnTheDesktop = (val: boolean) => {
    setOnTheDesktop(val);
    if (val) {
      setAlwaysOnTop(false);
      try { localStorage.setItem('orbitkeeps_always_on_top', 'false'); } catch {}
    }
    try { localStorage.setItem('orbitkeeps_on_the_desktop', String(val)); } catch {}
    const native = (window as any).orbitkeepsNative;
    if (native?.setOnDesktop) {
      native.setOnDesktop(val);
    }
  };

  const handleToggleLaunchAtLogin = (val: boolean) => {
    setLaunchAtLogin(val);
    try { localStorage.setItem('orbitkeeps_launch_at_login', String(val)); } catch {}
    const native = (window as any).orbitkeepsNative;
    if (native?.setLaunchAtLogin) {
      native.setLaunchAtLogin(val);
    }
  };

  const handleToggleSwingOnLaunch = (val: boolean) => {
    setSwingOnLaunch(val);
    try { localStorage.setItem('orbitkeeps_swing_on_launch', String(val)); } catch {}
  };

  const handleToggleAutoHideFullscreen = (val: boolean) => {
    setAutoHideFullscreen(val);
    try { localStorage.setItem('orbitkeeps_autohide_fullscreen', String(val)); } catch {}
    const native = (window as any).orbitkeepsNative;
    if (native?.setAutoHideFullscreen) {
      native.setAutoHideFullscreen(val);
    }
  };

  const handleSoundVolumeChange = (val: number) => {
    setSoundVolume(val);
    sound.userVolume = val / 100;
    try { localStorage.setItem('orbitkeeps_sound_volume', String(val)); } catch {}
  };

  const handleUsernameChange = (val: string) => {
    setUsername(val);
    try { localStorage.setItem('orbitkeeps_username', val); } catch {}
  };

  // Real-Time Sync with Floating Desktop Overlay (Smoothed with requestAnimationFrame)
  useEffect(() => {
    const activeIds = slotCharmIds.slice(0, charmSlotsCount);
    const customItems = ALL_CHARMS_CATALOG.filter(
      (c) => c.category === 'Your Own Charms' || c.tags?.includes('custom') || c.id.startsWith('custom-')
    );
    const desktopConfig = {
      charmIds: activeIds,
      customCharms: customItems.map((c) => ({
        id: c.id,
        name: c.name,
        icon: c.icon,
        width: c.width,
        height: c.height,
        anchorXRatio: c.anchorXRatio,
        anchorYRatio: c.anchorYRatio,
      })),
      ropeLength: ropeLengthPx,
      ropeWidth: ropeWidthPx,
      ropeStyle: selectedRopeStyle,
      scale: charmSizePercent / 100,
      anchorXRatio: horizontalPosPercent / 100,
      verticalOffset: verticalOffsetPx,
      opacity: charmOpacity,
      glow: glowIntensity,
      isElastic: ropeType === 'elastic',
      mouseInteraction,
      visible: showCharmOnDesktop,
      swingOnLaunch,
      alwaysOnTop,
      onTheDesktop,
      autoHideFullscreen,
    };

    const animFrame = requestAnimationFrame(() => {
      try {
        localStorage.setItem('orbitkeeps_desktop_config', JSON.stringify(desktopConfig));
        window.dispatchEvent(new CustomEvent('orbitkeeps:charm-changed', { detail: desktopConfig }));
      } catch {}

      const native = (window as any).orbitkeepsNative;
      if (native && native.updateDesktopCharm) {
        native.updateDesktopCharm(desktopConfig);
      }
    });

    return () => cancelAnimationFrame(animFrame);
  }, [
    slotCharmIds,
    charmSlotsCount,
    selectedRopeStyle,
    ropeLengthPx,
    ropeWidthPx,
    charmSizePercent,
    horizontalPosPercent,
    verticalOffsetPx,
    charmOpacity,
    glowIntensity,
    ropeType,
    mouseInteraction,
    showCharmOnDesktop,
    swingOnLaunch,
    alwaysOnTop,
    onTheDesktop,
    autoHideFullscreen,
  ]);

  // Sync AudioService volume with Settings slider (and native Android floating overlay)
  useEffect(() => {
    sound.userVolume = soundVolume / 100;
    const androidBridge = (window as any).HangifyAndroid;
    if (typeof androidBridge?.setSoundVolume === 'function') {
      try {
        androidBridge.setSoundVolume(Math.round(soundVolume));
      } catch {}
    }
  }, [soundVolume]);

  // About Tab State
  interface LiveUpdateInfo {
    hasUpdate: boolean;
    currentVersion: string;
    currentBuild: number;
    latestVersion: string;
    latestBuild: number;
    releaseDate?: string;
    downloadUrl?: string;
    notes?: string;
    changelog?: string[];
    fileSize?: string;
  }
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<LiveUpdateInfo | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [secretsCount, setSecretsCount] = useState<number>(2);
  const [secretMessage, setSecretMessage] = useState<string | null>(null);
  const [lastSecret, setLastSecret] = useState<string | null>(null);
  const [auditActive, setAuditActive] = useState<boolean>(FrameAudit.isEnabled());
  const [auditReportMessage, setAuditReportMessage] = useState<string>('');
  const [isSupportSheetOpen, setIsSupportSheetOpen] = useState(false);

  // Create Studio State (Matching Hangly Reference Images 2, 3, 4, 5, 6)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [createdImageUrl, setCreatedImageUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);
  const [cutoutDimensions, setCutoutDimensions] = useState<{ width: number; height: number }>({ width: 400, height: 400 });
  const [charmAnchor, setCharmAnchor] = useState<{ x: number; y: number }>({ x: 0.5, y: 0.0 });
  const [createViewMode, setCreateViewMode] = useState<'cutout' | 'charm' | 'onrope'>('cutout');
  const [isolationMode, setIsolationMode] = useState<IsolationMode>('auto');
  const [charmNameInput, setCharmNameInput] = useState<string>('');
  const [charmSizeScale, setCharmSizeScale] = useState<number>(12); // Hangly default 12%
  const [charmWeight, setCharmWeight] = useState<number>(1.00); // Hangly default x1.00
  const [charmFill, setCharmFill] = useState<number>(92); // Hangly default 92%
  const [charmMassVal, setCharmMassVal] = useState<number>(3.13); // Hangly default 3.13
  const [charmAnalysedMass, setCharmAnalysedMass] = useState<number>(3.13);
  const [cornerTolerance, setCornerTolerance] = useState<number>(36); // Hangly default 36
  const [isProcessingBg, setIsProcessingBg] = useState<boolean>(false);
  const [isUsedOnRope, setIsUsedOnRope] = useState<boolean>(false);
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);
  const [historyStack, setHistoryStack] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [isSaveSuccessModalOpen, setIsSaveSuccessModalOpen] = useState<boolean>(false);
  const [lastSavedCharm, setLastSavedCharm] = useState<{ id: string; name: string; icon: string; svgMarkup?: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Process uploaded image file through smart background removal
  const handleProcessFile = async (
    file: File,
    mode: IsolationMode = isolationMode,
    fill: number = charmFill,
    weight: number = charmWeight,
    tol: number = cornerTolerance
  ) => {
    setIsProcessingBg(true);
    try {
      const result = await processCharmImage(file, mode, weight, fill, tol);
      setUploadedFile(file);
      setOriginalImageUrl(URL.createObjectURL(file));
      setCreatedImageUrl(result.dataUrl);
      setUploadedFileName(file.name);
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      setCharmNameInput((prev) => prev || cleanName);
      setImageDimensions({ width: result.originalWidth, height: result.originalHeight });
      setCutoutDimensions({ width: result.cutoutWidth, height: result.cutoutHeight });
      setCharmAnchor({ x: result.anchorXRatio, y: result.anchorYRatio });
      setCharmAnalysedMass(result.analyzedMass);
      setCharmMassVal(result.mass);
      setHistoryStack((prev) => [...prev.slice(0, historyIndex + 1), result.dataUrl]);
      setHistoryIndex((prev) => prev + 1);
      sound.playClick();
    } catch (err) {
      console.warn('Background removal error, falling back to raw image:', err);
      try {
        const fallbackUrl = URL.createObjectURL(file);
        setUploadedFile(file);
        setOriginalImageUrl(fallbackUrl);
        setCreatedImageUrl(fallbackUrl);
        setUploadedFileName(file.name);
        const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        setCharmNameInput((prev) => prev || cleanName);
        setImageDimensions({ width: 400, height: 400 });
        setCutoutDimensions({ width: 400, height: 400 });
        setCharmAnchor({ x: 0.5, y: 0.0 });
        setCharmAnalysedMass(1.0);
        setCharmMassVal(1.0);
        sound.playClick();
      } catch (e) {
        console.error('File fallback failed:', e);
      }
    } finally {
      setIsProcessingBg(false);
    }
  };

  // Change background isolation mode (Automatic, Detected subject, Flat background, Keep original)
  const handleIsolationModeChange = async (newMode: IsolationMode) => {
    setIsolationMode(newMode);
    sound.playClick();
    if (uploadedFile) {
      setIsProcessingBg(true);
      try {
        const result = await processCharmImage(uploadedFile, newMode, charmWeight, charmFill, cornerTolerance);
        setCreatedImageUrl(result.dataUrl);
        setCutoutDimensions({ width: result.cutoutWidth, height: result.cutoutHeight });
        setCharmAnchor({ x: result.anchorXRatio, y: result.anchorYRatio });
        setCharmAnalysedMass(result.analyzedMass);
        setCharmMassVal(result.mass);
        setHistoryStack((prev) => [...prev.slice(0, historyIndex + 1), result.dataUrl]);
        setHistoryIndex((prev) => prev + 1);
      } catch (err) {
        console.error('Mode change error:', err);
      } finally {
        setIsProcessingBg(false);
      }
    }
  };

  // Change corner tolerance in Flat background mode
  const handleToleranceChange = async (newTol: number) => {
    setCornerTolerance(newTol);
    if (uploadedFile && isolationMode === 'flat') {
      setIsProcessingBg(true);
      try {
        const result = await processCharmImage(uploadedFile, 'flat', charmWeight, charmFill, newTol);
        setCreatedImageUrl(result.dataUrl);
        setCutoutDimensions({ width: result.cutoutWidth, height: result.cutoutHeight });
        setCharmAnchor({ x: result.anchorXRatio, y: result.anchorYRatio });
        setCharmAnalysedMass(result.analyzedMass);
        setCharmMassVal(result.mass);
      } catch (err) {
        console.error('Tolerance change error:', err);
      } finally {
        setIsProcessingBg(false);
      }
    }
  };

  // Change charm weight multiplier
  const handleWeightChange = (newWeight: number) => {
    setCharmWeight(newWeight);
    setCharmMassVal(Number((charmAnalysedMass * newWeight).toFixed(2)));
  };

  // Change fill percentage (smooth real-time framing at 60fps)
  const handleFillChange = (newFill: number) => {
    setCharmFill(newFill);
  };

  // Equip or unequip custom charm on the main rope
  const handleEquipCreatedCharm = () => {
    if (!createdImageUrl) return;
    const customId = `custom-${Date.now()}`;
    const name = charmNameInput || uploadedFileName || 'Custom Charm';
    const aspect = cutoutDimensions.height > 0 ? (cutoutDimensions.width / cutoutDimensions.height) : (imageDimensions ? imageDimensions.width / imageDimensions.height : 0.8);
    const w = Math.round(118 * aspect);
    const newCharm: LibraryCharmItem = {
      id: customId,
      name,
      category: 'Your Own Charms',
      icon: createdImageUrl,
      tags: ['custom', 'created', 'your own', name],
      width: w,
      height: 118,
      anchorXRatio: charmAnchor.x,
      cordDrawn: false,
    };

    registerCustomCharm(newCharm);
    registerCustomCharmConfig(customId, {
      src: createdImageUrl,
      width: w,
      height: 118,
      attachOffsetX: 0,
      attachOffsetY: 0,
      anchorXRatio: charmAnchor.x,
      anchorYRatio: charmAnchor.y,
      exitXRatio: 0.5,
      exitYRatio: 1.0,
      aspect,
      name,
      cordDrawn: false,
    });

    setSlotCharmIds((prev) => {
      const next = [...prev];
      next[activeSlotIndex] = customId;
      return next;
    });

    setIsUsedOnRope(true);
    setCharmSizePercent(Math.round(charmSizeScale * 9.5));
    setResetKey((k) => k + 1);

    // Immediately sync to desktop overlay
    const allCustomCharms = ALL_CHARMS_CATALOG.filter(
      (c) => c.category === 'Your Own Charms' || c.tags?.includes('custom') || c.id.startsWith('custom-')
    );
    const updatedSlotIds = [...slotCharmIds];
    updatedSlotIds[activeSlotIndex] = customId;
    const activeIds = updatedSlotIds.slice(0, charmSlotsCount);
    const desktopConfig = {
      charmIds: activeIds,
      customCharms: allCustomCharms.map((c) => ({
        id: c.id,
        name: c.name,
        icon: c.icon,
        width: c.width,
        height: c.height,
        anchorXRatio: c.anchorXRatio,
        anchorYRatio: c.anchorYRatio,
      })),
      ropeLength: ropeLengthPx,
      ropeWidth: ropeWidthPx,
      ropeStyle: selectedRopeStyle,
      scale: charmSizePercent / 100,
      anchorXRatio: horizontalPosPercent / 100,
      verticalOffset: verticalOffsetPx,
      opacity: charmOpacity,
      glow: glowIntensity,
      isElastic: ropeType === 'elastic',
      mouseInteraction,
      visible: showCharmOnDesktop,
      swingOnLaunch,
      alwaysOnTop,
      onTheDesktop,
      autoHideFullscreen,
    };
    try {
      localStorage.setItem('orbitkeeps_desktop_config', JSON.stringify(desktopConfig));
      window.dispatchEvent(new CustomEvent('orbitkeeps:charm-changed', { detail: desktopConfig }));
    } catch {}
    const native = (window as any).orbitkeepsNative;
    if (native && native.updateDesktopCharm) {
      native.updateDesktopCharm(desktopConfig);
    }

    sound.playChime();
  };

  // Save custom charm to library, equip it, and trigger the Success Modal Popup
  const handleSaveCharm = () => {
    if (!createdImageUrl) return;
    const customId = `custom-${Date.now()}`;
    const name = charmNameInput || uploadedFileName || 'Custom Charm';
    const aspect = cutoutDimensions.height > 0 ? (cutoutDimensions.width / cutoutDimensions.height) : (imageDimensions ? imageDimensions.width / imageDimensions.height : 0.8);
    const w = Math.round(118 * aspect);
    const newCharm: LibraryCharmItem = {
      id: customId,
      name,
      category: 'Your Own Charms',
      icon: createdImageUrl,
      tags: ['custom', 'created', 'your own', name],
      width: w,
      height: 118,
      anchorXRatio: charmAnchor.x,
      anchorYRatio: charmAnchor.y,
      cordDrawn: false,
    };

    registerCustomCharm(newCharm);
    registerCustomCharmConfig(customId, {
      src: createdImageUrl,
      width: w,
      height: 118,
      attachOffsetX: 0,
      attachOffsetY: 0,
      anchorXRatio: charmAnchor.x,
      anchorYRatio: charmAnchor.y,
      exitXRatio: 0.5,
      exitYRatio: 1.0,
      aspect,
      name,
      cordDrawn: false,
    });

    setSlotCharmIds((prev) => {
      const next = [...prev];
      next[activeSlotIndex] = customId;
      return next;
    });

    setIsUsedOnRope(true);
    setCharmSizePercent(Math.round(charmSizeScale * 9.5));
    setResetKey((k) => k + 1);

    // Immediately sync to desktop overlay
    const allCustomCharms = ALL_CHARMS_CATALOG.filter(
      (c) => c.category === 'Your Own Charms' || c.tags?.includes('custom') || c.id.startsWith('custom-')
    );
    const updatedSlotIds = [...slotCharmIds];
    updatedSlotIds[activeSlotIndex] = customId;
    const activeIds = updatedSlotIds.slice(0, charmSlotsCount);
    const desktopConfig = {
      charmIds: activeIds,
      customCharms: allCustomCharms.map((c) => ({
        id: c.id,
        name: c.name,
        icon: c.icon,
        width: c.width,
        height: c.height,
        anchorXRatio: c.anchorXRatio,
        anchorYRatio: c.anchorYRatio,
      })),
      ropeLength: ropeLengthPx,
      ropeWidth: ropeWidthPx,
      ropeStyle: selectedRopeStyle,
      scale: charmSizePercent / 100,
      anchorXRatio: horizontalPosPercent / 100,
      verticalOffset: verticalOffsetPx,
      opacity: charmOpacity,
      glow: glowIntensity,
      isElastic: ropeType === 'elastic',
      mouseInteraction,
      visible: showCharmOnDesktop,
      swingOnLaunch,
      alwaysOnTop,
      onTheDesktop,
      autoHideFullscreen,
    };
    try {
      localStorage.setItem('orbitkeeps_desktop_config', JSON.stringify(desktopConfig));
      window.dispatchEvent(new CustomEvent('orbitkeeps:charm-changed', { detail: desktopConfig }));
    } catch {}
    const native = (window as any).orbitkeepsNative;
    if (native && native.updateDesktopCharm) {
      native.updateDesktopCharm(desktopConfig);
    }

    // Generate Hangly-compatible SVG markup via ImageSvgPicture
    const svgMarkup = ImageSvgPicture.createMarkup(createdImageUrl, w, 118, name);

    // Set last saved charm details
    setLastSavedCharm({
      id: customId,
      name,
      icon: createdImageUrl,
      svgMarkup,
    });

    // Show popup matching Reference Image 3!
    setIsSaveSuccessModalOpen(true);
    sound.playChime();
  };

  // Make Another: Close popup, reset drop zone, stay in Creator Studio
  const handleMakeAnother = () => {
    sound.playClick();
    setIsSaveSuccessModalOpen(false);
    handleClearImage();
    setCreateViewMode('cutout');
  };

  // Done: Close popup, navigate to Library under "Custom"
  const handleDoneSaving = () => {
    sound.playClick();
    setIsSaveSuccessModalOpen(false);
    setActiveTab('library');
    setLibrarySubTab('charms');
    setSelectedCategory('Custom');
    setSearchQuery('');
  };

  // Download custom charm as Hangly-compatible SVG picture
  const handleDownloadCharmSvg = (charm: { name: string; svgMarkup?: string; icon: string }) => {
    sound.playClick();
    const markup = charm.svgMarkup || ImageSvgPicture.createMarkup(charm.icon, 120, 120, charm.name);
    const blob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${charm.name.replace(/[^a-z0-9_-]/gi, '_')}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Delete custom charm from library
  const handleDeleteCustomCharm = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    sound.playClick();
    deleteCustomCharm(id);
    setSlotCharmIds((prev) =>
      prev.map((sId) => (sId === id ? 'spiderManSwinging' : sId))
    );
    setResetKey((k) => k + 1);
  };

  // Clear current image and reset to drop zone
  const handleClearImage = () => {
    sound.playClick();
    setUploadedFile(null);
    setOriginalImageUrl(null);
    setCreatedImageUrl(null);
    setUploadedFileName('');
    setImageDimensions(null);
    setIsUsedOnRope(false);
    setHistoryStack([]);
    setHistoryIndex(-1);
  };

  // Undo / Redo in Creator Studio
  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIdx = historyIndex - 1;
      setHistoryIndex(newIdx);
      setCreatedImageUrl(historyStack[newIdx]);
      sound.playClick();
    }
  };

  const handleRedo = () => {
    if (historyIndex < historyStack.length - 1) {
      const newIdx = historyIndex + 1;
      setHistoryIndex(newIdx);
      setCreatedImageUrl(historyStack[newIdx]);
      sound.playClick();
    }
  };

  // Clipboard paste support (Ctrl+V) in Creator Studio
  useEffect(() => {
    if (activeTab !== 'create') return;
    const handlePaste = (e: ClipboardEvent) => {
      if (e.clipboardData?.files && e.clipboardData.files.length > 0) {
        const file = e.clipboardData.files[0];
        if (file.type.startsWith('image/')) {
          handleProcessFile(file);
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [activeTab]);

  // Warm up thumbnails & rope swatches in background (Hangly CharmThumbnails.cs & RopeSwatches.cs)
  useEffect(() => {
    CharmThumbnails.warmInBackground(charmsCatalog);
    CharmThumbnails.prune(charmsCatalog);
    RopeSwatches.warmAll();
  }, []);

  // Reset Key for Physics
  const [resetKey, setResetKey] = useState(0);

  // Authentic Ropes Catalog (Real photographic texture files from website)
  const ropesCatalog: {
    id: RopeStyle;
    name: string;
    material: string;
    desc: string;
    image: string;
  }[] = [
    {
      id: 'thread',
      name: 'Thread',
      material: 'Twisted gold',
      desc: 'Light, quick and quiet',
      image: '/ropes/thread.png',
    },
    {
      id: 'leather',
      name: 'Leather',
      material: 'A flat braid',
      desc: 'Stiffer, settles sooner',
      image: '/ropes/leather.png',
    },
    {
      id: 'gold-chain',
      name: 'Gold Chain',
      material: 'Linked gold',
      desc: 'Heaviest, slowest to swing',
      image: '/ropes/goldChain.png',
    },
    {
      id: 'silver-chain',
      name: 'Silver Chain',
      material: 'Linked silver',
      desc: "A chain's weight, more life",
      image: '/ropes/silverChain.png',
    },
    {
      id: 'neon',
      name: 'Neon',
      material: 'A lit filament',
      desc: 'Lightest, most responsive',
      image: '/ropes/neon.png',
    },
    {
      id: 'spider-thread',
      name: 'Spider Thread',
      material: 'Spun silk',
      desc: 'The thinnest cord of all',
      image: '/ropes/spiderThread.png',
    },
    {
      id: 'midnight-cord',
      name: 'Midnight Cord',
      material: 'A dark braid',
      desc: 'Heavy, quiet, slow to give up',
      image: '/ropes/midnightCord.png',
    },
    {
      id: 'temple-thread',
      name: 'Temple Thread',
      material: 'Saffron & cotton',
      desc: 'Soft, with some give',
      image: '/ropes/templeThread.png',
    },
    {
      id: 'silver-cord',
      name: 'Silver Cord',
      material: 'Woven silver',
      desc: "A chain's shine, a cord's quickness",
      image: '/ropes/silverCord.png',
    },
  ];

  const categories = CHARM_CATEGORIES;

  // Active slots array currently on the cord
  const activeVisibleCharmIds = slotCharmIds.slice(0, charmSlotsCount);
  const activeSelectedCharmId = slotCharmIds[activeSlotIndex] || 'spiderManSwinging';
  const activeCharm = findCharm(activeSelectedCharmId);

  // 1) Rasterize all active charms (1, 2, or 3) preserving exact aspect ratio & send with anchors!
  const cachedAndroidCharmsRef = useRef<Map<string, string>>(new Map());
  const cachedAndroidCharmRef = useRef<{ url: string; data: string }>({ url: '', data: '' });

  const rasterizeAndroidCharmUrl = (
    rawCharmUrl: string,
    charmId = '',
    bakeClockHands = false
  ): Promise<string> => {
    const face = bakeClockHands ? clockFaceFor(charmId) || clockFaceFor(rawCharmUrl) : null;
    const cacheKey = face ? `${rawCharmUrl}#${new Date().getHours()}:${new Date().getMinutes()}` : rawCharmUrl;
    const existing = cachedAndroidCharmsRef.current.get(cacheKey);
    if (existing) return Promise.resolve(existing);
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const maxDim = 640;
          const iw = img.naturalWidth || img.width || maxDim;
          const ih = img.naturalHeight || img.height || maxDim;
          const scale = maxDim / Math.max(iw, ih, 1);
          const cw = Math.max(1, Math.round(iw * scale));
          const ch = Math.max(1, Math.round(ih * scale));
          const canvas = document.createElement('canvas');
          canvas.width = cw;
          canvas.height = ch;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawCharmUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, cw, ch);
          if (face) {
            const now = new Date();
            const minutes = now.getMinutes() + now.getSeconds() / 60;
            const hours = (now.getHours() % 12) + minutes / 60;
            const handScaleX = cw / face.vbWidth;
            const handScaleY = ch / face.vbHeight;
            ctx.save();
            ctx.scale(handScaleX, handScaleY);
            ctx.lineCap = 'round';
            const hands: [typeof face.hour, number][] = [
              [face.hour, hours * 30],
              [face.minute, minutes * 6],
            ];
            if (face.second) hands.push([face.second, now.getSeconds() * 6]);
            hands.forEach(([hand, deg]) => {
              ctx.save();
              ctx.translate(face.cx, face.cy);
              ctx.rotate((deg * Math.PI) / 180);
              ctx.strokeStyle = hand.color;
              ctx.lineWidth = hand.width * face.r;
              ctx.beginPath();
              ctx.moveTo(0, hand.tail * face.r);
              ctx.lineTo(0, -hand.len * face.r);
              ctx.stroke();
              ctx.restore();
            });
            ctx.fillStyle = face.hub.color;
            ctx.beginPath();
            ctx.arc(face.cx, face.cy, face.hub.r * face.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          const dataUrl = canvas.toDataURL('image/png');
          cachedAndroidCharmsRef.current.set(cacheKey, dataUrl);
          resolve(dataUrl);
        } catch {
          resolve(rawCharmUrl);
        }
      };
      img.onerror = () => resolve(rawCharmUrl);
      img.src = rawCharmUrl;
    });
  };

  const syncCharmsToAndroid = async (isCancelled?: () => boolean) => {
    const androidBridge = (window as any).HangifyAndroid;
    if (!androidBridge) return;

    // Newer APKs draw ticking watch hands natively from the device clock every frame!
    let hasNativeLiveClock = false;
    try {
      hasNativeLiveClock =
        typeof androidBridge.supportsLiveClock === 'function' && Boolean(androidBridge.supportsLiveClock());
    } catch {}

    const toAbsUrl = (p: string) =>
      p.startsWith('http') || p.startsWith('data:')
        ? p
        : `${window.location.origin}${p.startsWith('/') ? '' : '/'}${p}`;

    const slotIds = activeVisibleCharmIds.length > 0 ? activeVisibleCharmIds : [activeSelectedCharmId];
    const items = await Promise.all(
      slotIds.map(async (slotId) => {
        const charm = findCharm(slotId);
        const rawUrl = toAbsUrl(charm?.icon || '/charms/Evil-Eye.svg');
        const clockFace = clockFaceFor(charm?.id || slotId) || clockFaceFor(rawUrl);
        const dataUrl = await rasterizeAndroidCharmUrl(rawUrl, charm?.id || slotId, !hasNativeLiveClock);
        const anchor = getCharmAnchor(charm?.id || slotId);
        return {
          id: charm?.id || slotId,
          name: charm?.name || 'Hangify Charm',
          rawUrl,
          dataUrl,
          anchorX: typeof anchor.anchorX === 'number' ? anchor.anchorX : 0.5,
          anchorY: typeof anchor.anchorY === 'number' ? anchor.anchorY : 0.05,
          exitX: typeof anchor.exitX === 'number' ? anchor.exitX : 0.5,
          exitY: typeof anchor.exitY === 'number' ? anchor.exitY : 0.99,
          clockFace: hasNativeLiveClock ? clockFace : null,
        };
      })
    );

    if (isCancelled?.()) return;
    if (items.length === 0) return;
    cachedAndroidCharmRef.current = { url: items[0].rawUrl, data: items[0].dataUrl };

    if (typeof androidBridge.updateCharmsJson === 'function') {
      try {
        androidBridge.updateCharmsJson(
          JSON.stringify(
            items.map(({ name, dataUrl, anchorX, anchorY, exitX, exitY, clockFace }) => ({
              name,
              dataUrl,
              anchorX,
              anchorY,
              exitX,
              exitY,
              ...(clockFace ? { clockFace } : {}),
            }))
          )
        );
        return;
      } catch {}
    }

    // Backward-compatible fallback for older single-charm APKs
    const ropeUrl = toAbsUrl(ROPE_IMAGE_PATHS[selectedRopeStyle] || '/ropes/thread.png');
    const ropeLenDp = Math.max(55, Math.min(380, Math.round(ropeLengthPx * 0.55 + 55)));
    const ropeWidDp = Math.max(3, Math.min(24, ropeWidthPx));
    const sizePct = Math.max(60, Math.min(300, Math.round(charmSizePercent)));
    try {
      androidBridge.updateOverlay(
        items[0].dataUrl,
        items[0].name,
        ropeUrl,
        ropeLenDp,
        ropeWidDp,
        sizePct
      );
    } catch {}
  };

  useEffect(() => {
    const androidBridge = (window as any).HangifyAndroid;
    if (!androidBridge) return;
    let cancelled = false;
    void syncCharmsToAndroid(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, [activeVisibleCharmIds.join('|')]);

  // 2) Instant 60fps numeric sync for sliders (NO SVG re-rasterization, NO service restart!)
  useEffect(() => {
    const androidBridge = (window as any).HangifyAndroid;
    if (!androidBridge) return;
    const toAbsUrl = (p: string) =>
      p.startsWith('http') || p.startsWith('data:')
        ? p
        : `${window.location.origin}${p.startsWith('/') ? '' : '/'}${p}`;

    const ropeUrl = toAbsUrl(ROPE_IMAGE_PATHS[selectedRopeStyle] || '/ropes/thread.png');
    const ropeLenDp = Math.max(55, Math.min(380, Math.round(ropeLengthPx * 0.55 + 55)));
    const ropeWidDp = Math.max(3, Math.min(24, ropeWidthPx));
    const sizePct = Math.max(60, Math.min(300, Math.round(charmSizePercent)));
    const horizPct = Math.max(10, Math.min(92, horizontalPosPercent));
    const opacityPct = Math.max(20, Math.min(100, Math.round(charmOpacity)));
    const isElastic = ropeType === 'elastic';

    if (typeof androidBridge.updateConfig === 'function') {
      try {
        androidBridge.updateConfig(
          ropeUrl,
          ropeLenDp,
          ropeWidDp,
          sizePct,
          horizPct,
          opacityPct,
          isElastic
        );
        return;
      } catch {}
    }

    // Backward-compatible fallback for older APKs
    if (typeof androidBridge.updateOverlay === 'function' && cachedAndroidCharmRef.current.data) {
      try {
        androidBridge.updateOverlay(
          cachedAndroidCharmRef.current.data,
          activeCharm?.name || 'Hangify Charm',
          ropeUrl,
          ropeLenDp,
          ropeWidDp,
          sizePct
        );
      } catch {}
    }
  }, [
    selectedRopeStyle,
    ropeLengthPx,
    ropeWidthPx,
    charmSizePercent,
    horizontalPosPercent,
    charmOpacity,
    ropeType,
  ]);

  // Filter charms
  const filteredCharms = charmsCatalog.filter((charm) => {
    const matchesSearch =
      charm.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      charm.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (selectedCategory === 'All') return true;
    if (selectedCategory === 'Favourites') return favoriteIds.has(charm.id);
    if (selectedCategory === 'Recent') return true;
    if (selectedCategory === 'Custom' || selectedCategory === 'Your Own Charms') {
      return charm.category === 'Custom' || charm.category === 'Your Own Charms' || charm.tags.includes('custom') || charm.tags.includes('your own');
    }

    const sel = selectedCategory.toLowerCase().trim();
    const charmCat = charm.category.toLowerCase().trim();

    if (charmCat === sel) return true;
    if ((sel === 'marvel' || sel === 'avengers') && (charmCat === 'marvel' || charmCat === 'avengers')) return true;
    if ((sel === 'pokemon' || sel === 'pokémon') && (charmCat === 'pokemon' || charmCat === 'pokémon')) return true;
    if ((sel === 'football' || sel === 'football legends') && (charmCat === 'football' || charmCat === 'football legends')) return true;
    if ((sel === 'music' || sel === 'music legends') && (charmCat === 'music' || charmCat === 'music legends')) return true;

    return false;
  });

  // Category carousel scroll handler and dynamic category counters
  const handleCategoryCarouselScroll = () => {
    if (categoryCarouselRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = categoryCarouselRef.current;
      const max = scrollWidth - clientWidth;
      if (max > 0) {
        setCarouselScrollProgress(Math.min(1, Math.max(0, scrollLeft / max)));
      }
    }
  };

  // Drag-to-scroll and mouse wheel scrolling for Category Carousel & Pills
  const [isCarouselDragging, setIsCarouselDragging] = useState(false);
  const carouselPointerState = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    hasDragged: false,
    pointerId: -1,
  });

  const [isPillsDragging, setIsPillsDragging] = useState(false);
  const pillsPointerState = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    hasDragged: false,
    pointerId: -1,
  });

  // Direct React Wheel Event Handlers on JSX Elements for instant desktop PC mouse response
  const handleCarouselWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (delta !== 0) {
      e.currentTarget.scrollLeft += delta * 1.35;
      if (categoryCarouselRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = categoryCarouselRef.current;
        const max = scrollWidth - clientWidth;
        if (max > 0) {
          setCarouselScrollProgress(Math.min(1, Math.max(0, scrollLeft / max)));
        }
      }
    }
  };

  const handlePillsWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (delta !== 0) {
      e.currentTarget.scrollLeft += delta * 1.25;
    }
  };

  // Wheel listener effect: attaches non-passive event listeners to intercept wheel and prevent vertical page scroll
  useEffect(() => {
    if (!isOpen) return;

    let cleanupListeners: (() => void) | null = null;

    const attachListeners = () => {
      const carouselEl = categoryCarouselRef.current;
      const pillsEl = categoryPillsRef.current;

      const onCarouselWheel = (e: WheelEvent) => {
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (delta !== 0 && carouselEl) {
          e.preventDefault();
          carouselEl.scrollLeft += delta * 1.35;
          const { scrollLeft, scrollWidth, clientWidth } = carouselEl;
          const max = scrollWidth - clientWidth;
          if (max > 0) {
            setCarouselScrollProgress(Math.min(1, Math.max(0, scrollLeft / max)));
          }
        }
      };

      const onPillsWheel = (e: WheelEvent) => {
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (delta !== 0 && pillsEl) {
          e.preventDefault();
          pillsEl.scrollLeft += delta * 1.25;
        }
      };

      if (carouselEl) {
        carouselEl.addEventListener('wheel', onCarouselWheel, { passive: false });
      }
      if (pillsEl) {
        pillsEl.addEventListener('wheel', onPillsWheel, { passive: false });
      }

      cleanupListeners = () => {
        if (carouselEl) carouselEl.removeEventListener('wheel', onCarouselWheel);
        if (pillsEl) pillsEl.removeEventListener('wheel', onPillsWheel);
      };
    };

    attachListeners();
    const timer = setTimeout(attachListeners, 150);

    return () => {
      clearTimeout(timer);
      if (cleanupListeners) cleanupListeners();
    };
  }, [isOpen, librarySubTab, activeTab]);

  // Smooth scroll button helper functions
  const scrollCarousel = (direction: 'left' | 'right') => {
    sound.playClick();
    if (categoryCarouselRef.current) {
      const scrollDistance = 330;
      categoryCarouselRef.current.scrollBy({
        left: direction === 'left' ? -scrollDistance : scrollDistance,
        behavior: 'smooth',
      });
      setTimeout(() => {
        if (categoryCarouselRef.current) {
          const { scrollLeft, scrollWidth, clientWidth } = categoryCarouselRef.current;
          const max = scrollWidth - clientWidth;
          if (max > 0) {
            setCarouselScrollProgress(Math.min(1, Math.max(0, scrollLeft / max)));
          }
        }
      }, 150);
    }
  };

  const scrollPills = (direction: 'left' | 'right') => {
    sound.playClick();
    if (categoryPillsRef.current) {
      const scrollDistance = 260;
      categoryPillsRef.current.scrollBy({
        left: direction === 'left' ? -scrollDistance : scrollDistance,
        behavior: 'smooth',
      });
    }
  };

  // Carousel pointer drag handlers (Bulletproof desktop mouse & touch)
  const handleCarouselPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return; // Only primary click
    const target = categoryCarouselRef.current;
    if (!target) return;
    carouselPointerState.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: target.scrollLeft,
      hasDragged: false,
      pointerId: e.pointerId,
    };
    setIsCarouselDragging(false);
  };

  const handleCarouselPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!carouselPointerState.current.isDown || !categoryCarouselRef.current) return;
    const deltaX = e.clientX - carouselPointerState.current.startX;
    if (Math.abs(deltaX) > 10) {
      if (!carouselPointerState.current.hasDragged) {
        carouselPointerState.current.hasDragged = true;
        try {
          categoryCarouselRef.current.setPointerCapture(carouselPointerState.current.pointerId);
        } catch {}
        setIsCarouselDragging(true);
      }
      categoryCarouselRef.current.scrollLeft = carouselPointerState.current.scrollLeft - deltaX;
    }
  };

  const handleCarouselPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (carouselPointerState.current.isDown) {
      if (categoryCarouselRef.current && carouselPointerState.current.pointerId !== -1) {
        try {
          categoryCarouselRef.current.releasePointerCapture(carouselPointerState.current.pointerId);
        } catch {}
      }
      const didDrag = carouselPointerState.current.hasDragged;
      carouselPointerState.current.isDown = false;
      setIsCarouselDragging(false);
      if (didDrag) {
        setTimeout(() => {
          carouselPointerState.current.hasDragged = false;
        }, 100);
      } else {
        carouselPointerState.current.hasDragged = false;
      }
    }
  };

  // Pills pointer drag handlers (Bulletproof desktop mouse & touch)
  const handlePillsPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = categoryPillsRef.current;
    if (!target) return;
    pillsPointerState.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: target.scrollLeft,
      hasDragged: false,
      pointerId: e.pointerId,
    };
    setIsPillsDragging(false);
  };

  const handlePillsPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pillsPointerState.current.isDown || !categoryPillsRef.current) return;
    const deltaX = e.clientX - pillsPointerState.current.startX;
    if (Math.abs(deltaX) > 10) {
      if (!pillsPointerState.current.hasDragged) {
        pillsPointerState.current.hasDragged = true;
        try {
          categoryPillsRef.current.setPointerCapture(pillsPointerState.current.pointerId);
        } catch {}
        setIsPillsDragging(true);
      }
      categoryPillsRef.current.scrollLeft = pillsPointerState.current.scrollLeft - deltaX;
    }
  };

  const handlePillsPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pillsPointerState.current.isDown) {
      if (categoryPillsRef.current && pillsPointerState.current.pointerId !== -1) {
        try {
          categoryPillsRef.current.releasePointerCapture(pillsPointerState.current.pointerId);
        } catch {}
      }
      const didDrag = pillsPointerState.current.hasDragged;
      pillsPointerState.current.isDown = false;
      setIsPillsDragging(false);
      if (didDrag) {
        setTimeout(() => {
          pillsPointerState.current.hasDragged = false;
        }, 100);
      } else {
        pillsPointerState.current.hasDragged = false;
      }
    }
  };

  const latestCustomCharm = charmsCatalog.find(
    (c) => c.category === 'Custom' || c.category === 'Your Own Charms' || c.tags?.includes('custom')
  );
  const customCharmCount = charmsCatalog.filter(
    (c) => c.category === 'Custom' || c.category === 'Your Own Charms' || c.tags?.includes('custom')
  ).length;

  const getCategoryCount = (catKey: string) => {
    if (catKey === 'Custom' || catKey === 'Your Own Charms') {
      return customCharmCount;
    }
    return charmsCatalog.filter((c) => c.category.toLowerCase() === catKey.toLowerCase()).length;
  };

  const toggleFavorite = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    sound.playClick();
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Placing a charm into the currently active slot (1, 2, or 3)
  const handleSelectCharm = (charm: LibraryCharmItem) => {
    const isSpiderman = (charm.id || '').toLowerCase().includes('spider') || (charm.name || '').toLowerCase().includes('spider');
    if (spiderManEntrance && isSpiderman) {
      sound.playEntrance();
    } else {
      sound.playAttach(getCharmSound(charm.id || charm.name));
    }
    setSlotCharmIds((prev) => {
      const next = [...prev];
      next[activeSlotIndex] = charm.id;
      return next;
    });
    // Preserve the user's selected rope style!
    setResetKey((k) => k + 1);
  };

  // Swapping slot positions (Move up / Move down)
  const handleMoveUp = () => {
    sound.playClick();
    if (activeSlotIndex > 0) {
      setSlotCharmIds((prev) => {
        const next = [...prev];
        const tmp = next[activeSlotIndex];
        next[activeSlotIndex] = next[activeSlotIndex - 1];
        next[activeSlotIndex - 1] = tmp;
        return next;
      });
      setActiveSlotIndex((i) => i - 1);
      setResetKey((k) => k + 1);
    }
  };

  const handleMoveDown = () => {
    sound.playClick();
    if (activeSlotIndex < charmSlotsCount - 1) {
      setSlotCharmIds((prev) => {
        const next = [...prev];
        const tmp = next[activeSlotIndex];
        next[activeSlotIndex] = next[activeSlotIndex + 1];
        next[activeSlotIndex + 1] = tmp;
        return next;
      });
      setActiveSlotIndex((i) => i + 1);
      setResetKey((k) => k + 1);
    }
  };

  const handleNudge = () => {
    sound.playNudge();
    setResetKey((k) => k + 1);
  };

  const handleDownload = (platform: Platform) => {
    downloadOrbitKeeps({ platform });
  };

  const handleCheckUpdate = async () => {
    sound.playClick();
    setCheckingUpdate(true);
    setUpdateInfo(null);
    setUpdateError(null);

    let data: any = null;

    // Source 1: Live Hostinger backend endpoint
    try {
      const primaryUrl = getApiUrl(`/api/version.php?t=${Date.now()}`);
      const res = await fetch(primaryUrl);
      const ct = res.headers.get('content-type') || '';
      if (res.ok && (ct.includes('application/json') || ct.includes('text/json'))) {
        data = await res.json();
      }
    } catch {}

    // Source 2: Direct static version.json fallback
    if (!data || !data.version) {
      try {
        const staticUrl = getApiUrl(`/api/version.json?t=${Date.now()}`);
        const resStatic = await fetch(staticUrl);
        const ct = resStatic.headers.get('content-type') || '';
        if (resStatic.ok && !ct.includes('text/html')) {
          data = await resStatic.json();
        }
      } catch {}
    }

    // Source 3: GitHub Official Registry fallback
    if (!data || !data.version) {
      try {
        const ghUrl = `https://raw.githubusercontent.com/webspear77-hub/Hangify/main/public/api/version.json?t=${Date.now()}`;
        const resGh = await fetch(ghUrl);
        if (resGh.ok) {
          data = await resGh.json();
        }
      } catch {}
    }

    if (data && data.version) {
      const serverVersion = String(data.version || '2.4.1').trim();
      const serverBuild = parseInt(String(data.buildNumber || '9'), 10);
      const currentVersion = String(AppInfo.version || '2.4.1').trim();
      const currentBuild = parseInt(String(AppInfo.buildNumber || '9'), 10);

      const hasUpdate = serverBuild > currentBuild || (serverBuild === currentBuild && serverVersion > currentVersion);

      setUpdateInfo({
        hasUpdate,
        currentVersion,
        currentBuild,
        latestVersion: serverVersion,
        latestBuild: serverBuild,
        releaseDate: data.releaseDate,
        downloadUrl: data.downloadUrl || 'https://github.com/webspear77-hub/Hangify/releases/latest/download/Hangify-win-x64-Setup.exe',
        fileSize: data.fileSize || '',
        notes: data.notes || '',
        changelog: Array.isArray(data.changelog) ? data.changelog : [],
      });

      if (hasUpdate) {
        sound.playChime();
      }
    } else {
      setUpdateError('Hangify update server is syncing. Please upload hangify-website-ready.zip to Hostinger to activate live updates.');
    }

    setCheckingUpdate(false);
  };

  const SECRETS_VAULT = [
    '🌟 Secret unlocked: In the desktop app, press Ctrl + Shift + O to toggle overlay visibility instantly!',
    '✨ Secret unlocked: Spider-Man hangs by his web hand with zero connector hardware!',
    '🎨 Secret unlocked: Dragging any image directly onto the cord opens Creator Studio at that slot!',
    '⚡ Secret unlocked: Press Alt + Up or Alt + Down to reorder your charm stack from anywhere in the window!',
    '🪢 Secret unlocked: Rope textures tile continuously upward so the knot disappears cleanly into the ceiling!',
    '🔔 Secret unlocked: AudioService uses zero CPU between swings by opening waveOut handles on-demand!',
  ];

  const handleSecret = () => {
    sound.playChime();
    setSecretsCount((c) => c + 1);
    const available = SECRETS_VAULT.filter((s) => s !== lastSecret);
    const chosen = available[Math.floor(Math.random() * available.length)] || SECRETS_VAULT[0];
    setLastSecret(chosen);
    setSecretMessage(chosen);
    handleNudge();
  };

  const handleRestoreDefaults = () => {
    sound.playClick();
    setHorizontalPosPercent(88);
    setVerticalOffsetPx(0);
    setCharmSizePercent(100);
    setRopeLengthPx(105);
    setRopeWidthPx(8.5);
    setCharmOpacity(100);
    setGlowIntensity('off');
    setSelectedRopeStyle('thread');
    setRopeType('standard');
    handleToggleAlwaysOnTop(true);
    handleToggleOnTheDesktop(false);
    handleToggleAutoHideFullscreen(true);
    handleToggleSwingOnLaunch(true);
    setResetDefaultsToast(true);
    setTimeout(() => setResetDefaultsToast(false), 2400);
    setResetKey((k) => k + 1);
  };

  const handleConfirmDelete = (charm: LibraryCharmItem) => {
    sound.playClick();
    setDeleteConfirmCharm(charm);
  };

  const handleExecuteDelete = () => {
    if (!deleteConfirmCharm) return;
    sound.playClick();
    const id = deleteConfirmCharm.id;
    deleteCustomCharm(id);
    setSlotCharmIds((prev) =>
      prev.map((sId) => (sId === id ? 'spiderManSwinging' : sId))
    );
    setDeleteConfirmCharm(null);
    setResetKey((k) => k + 1);
  };

  const toggleFavoriteRope = (style: RopeStyle) => {
    sound.playClick();
    setFavoriteRopes((prev) => {
      const next = new Set(prev);
      if (next.has(style)) next.delete(style);
      else next.add(style);
      return next;
    });
  };

  const handleTileContextMenu = (charm: LibraryCharmItem, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    sound.playClick();
    setContextMenu({
      x: Math.min(window.innerWidth - 180, e.clientX),
      y: Math.min(window.innerHeight - 120, e.clientY),
      charm,
    });
  };

  // Close context menu on outside click
  useEffect(() => {
    const handleOutsideClick = () => setContextMenu(null);
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, []);

  // Shared Keyboard Shortcuts (BuildShortcuts from CustomizeWindow.xaml.cs)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') {
        if (e.key === 'Escape') {
          (e.target as HTMLElement).blur();
        }
        return;
      }

      // Ctrl + 1..4: Switch sections
      if (e.ctrlKey && !e.shiftKey && !e.altKey) {
        if (e.key === '1') {
          e.preventDefault();
          sound.playClick();
          setActiveTab('library');
        } else if (e.key === '2') {
          e.preventDefault();
          sound.playClick();
          setActiveTab('create');
        } else if (e.key === '3') {
          e.preventDefault();
          sound.playClick();
          setActiveTab('appearance');
        } else if (e.key === '4') {
          e.preventDefault();
          sound.playClick();
          setActiveTab('about');
        } else if (e.key === 'f' || e.key === 'F') {
          e.preventDefault();
          setActiveTab('library');
          setLibrarySubTab('charms');
          setTimeout(() => searchInputRef.current?.focus(), 60);
        } else if (e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          if (activeTab === 'library') {
            if (librarySubTab === 'ropes') {
              toggleFavoriteRope(selectedRopeStyle);
            } else {
              toggleFavorite(activeCharm.id);
            }
          }
        } else if (e.key === 'w' || e.key === 'W') {
          e.preventDefault();
          onClose();
        }
      }

      // Ctrl + Shift + O: Toggle overlay show/hide
      if (e.ctrlKey && e.shiftKey && (e.key === 'o' || e.key === 'O')) {
        e.preventDefault();
        sound.playClick();
        setShowCharmOnDesktop((prev) => !prev);
      }

      // Alt + Up / Alt + Down: Move chosen slot along cord
      if (e.altKey && !e.ctrlKey && !e.shiftKey) {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          handleMoveUp();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          handleMoveDown();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, librarySubTab, selectedRopeStyle, activeCharm.id, onClose, activeSlotIndex, charmSlotsCount]);

  const handleToggleAudit = () => {
    sound.playClick();
    const next = !auditActive;
    FrameAudit.setEnabled(next);
    setAuditActive(next);
    setAuditReportMessage(
      next
        ? 'Frame auditing active: 60Hz spike threshold 16.7ms, WeakRef object tracking enabled.'
        : 'Frame auditing disabled: engine is inert with zero allocation overhead.'
    );
  };

  const handleRunLeakReport = () => {
    sound.playClick();
    const objReport = LiveObjects.report();
    const stats = globalFrameAudit.take();
    setAuditReportMessage(`[Objects] ${objReport} | [Stats] ${stats}`);
  };

  if (!isOpen) return null;

  const libraryGridClass = showLivePreview
    ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3'
    : 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3.5';

  return (
    <div
      className={
        isStandalone || isWindowMaximized
          ? 'fixed inset-0 z-50 bg-[#0F0C0A] flex flex-col overflow-hidden select-none animate-fadeIn'
          : 'fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-2 sm:p-4 md:p-6 animate-fadeIn select-none'
      }
    >
      {/* ================= DESKTOP WINDOW CONTAINER ================= */}
      <div
        className={
          isStandalone || isWindowMaximized
            ? 'relative w-full h-full flex flex-col bg-white overflow-hidden text-[#111827]'
            : 'relative w-full max-w-7xl h-[92vh] max-h-[880px] rounded-3xl bg-white border border-neutral-200 flex flex-col overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.25)] text-[#111827]'
        }
      >
        {/* ================= TITLE BAR ================= */}
        <div
          onDoubleClick={handleMaximize}
          className="min-h-11 py-1.5 sm:py-0 sm:h-11 px-3 sm:px-4 bg-[#F8FAF2] border-b border-neutral-200 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600 z-30 shrink-0 select-none cursor-default"
        >
          {/* Left: Window Control Dots & Brand Title */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {!isAndroidApp && !(isStandalone && !isNative) && (
              <>
                <div className="hidden sm:flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      if (isNative && (window as any).orbitkeepsNative?.closeCompanionWindow) {
                        (window as any).orbitkeepsNative.closeCompanionWindow();
                      } else {
                        onClose();
                      }
                    }}
                    aria-label="Close"
                    className="w-3 h-3 rounded-full bg-[#FF5F56] hover:brightness-125 transition-all flex items-center justify-center group"
                  >
                    <X size={8} className="text-black opacity-0 group-hover:opacity-100" />
                  </button>
                  <button
                    onClick={() => {
                      if (isNative && (window as any).orbitkeepsNative?.minimizeCompanionWindow) {
                        (window as any).orbitkeepsNative.minimizeCompanionWindow();
                      }
                    }}
                    aria-label="Minimize"
                    className="w-3 h-3 rounded-full bg-[#FFBD2E] hover:brightness-125 transition-all"
                  />
                  <button
                    onClick={handleMaximize}
                    aria-label="Maximize"
                    title={isWindowMaximized ? "Restore Window (Make Smaller)" : "Maximize Window (Make Big Screen)"}
                    className="w-3 h-3 rounded-full bg-[#27C93F] hover:brightness-125 transition-all flex items-center justify-center group"
                  >
                    <Maximize2 size={8} className="text-black opacity-0 group-hover:opacity-100" />
                  </button>
                </div>

                <div className="hidden sm:block h-4 w-[1px] bg-neutral-200 mx-1" />
              </>
            )}

            <div className="flex items-center gap-2 min-w-0">
              <div className="w-2 h-2 rounded-full bg-[#90B800] shadow-[0_0_8px_#E1E100] animate-pulse shrink-0" />
              <span className="font-bold text-neutral-900 tracking-wide text-xs truncate">
                <span className="hidden sm:inline">
                  {isAndroidApp
                    ? 'Hangify for Android'
                    : isMobileDevice
                    ? 'Hangify Mobile'
                    : 'Hangify Desktop Companion'}
                </span>
                <span className="sm:hidden">
                  {isAndroidApp ? 'Hangify Android' : 'Hangify'}
                </span>
              </span>
              <span className="text-[10px] text-neutral-500 font-mono hidden sm:inline">
                {isAndroidApp
                  ? 'v2.4.1 (Android)'
                  : isMobileDevice
                  ? 'v2.4.1 (Mobile App)'
                  : 'v2.4.1 (Windows & macOS Native)'}
              </span>
            </div>
          </div>

          {/* Right: Action Buttons & Close */}
          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
            {/* ONLY show "Back" / "Back to Website" in standalone/web app view (not native desktop companion) */}
            {isStandalone && !isNative && (
              <button
                type="button"
                onClick={onClose}
                className="flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-semibold border border-neutral-200 transition-colors whitespace-nowrap"
              >
                <ChevronLeft size={13} className="text-[#90B800] shrink-0" />
                <span className="hidden sm:inline">Back to Website</span>
                <span className="sm:hidden">Back</span>
              </button>
            )}

            {/* Quick Actions / Desktop Mode Toggle (hide Get App inside the Android APK) */}
            {isNative ? (
              <button
                onClick={() => {
                  sound.playChime();
                  setShowCharmOnDesktop((v) => !v);
                  if ((window as any).orbitkeepsNative?.toggleOverlay) {
                    (window as any).orbitkeepsNative.toggleOverlay();
                  }
                }}
                title="Toggle Desktop Charm Overlay (Ctrl+Shift+O)"
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#F4F6EE] hover:bg-[#EAF0D8] text-[#6B8A00] border border-[#90B800]/50 text-xs font-semibold transition-all shadow-sm active:scale-95"
              >
                <span className={`w-2 h-2 rounded-full ${showCharmOnDesktop ? 'bg-[#22C55E] shadow-[0_0_8px_#22C55E] animate-pulse' : 'bg-neutral-400'}`} />
                <span>{showCharmOnDesktop ? '✨ Desktop Charm: Active' : 'Desktop Charm: Hidden'}</span>
              </button>
            ) : !isAndroidApp ? (
              <div className="relative flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setShowGetAppMenu((v) => !v);
                  }}
                  className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg bg-[#90B800] hover:bg-[#7D9E00] text-white font-bold text-xs transition-colors shadow-sm whitespace-nowrap"
                >
                  <Download size={12} strokeWidth={2.5} />
                  <span>Get App</span>
                  <ChevronDown size={12} />
                </button>

                {showGetAppMenu && (
                  <div
                    className="absolute left-0 sm:left-auto sm:right-0 top-9 z-50 w-56 rounded-2xl border p-1.5 shadow-2xl space-y-1"
                    style={{
                      backgroundColor: '#141822',
                      borderColor: 'rgba(144, 184, 0, 0.35)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setShowGetAppMenu(false);
                        handleDownload('windows');
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2.5 text-xs font-semibold text-[#edeff5]"
                    >
                      <Monitor size={14} className="text-[#b7e21e] shrink-0" />
                      <div>
                        <div>Windows (x64 .exe)</div>
                        <div className="text-[10px] font-normal text-[#98a0b4]">Desktop laptop installer</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowGetAppMenu(false);
                        handleDownload('mac');
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2.5 text-xs font-semibold text-[#edeff5]"
                    >
                      <Apple size={14} className="text-[#edeff5] shrink-0" />
                      <div>
                        <div>macOS (.dmg)</div>
                        <div className="text-[10px] font-normal text-[#98a0b4]">Apple Silicon &amp; Intel</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowGetAppMenu(false);
                        handleDownload('android');
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2.5 text-xs font-semibold text-[#edeff5]"
                    >
                      <Smartphone size={14} className="text-[#b7e21e] shrink-0" />
                      <div>
                        <div>Android (.apk)</div>
                        <div className="text-[10px] font-normal text-[#98a0b4]">Direct install • Floating charm</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowGetAppMenu(false);
                        handleDownload('ios');
                        setMobileInstallGuide('ios');
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2.5 text-xs font-semibold text-[#edeff5]"
                    >
                      <Tablet size={14} className="text-[#b7e21e] shrink-0" />
                      <div>
                        <div>iPad / iOS (.mobileconfig)</div>
                        <div className="text-[10px] font-normal text-[#98a0b4]">Direct download • Full-screen app</div>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            ) : null}

            <button
              onClick={handleNudge}
              title="Nudge / Swing Charm"
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-neutral-100 text-neutral-600 hover:text-[#90B800] border border-neutral-200 text-xs font-medium transition-colors"
            >
              <RotateCcw size={12} className="text-[#90B800]" />
              <span className="hidden md:inline">Nudge</span>
            </button>

            {/* Toggle Live Preview Stage */}
            <button
              onClick={() => {
                sound.playClick();
                setShowLivePreview((v) => !v);
              }}
              title={showLivePreview ? "Hide Preview Panel (Expand to Full Big Screen)" : "Show Live Preview Stage"}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all shadow-sm active:scale-95 ${
                showLivePreview
                  ? 'bg-[#F4F6EE] text-[#6B8A00] border-[#90B800]/60 shadow-[0_0_12px_rgba(144,184,0,0.20)]'
                  : 'bg-white text-neutral-600 hover:text-neutral-900 border-neutral-200 hover:border-neutral-300'
              }`}
            >
              {showLivePreview ? <EyeOff size={12} className="text-[#90B800]" /> : <Eye size={12} className="text-[#90B800]" />}
              <span>{showLivePreview ? 'Hide Preview' : 'Show Preview'}</span>
            </button>

            {isNative && (
              <button
                onClick={() => {
                  (window as any).orbitkeepsNative?.minimizeCompanionWindow?.();
                }}
                title="Minimize Window"
                className="w-7 h-7 rounded-lg bg-white hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900 flex items-center justify-center transition-colors border border-neutral-200"
              >
                <Minus size={13} />
              </button>
            )}

            {/* Hide Box/Maximize and X/Close inside standalone mobile/Android app view — use Back button instead */}
            {!isAndroidApp && !(isStandalone && !isNative) && (
              <>
                <button
                  onClick={handleMaximize}
                  title={isWindowMaximized ? "Restore Window (Make Smaller)" : "Maximize Window (Make Big Screen)"}
                  className="w-7 h-7 rounded-lg bg-white hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900 flex items-center justify-center transition-colors border border-neutral-200"
                >
                  {isWindowMaximized ? <Minimize2 size={13} /> : <Square size={12} />}
                </button>

                <button
                  onClick={() => {
                    if (isNative && (window as any).orbitkeepsNative?.closeCompanionWindow) {
                      (window as any).orbitkeepsNative.closeCompanionWindow();
                    } else {
                      onClose();
                    }
                  }}
                  title={isNative ? "Hide to System Tray (Charm continues hanging on desktop)" : "Close"}
                  className="w-7 h-7 rounded-lg bg-white hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900 flex items-center justify-center transition-colors border border-neutral-200"
                >
                  <X size={14} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* ================= MAIN APP BODY (SIDEBAR + CONTENT + PREVIEW) ================= */}
        <div className="flex-1 flex flex-col md:flex-row overflow-y-auto md:overflow-hidden relative">
          {/* ================= LEFT SIDEBAR (Matching CustomizeWindow OpenPaneLength 300) ================= */}
          <div className="w-full md:w-72 lg:w-[300px] max-h-[42vh] md:max-h-none bg-[#F9FAF6] border-b md:border-b-0 md:border-r border-neutral-200 flex flex-col justify-between shrink-0 select-none overflow-y-auto">
            {/* Top Navigation Items */}
            <div className="p-3.5 space-y-1">
              <div className="px-3 py-2 mb-2 flex items-center gap-2 text-neutral-900 font-bold text-sm">
                <div className="w-2.5 h-2.5 rounded-full bg-[#90B800] shadow-[0_0_8px_#E1E100]" />
                <span className="tracking-tight">Hangify</span>
              </div>

              {[
                { id: 'library', label: 'Library', icon: Smile },
                { id: 'create', label: 'Create', icon: Sparkles },
                { id: 'appearance', label: 'Appearance', icon: Sliders },
                { id: 'about', label: 'About', icon: HelpCircle },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      sound.playClick();
                      setActiveTab(tab.id as MainTab);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-white text-neutral-900 border border-[#90B800] shadow-sm'
                        : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 border border-transparent'
                    }`}
                  >
                    <Icon size={16} strokeWidth={isActive ? 2.4 : 1.8} className={isActive ? 'text-[#90B800]' : 'text-neutral-500'} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Bottom Multi-Charm Stack Inspector (DetailPanel - visible on Library page matching CustomizeWindow.xaml.cs) */}
            {activeTab === 'library' && (
              <div className="p-3.5 border-t border-neutral-200 bg-[#F4F6EE]/60 space-y-3">
                <div className="text-[11px] text-neutral-600 font-medium leading-tight">
                  {charmSlotsCount === 1
                    ? 'One charm hangs on the cord.'
                    : `${charmSlotsCount} charms hang on the cord, from the top down.`}
                </div>

                {/* Dynamic Charm Slot Cards */}
                <div className="space-y-1.5">
                  {Array.from({ length: charmSlotsCount }).map((_, idx) => {
                    const cId = slotCharmIds[idx] || 'spiderManSwinging';
                    const cObj = findCharm(cId);
                    const isCurrentSlot = activeSlotIndex === idx;

                    return (
                      <div
                        key={idx}
                        onClick={() => {
                          sound.playClick();
                          setActiveSlotIndex(idx);
                        }}
                        className={`p-2 rounded-xl border cursor-pointer transition-all flex items-center gap-2.5 relative ${
                          isCurrentSlot
                            ? 'bg-white border-2 border-[#90B800] shadow-sm'
                            : 'bg-white/70 border-neutral-200 hover:border-neutral-300'
                        }`}
                      >
                        {/* Active vertical pill indicator on left edge */}
                        {isCurrentSlot && (
                          <div className="w-1 h-5 rounded-full bg-[#90B800] -ml-0.5 mr-0.5 shrink-0" />
                        )}

                        <div className="w-7 h-7 rounded-lg bg-neutral-100 p-1 flex items-center justify-center shrink-0 border border-neutral-200">
                          <img
                            src={getAssetUrl(cObj.icon)}
                            alt={cObj.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-semibold text-neutral-900 truncate">
                            {cObj.name}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Move Up / Move Down buttons for swapping stack order */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleMoveUp}
                    disabled={activeSlotIndex === 0}
                    className="px-2 py-1.5 rounded-lg bg-white hover:bg-neutral-100 disabled:opacity-40 border border-neutral-200 text-[11px] text-neutral-700 hover:text-neutral-900 transition-colors flex items-center justify-center gap-1 font-medium shadow-2xs"
                  >
                    <ArrowUp size={11} />
                    <span>Move up</span>
                  </button>
                  <button
                    onClick={handleMoveDown}
                    disabled={activeSlotIndex >= charmSlotsCount - 1}
                    className="px-2 py-1.5 rounded-lg bg-white hover:bg-neutral-100 disabled:opacity-40 border border-neutral-200 text-[11px] text-neutral-700 hover:text-neutral-900 transition-colors flex items-center justify-center gap-1 font-medium shadow-2xs"
                  >
                    <ArrowDown size={11} />
                    <span>Move down</span>
                  </button>
                </div>

                {/* Live Sliders: Rope Length, Rope Thickness, and Charm Size */}
                <div className="space-y-3 pt-1 border-t border-neutral-200 mt-1">
                  {/* 1. Rope Length Slider */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-neutral-600 font-medium">Rope Length</span>
                      <span className="font-mono text-[#6B8A00] text-[11px] font-bold">{ropeLengthPx}px</span>
                    </div>
                    <input
                      type="range"
                      min="40"
                      max="650"
                      value={ropeLengthPx}
                      onChange={(e) => setRopeLengthPx(Number(e.target.value))}
                      style={{
                        background: `linear-gradient(to right, #90B800 0%, #90B800 ${
                          Math.max(0, Math.min(100, ((ropeLengthPx - 40) / 610) * 100))
                        }%, #E5E7EB ${Math.max(0, Math.min(100, ((ropeLengthPx - 40) / 610) * 100))}%, #E5E7EB 100%)`,
                      }}
                      className="charm-size-slider w-full appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] text-neutral-500 pt-0.5 font-medium">
                      <button type="button" onClick={() => setRopeLengthPx(90)} className="hover:text-[#6B8A00] transition-colors">Top (90px)</button>
                      <button type="button" onClick={() => setRopeLengthPx(280)} className="hover:text-[#6B8A00] transition-colors">Medium (280px)</button>
                      <button type="button" onClick={() => setRopeLengthPx(520)} className="hover:text-[#6B8A00] text-[#6B8A00] font-semibold transition-colors">Middle (520px)</button>
                    </div>
                  </div>

                  {/* 2. Rope Width / Thickness Slider */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-neutral-600 font-medium">Rope Thickness</span>
                      <span className="font-mono text-[#6B8A00] text-[11px] font-bold">{ropeWidthPx}px</span>
                    </div>
                    <input
                      type="range"
                      min="3"
                      max="20"
                      step="0.5"
                      value={ropeWidthPx}
                      onChange={(e) => setRopeWidthPx(Number(e.target.value))}
                      style={{
                        background: `linear-gradient(to right, #90B800 0%, #90B800 ${
                          ((ropeWidthPx - 3) / 17) * 100
                        }%, #E5E7EB ${((ropeWidthPx - 3) / 17) * 100}%, #E5E7EB 100%)`,
                      }}
                      className="charm-size-slider w-full appearance-none cursor-pointer"
                    />
                  </div>

                  {/* 3. Charm Size Slider */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-neutral-600">
                      <span className="truncate pr-1 text-neutral-700 font-medium">
                        Size of {activeCharm.name} — {charmSizePercent}% of its own
                      </span>
                    </div>
                    <input
                      type="range"
                      min="60"
                      max={maxCharmSize}
                      value={charmSizePercent}
                      onChange={(e) => setCharmSizePercent(Number(e.target.value))}
                      style={{
                        background: `linear-gradient(to right, #90B800 0%, #90B800 ${
                          ((charmSizePercent - 60) / (maxCharmSize - 60)) * 100
                        }%, #E5E7EB ${((charmSizePercent - 60) / (maxCharmSize - 60)) * 100}%, #E5E7EB 100%)`,
                      }}
                      className="charm-size-slider w-full appearance-none cursor-pointer"
                    />
                  </div>
                </div>

                {/* Tags line */}
                <div className="text-[10px] text-neutral-500 truncate">
                  {activeCharm.tags.join(' • ')}
                </div>

                {/* Artwork Box */}
                <div className="w-full h-24 rounded-xl bg-white border border-neutral-200 p-2 flex items-center justify-center relative overflow-hidden group shadow-2xs">
                  {(() => {
                    const activeClockFace = clockFaceFor(activeCharm.id) || clockFaceFor(activeCharm.icon);
                    if (activeClockFace) {
                      return (
                        <div
                          className="relative h-16 max-w-full flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300"
                          style={{ aspectRatio: `${activeClockFace.vbWidth} / ${activeClockFace.vbHeight}` }}
                        >
                          <img
                            src={activeCharm.icon}
                            alt={activeCharm.name}
                            className="w-full h-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.15)]"
                          />
                          <ClockHandsOverlay face={activeClockFace} />
                        </div>
                      );
                    }
                    return (
                      <img
                        src={activeCharm.icon}
                        alt={activeCharm.name}
                        className="h-16 object-contain transform group-hover:scale-110 transition-transform duration-300 drop-shadow-[0_4px_10px_rgba(0,0,0,0.15)]"
                      />
                    );
                  })()}
                </div>

                {/* Footer Credit */}
                <div className="text-[9px] text-neutral-400 text-center uppercase tracking-wider font-semibold">
                  CREATED BY @hangify.studio
                </div>
              </div>
            )}
          </div>

          {/* ================= CENTER CONTENT PANE (TAB VIEWS) ================= */}
          <div className={`flex-1 min-w-0 max-w-full bg-white flex flex-col overflow-y-auto overflow-x-hidden min-h-[420px] md:min-h-0 transition-all ${(!showLivePreview || activeTab === 'create') ? 'w-full border-r-0' : 'md:border-r border-neutral-200'}`}>
            {/* ================= TAB 1: LIBRARY VIEW ================= */}
            {activeTab === 'library' && (
              <div className="p-4 pb-28 sm:p-6 sm:pb-6 space-y-5 bg-white">
                {/* Header Row: Library Subtabs & Charm Slots Radio */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <h3 className="text-xl sm:text-2xl font-extrabold text-neutral-900 tracking-tight">
                      Library
                    </h3>

                    {/* Charms / Ropes Subtabs */}
                    <div className="flex items-center bg-neutral-100 p-1 rounded-xl border border-neutral-200">
                      <button
                        onClick={() => {
                          sound.playClick();
                          setLibrarySubTab('charms');
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                          librarySubTab === 'charms'
                            ? 'bg-[#90B800] text-white shadow-sm'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        Charms
                      </button>
                      <button
                        onClick={() => {
                          sound.playClick();
                          setLibrarySubTab('ropes');
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                          librarySubTab === 'ropes'
                            ? 'bg-[#90B800] text-white shadow-sm'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        Ropes
                      </button>
                    </div>
                  </div>

                  {/* Charm Slots Radios (1 charm, 2 charms, 3 charms) & Live Preview Toggle */}
                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-semibold text-neutral-700">
                    {[1, 2, 3].map((slots) => (
                      <label
                        key={slots}
                        className="flex items-center gap-2 cursor-pointer hover:text-neutral-900 transition-colors"
                      >
                        <input
                          type="radio"
                          name="charmSlots"
                          checked={charmSlotsCount === slots}
                          onChange={() => {
                            sound.playClick();
                            const newCount = slots as 1 | 2 | 3;
                            setCharmSlotsCount(newCount);
                            if (newCount === 3) {
                              setSlotCharmIds((prev) => {
                                const next = [...prev];
                                if (!next[0]) next[0] = 'hulk';
                                if (!next[1]) next[1] = 'ironman-helmet';
                                if (!next[2]) next[2] = 'spiderman-swinging';
                                return next;
                              });
                            } else if (newCount === 2) {
                              setSlotCharmIds((prev) => {
                                const next = [...prev];
                                if (!next[0]) next[0] = 'hulk';
                                if (!next[1]) next[1] = 'spiderman-swinging';
                                return next;
                              });
                            }
                            if (activeSlotIndex >= newCount) {
                              setActiveSlotIndex(newCount - 1);
                            }
                            setResetKey((k) => k + 1);
                          }}
                          className="accent-[#90B800] cursor-pointer"
                        />
                        <span>{slots} charm{slots > 1 ? 's' : ''}</span>
                      </label>
                    ))}

                    <div className="h-4 w-[1px] bg-neutral-200 mx-1 hidden sm:block" />

                    {/* Toggle Live Preview Pill */}
                    <button
                      onClick={() => {
                        sound.playClick();
                        setShowLivePreview((v) => !v);
                      }}
                      title={showLivePreview ? "Hide Preview Panel (Expand to Full Big Screen)" : "Show Live Preview Stage"}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold transition-all border ${
                        showLivePreview
                          ? 'bg-[#F4F6EE] text-[#6B8A00] border-[#90B800]/60 shadow-[0_0_12px_rgba(144,184,0,0.20)]'
                          : 'bg-neutral-100 text-neutral-600 hover:text-neutral-900 border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      {showLivePreview ? <EyeOff size={13} className="text-[#90B800]" /> : <Eye size={13} className="text-[#90B800]" />}
                      <span>{showLivePreview ? 'Hide Preview' : 'Show Preview'}</span>
                    </button>
                  </div>
                </div>

                {/* Subtab: CHARMS */}
                {librarySubTab === 'charms' && (
                  <>
                    {/* Search Bar + Import Charm Button + Toolbar Delete */}
                    <div className="flex items-center gap-3">
                      <div className="relative flex-1">
                        <Search
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                        />
                        <input
                          ref={searchInputRef}
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search charms, places, materials..."
                          className="w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-[#90B800] transition-colors shadow-2xs"
                        />
                      </div>

                      <button
                        onClick={() => {
                          sound.playClick();
                          setActiveTab('create');
                        }}
                        className="px-3.5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 text-xs sm:text-sm text-neutral-800 font-semibold flex items-center gap-1.5 transition-colors shrink-0 shadow-2xs"
                      >
                        <Plus size={14} className="text-[#90B800]" />
                        <span>Import Charm...</span>
                      </button>

                      {/* Toolbar Delete for selected custom charm */}
                      {(activeCharm.category === 'Custom' ||
                        activeCharm.category === 'Your Own Charms' ||
                        activeCharm.tags.includes('custom') ||
                        activeCharm.tags.includes('your own')) && (
                        <button
                          onClick={() => handleConfirmDelete(activeCharm)}
                          className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-xs sm:text-sm text-red-600 font-medium flex items-center gap-1.5 transition-colors shrink-0"
                          title="Delete selected custom charm"
                        >
                          <Trash2 size={14} />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>

                    {/* Category Filter Pills with Left/Right Scroll Buttons & Mouse Drag */}
                    <div className="relative flex items-center gap-2 group/pills w-full">
                      <button
                        type="button"
                        onClick={() => scrollPills('left')}
                        className="w-8 h-8 rounded-xl bg-white hover:bg-neutral-100 active:bg-neutral-200 border-2 border-neutral-300 hover:border-[#90B800] text-neutral-800 hover:text-black shadow-sm flex items-center justify-center shrink-0 transition-all hover:scale-105 active:scale-95 cursor-pointer z-10"
                        title="Scroll categories left"
                        aria-label="Scroll categories left"
                      >
                        <ChevronLeft size={16} strokeWidth={2.5} />
                      </button>

                      <div
                        ref={categoryPillsRef}
                        onWheel={handlePillsWheel}
                        onPointerDown={handlePillsPointerDown}
                        onPointerMove={handlePillsPointerMove}
                        onPointerUp={handlePillsPointerUp}
                        onPointerCancel={handlePillsPointerUp}
                        className={`flex items-center gap-2 overflow-x-auto pb-1.5 select-none scroll-smooth flex-1 touch-pan-x cursor-grab active:cursor-grabbing scrollbar-thin [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-neutral-100 [&::-webkit-scrollbar-thumb]:bg-neutral-300 hover:[&::-webkit-scrollbar-thumb]:bg-[#90B800] [&::-webkit-scrollbar-thumb]:rounded-full ${
                          isPillsDragging ? 'cursor-grabbing' : 'cursor-grab'
                        }`}
                      >
                        {categories.map((cat) => {
                          const isCatSelected =
                            selectedCategory === cat ||
                            (cat === 'Custom' && selectedCategory === 'Your Own Charms');
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => {
                                if (pillsPointerState.current.hasDragged) return;
                                sound.playClick();
                                setSelectedCategory(cat);
                                setSearchQuery('');
                              }}
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                                isCatSelected
                                  ? 'bg-[#90B800] text-white shadow-sm'
                                  : 'bg-neutral-100 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200 border border-neutral-200'
                              }`}
                            >
                              {cat}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => scrollPills('right')}
                        className="w-8 h-8 rounded-xl bg-white hover:bg-neutral-100 active:bg-neutral-200 border-2 border-neutral-300 hover:border-[#90B800] text-neutral-800 hover:text-black shadow-sm flex items-center justify-center shrink-0 transition-all hover:scale-105 active:scale-95 cursor-pointer z-10"
                        title="Scroll categories right"
                        aria-label="Scroll categories right"
                      >
                        <ChevronRight size={16} strokeWidth={2.5} />
                      </button>
                    </div>

                    {/* ================= CATEGORY CARDS FEED (CAROUSEL) ================= */}
                    <div className="space-y-2 pt-1 relative group/carousel">
                      {/* Top Header Row with Clear Text Prev / Next Category Scroll Buttons */}
                      <div className="flex items-center justify-between px-1 pb-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                            Browse Categories ({CATEGORY_FEED_CARDS.length})
                          </span>
                          <span className="text-[11px] text-neutral-400 font-medium hidden sm:inline">
                            · Click Prev/Next, roll mouse wheel, or drag to explore
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => scrollCarousel('left')}
                            className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-white hover:bg-neutral-100 active:bg-neutral-200 border-2 border-neutral-300 hover:border-[#90B800] text-neutral-800 hover:text-black text-xs font-bold shadow-2xs flex items-center gap-1 cursor-pointer transition-all hover:scale-105 active:scale-95"
                            title="Scroll category cards left"
                            aria-label="Previous categories"
                          >
                            <ChevronLeft size={15} strokeWidth={2.5} />
                            <span>Prev</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => scrollCarousel('right')}
                            className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#90B800] hover:bg-[#80A400] active:bg-[#709000] text-white text-xs font-bold shadow-2xs flex items-center gap-1 cursor-pointer transition-all hover:scale-105 active:scale-95"
                            title="Scroll category cards right"
                            aria-label="Next categories"
                          >
                            <span>Next</span>
                            <ChevronRight size={15} strokeWidth={2.5} />
                          </button>
                        </div>
                      </div>

                      {/* Carousel Row with Flanking Floating Circular Buttons */}
                      <div className="relative">
                        {/* Left Floating Navigation Arrow */}
                        <button
                          type="button"
                          onClick={() => scrollCarousel('left')}
                          className="absolute -left-2 sm:-left-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white hover:bg-neutral-50 active:bg-neutral-200 text-neutral-800 hover:text-black hover:border-[#90B800] shadow-[0_4px_16px_rgba(0,0,0,0.22)] border-2 border-neutral-300 flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer"
                          title="Scroll categories left"
                          aria-label="Previous category"
                        >
                          <ChevronLeft size={20} strokeWidth={2.5} />
                        </button>

                        {/* Right Floating Navigation Arrow */}
                        <button
                          type="button"
                          onClick={() => scrollCarousel('right')}
                          className="absolute -right-2 sm:-right-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white hover:bg-neutral-50 active:bg-neutral-200 text-neutral-800 hover:text-black hover:border-[#90B800] shadow-[0_4px_16px_rgba(0,0,0,0.22)] border-2 border-neutral-300 flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer"
                          title="Scroll categories right"
                          aria-label="Next category"
                        >
                          <ChevronRight size={20} strokeWidth={2.5} />
                        </button>

                        <div
                          ref={categoryCarouselRef}
                          onScroll={handleCategoryCarouselScroll}
                          onWheel={handleCarouselWheel}
                          onPointerDown={handleCarouselPointerDown}
                          onPointerMove={handleCarouselPointerMove}
                          onPointerUp={handleCarouselPointerUp}
                          onPointerCancel={handleCarouselPointerUp}
                          className={`flex items-center gap-3 overflow-x-auto pb-2.5 select-none scroll-smooth px-3 touch-pan-x cursor-grab active:cursor-grabbing scrollbar-thin [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-neutral-100 [&::-webkit-scrollbar-thumb]:bg-neutral-300 hover:[&::-webkit-scrollbar-thumb]:bg-[#90B800] [&::-webkit-scrollbar-thumb]:rounded-full ${
                            isCarouselDragging ? 'cursor-grabbing' : 'cursor-grab'
                          }`}
                        >
                          {CATEGORY_FEED_CARDS.map((card) => {
                            const isCustomCard = card.id === 'custom';
                            const count = getCategoryCount(card.categoryKey);
                            const isCardSelected =
                              (isCustomCard && (selectedCategory === 'Custom' || selectedCategory === 'Your Own Charms')) ||
                              (!isCustomCard && selectedCategory.toLowerCase() === card.categoryKey.toLowerCase());

                            return (
                              <div
                                key={card.id}
                                onDragStart={(e) => e.preventDefault()}
                                onClick={() => {
                                  if (carouselPointerState.current.hasDragged) return;
                                  sound.playClick();
                                  const targetKey = isCustomCard ? 'Custom' : card.categoryKey;
                                  setSelectedCategory(targetKey);
                                  setSearchQuery('');
                                }}
                                className={`shrink-0 w-[285px] sm:w-[315px] h-[105px] rounded-2xl p-3.5 flex items-center gap-3.5 text-left cursor-pointer transition-all duration-200 active:scale-[0.98] select-none ${
                                  isCardSelected
                                    ? 'bg-[#F4F6EE] border-2 border-[#90B800] shadow-md ring-1 ring-[#90B800]/40'
                                    : 'bg-neutral-50 hover:bg-[#F9FAF6] border border-neutral-200 hover:border-neutral-300'
                                }`}
                              >
                                {/* Left Thumbnail / Cluster */}
                                <div className="w-16 h-16 shrink-0 relative flex items-center justify-center pointer-events-none">
                                  {isCustomCard ? (
                                    latestCustomCharm ? (
                                      <img
                                        src={latestCustomCharm.icon}
                                        alt="Custom"
                                        draggable={false}
                                        className="max-h-14 max-w-14 object-contain rounded-lg drop-shadow-[0_2px_8px_rgba(0,0,0,0.15)] pointer-events-none select-none"
                                      />
                                    ) : (
                                      <div className="w-12 h-12 rounded-xl bg-white border border-neutral-200 flex items-center justify-center text-[#90B800] shadow-inner">
                                        <Sparkles size={20} />
                                      </div>
                                    )
                                  ) : card.icons.length === 1 ? (
                                    <img
                                      src={getAssetUrl(card.icons[0])}
                                      alt={card.name}
                                      draggable={false}
                                      className="max-h-14 max-w-14 object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.15)] pointer-events-none select-none"
                                    />
                                  ) : card.icons.length === 2 ? (
                                    <div className="relative w-full h-full flex items-center justify-center">
                                      <img
                                        src={getAssetUrl(card.icons[1])}
                                        alt=""
                                        draggable={false}
                                        className="absolute left-1 bottom-1 w-11 h-11 object-contain z-10 -rotate-6 opacity-90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.12)] pointer-events-none select-none"
                                      />
                                      <img
                                        src={getAssetUrl(card.icons[0])}
                                        alt=""
                                        draggable={false}
                                        className="relative z-20 w-12 h-12 object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.2)] pointer-events-none select-none"
                                      />
                                    </div>
                                  ) : (
                                    <div className="relative w-full h-full flex items-center justify-center">
                                      <img
                                        src={getAssetUrl(card.icons[0])}
                                        alt=""
                                        draggable={false}
                                        className="absolute left-0 bottom-1 w-10 h-10 object-contain z-10 -rotate-12 filter drop-shadow-[0_2px_6px_rgba(0,0,0,0.12)] pointer-events-none select-none"
                                      />
                                      <img
                                        src={getAssetUrl(card.icons[1])}
                                        alt=""
                                        draggable={false}
                                        className="relative z-20 w-12 h-12 object-contain -translate-y-0.5 filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.2)] pointer-events-none select-none"
                                      />
                                      <img
                                        src={getAssetUrl(card.icons[2])}
                                        alt=""
                                        draggable={false}
                                        className="absolute right-0 bottom-1 w-10 h-10 object-contain z-10 rotate-12 filter drop-shadow-[0_2px_6px_rgba(0,0,0,0.12)] pointer-events-none select-none"
                                      />
                                    </div>
                                  )}
                                </div>

                                {/* Right Info: Title, Count, Description */}
                                <div className="flex-1 min-w-0 flex flex-col justify-center select-none">
                                  <h4 className="font-bold text-neutral-900 text-sm sm:text-base leading-tight tracking-tight truncate">
                                    {card.name}
                                  </h4>
                                  <div className="text-xs text-[#6B8A00] font-semibold mt-0.5">
                                    {count} charm{count !== 1 ? 's' : ''}
                                  </div>
                                  <p className="text-[11px] sm:text-xs text-neutral-600 mt-1 line-clamp-2 leading-snug">
                                    {card.description}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Subtle Horizontal Scroll Indicator with Quick Navigation Buttons */}
                      <div className="flex items-center justify-center gap-3 pt-1 pb-1">
                        <button
                          type="button"
                          onClick={() => scrollCarousel('left')}
                          className="w-8 h-8 rounded-full bg-white hover:bg-neutral-100 active:bg-neutral-200 border-2 border-neutral-300 hover:border-[#90B800] text-neutral-700 hover:text-black shadow-2xs flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer"
                          title="Previous category"
                          aria-label="Scroll carousel left"
                        >
                          <ChevronLeft size={16} strokeWidth={2.5} />
                        </button>

                        <div
                          className="w-44 h-2.5 bg-neutral-200 hover:bg-neutral-300 rounded-full overflow-hidden relative cursor-pointer transition-colors shadow-inner"
                          title="Click to jump to category position"
                          onClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            const clickX = e.clientX - rect.left;
                            const pct = Math.max(0, Math.min(1, clickX / rect.width));
                            if (categoryCarouselRef.current) {
                              const { scrollWidth, clientWidth } = categoryCarouselRef.current;
                              categoryCarouselRef.current.scrollTo({
                                left: pct * (scrollWidth - clientWidth),
                                behavior: 'smooth',
                              });
                            }
                          }}
                        >
                          <div
                            className="h-full w-12 bg-[#90B800] rounded-full transition-all duration-75 shadow-xs"
                            style={{
                              transform: `translateX(${carouselScrollProgress * (176 - 48)}px)`,
                            }}
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => scrollCarousel('right')}
                          className="w-8 h-8 rounded-full bg-white hover:bg-neutral-100 active:bg-neutral-200 border-2 border-neutral-300 hover:border-[#90B800] text-neutral-700 hover:text-black shadow-2xs flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer"
                          title="Next category"
                          aria-label="Scroll carousel right"
                        >
                          <ChevronRight size={16} strokeWidth={2.5} />
                        </button>
                      </div>
                    </div>

                    {/* Category Charms Grid with Spirituality Subheaders */}
                    {selectedCategory === 'Spirituality' && !searchQuery ? (
                      <div className="space-y-6">
                        {/* 1. Tamil Gods Section */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-xs pt-1">
                            <span className="font-bold text-neutral-900 text-sm">Tamil Gods</span>
                            <span className="text-[#6B8A00] text-[11px] font-semibold bg-[#90B800]/10 px-2 py-0.5 rounded-md border border-[#90B800]/30">
                              Editing Slot {activeSlotIndex + 1} of {charmSlotsCount}
                            </span>
                          </div>
                          <div className={libraryGridClass}>
                            {filteredCharms
                              .filter((c) => ['vel', 'vinayagar', 'om', 'karuppu', 'templeBell'].includes(c.id))
                              .map((charm) => {
                                const isCurrentSlotSelected = slotCharmIds[activeSlotIndex] === charm.id;
                                const isInStack = activeVisibleCharmIds.includes(charm.id);
                                const isFav = favoriteIds.has(charm.id);
                                return (
                                  <div
                                    key={charm.id}
                                    onClick={() => handleSelectCharm(charm)}
                                    style={{ contentVisibility: 'auto', containIntrinsicSize: '150px' }}
                                    className={`group relative rounded-2xl p-3 flex flex-col items-center justify-between text-center cursor-pointer transition-all ${
                                      isCurrentSlotSelected
                                        ? 'bg-[#F4F6EE] border-2 border-[#90B800] shadow-[0_0_20px_rgba(144,184,0,0.30)] ring-2 ring-[#90B800]/40'
                                        : isInStack
                                        ? 'bg-[#F9FAF6] border-2 border-[#90B800]/60 shadow-xs'
                                        : 'bg-white hover:bg-neutral-50 border border-neutral-200 hover:border-neutral-300 shadow-2xs'
                                    }`}
                                  >
                                    <button
                                      onClick={(e) => toggleFavorite(charm.id, e)}
                                      className="absolute top-2.5 right-2.5 p-1 rounded-full hover:bg-neutral-100 transition-colors"
                                      title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                                    >
                                      <Star
                                        size={13}
                                        className={
                                          isFav
                                            ? 'text-[#90B800] fill-[#90B800]'
                                            : 'text-neutral-400 group-hover:text-neutral-700'
                                        }
                                      />
                                    </button>
                                    <div className="w-16 h-16 flex items-center justify-center my-2">
                                      <CharmThumbnailImage charm={charm} />
                                    </div>
                                    <div className="w-full">
                                      <div className="text-xs font-bold text-neutral-900 truncate">{charm.name}</div>
                                      <div className="text-[10px] text-neutral-500 truncate">{charm.category}</div>
                                    </div>
                                  </div>
                                );
                              })}
                          </div>
                        </div>

                        {/* 2. Spirituality Section */}
                        <div className="space-y-3 pt-3 border-t border-neutral-200">
                          <div className="flex items-center justify-between text-xs pt-1">
                            <span className="font-bold text-neutral-900 text-sm">Spirituality</span>
                          </div>
                          <div className={libraryGridClass}>
                            {filteredCharms
                              .filter((c) => !['vel', 'vinayagar', 'om', 'karuppu', 'templeBell'].includes(c.id))
                              .map((charm) => {
                                const isCurrentSlotSelected = slotCharmIds[activeSlotIndex] === charm.id;
                                const isInStack = activeVisibleCharmIds.includes(charm.id);
                                const isFav = favoriteIds.has(charm.id);
                                return (
                                  <div
                                    key={charm.id}
                                    onClick={() => handleSelectCharm(charm)}
                                    style={{ contentVisibility: 'auto', containIntrinsicSize: '150px' }}
                                    className={`group relative rounded-2xl p-3 flex flex-col items-center justify-between text-center cursor-pointer transition-all ${
                                      isCurrentSlotSelected
                                        ? 'bg-[#F4F6EE] border-2 border-[#90B800] shadow-[0_0_20px_rgba(144,184,0,0.30)] ring-2 ring-[#90B800]/40'
                                        : isInStack
                                        ? 'bg-[#F9FAF6] border-2 border-[#90B800]/60 shadow-xs'
                                        : 'bg-white hover:bg-neutral-50 border border-neutral-200 hover:border-neutral-300 shadow-2xs'
                                    }`}
                                  >
                                    <button
                                      onClick={(e) => toggleFavorite(charm.id, e)}
                                      className="absolute top-2.5 right-2.5 p-1 rounded-full hover:bg-neutral-100 transition-colors"
                                      title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                                    >
                                      <Star
                                        size={13}
                                        className={
                                          isFav
                                            ? 'text-[#90B800] fill-[#90B800]'
                                            : 'text-neutral-400 group-hover:text-neutral-700'
                                        }
                                      />
                                    </button>
                                    <div className="w-16 h-16 flex items-center justify-center my-2">
                                      <CharmThumbnailImage charm={charm} />
                                    </div>
                                    <div className="w-full">
                                      <div className="text-xs font-bold text-neutral-900 truncate">{charm.name}</div>
                                      <div className="text-[10px] text-neutral-500 truncate">{charm.category}</div>
                                    </div>
                                  </div>
                                );
                              })}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs pt-1">
                          <span className="font-bold text-neutral-900 text-sm">
                            {CATEGORY_SECTION_TITLES[selectedCategory] || selectedCategory}
                          </span>
                          <span className="text-[#6B8A00] text-[11px] font-semibold bg-[#90B800]/10 px-2 py-0.5 rounded-md border border-[#90B800]/30">
                            Editing Slot {activeSlotIndex + 1} of {charmSlotsCount}
                          </span>
                        </div>

                        {filteredCharms.length === 0 && (selectedCategory === 'Custom' || selectedCategory === 'Your Own Charms') ? (
                          <div className="py-14 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-neutral-300 rounded-3xl bg-neutral-50 my-4">
                            <div className="w-14 h-14 rounded-2xl bg-white border border-neutral-200 flex items-center justify-center text-[#90B800] mb-3.5 shadow-sm">
                              <Sparkles size={26} strokeWidth={1.8} />
                            </div>
                            <h4 className="text-neutral-900 font-bold text-base mb-1.5">No custom charms yet</h4>
                            <p className="text-neutral-600 text-xs max-w-sm mb-5 leading-relaxed">
                              Upload any photo from your device to isolate the subject, remove background, and turn it into your own custom desktop charm!
                            </p>
                            <button
                              onClick={() => {
                                sound.playClick();
                                setActiveTab('create');
                              }}
                              className="px-5 py-2.5 rounded-xl bg-[#90B800] hover:bg-[#7D9E00] text-white font-bold text-xs transition-all shadow-md active:scale-95 flex items-center gap-2"
                            >
                              <Plus size={14} strokeWidth={2.5} />
                              <span>Create Your First Charm</span>
                            </button>
                          </div>
                        ) : (
                          <div className={libraryGridClass}>
                            {filteredCharms.map((charm) => {
                              const isCurrentSlotSelected = slotCharmIds[activeSlotIndex] === charm.id;
                              const isInStack = activeVisibleCharmIds.includes(charm.id);
                              const isFav = favoriteIds.has(charm.id);
                              const isCustom = charm.category === 'Custom' || charm.category === 'Your Own Charms' || charm.tags.includes('custom') || charm.tags.includes('your own');
                              return (
                                <div
                                  key={charm.id}
                                  onClick={() => handleSelectCharm(charm)}
                                  onContextMenu={(e) => handleTileContextMenu(charm, e)}
                                  style={{ contentVisibility: 'auto', containIntrinsicSize: '150px' }}
                                  className={`group relative rounded-2xl p-3 flex flex-col items-center justify-between text-center cursor-pointer transition-all ${
                                    isCurrentSlotSelected
                                      ? 'bg-[#F4F6EE] border-2 border-[#90B800] shadow-[0_0_20px_rgba(144,184,0,0.30)] ring-2 ring-[#90B800]/40'
                                      : isInStack
                                      ? 'bg-[#F9FAF6] border-2 border-[#90B800]/60 shadow-xs'
                                      : 'bg-white hover:bg-neutral-50 border border-neutral-200 hover:border-neutral-300 shadow-2xs'
                                  }`}
                                >
                                  {isCustom && (
                                    <button
                                      onClick={(e) => handleDeleteCustomCharm(charm.id, e)}
                                      className="absolute top-2.5 left-2.5 p-1 rounded-full opacity-60 hover:opacity-100 hover:bg-red-50 text-neutral-400 hover:text-red-500 transition-all z-10"
                                      title="Delete custom charm"
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  )}
                                  <button
                                    onClick={(e) => toggleFavorite(charm.id, e)}
                                    className="absolute top-2.5 right-2.5 p-1 rounded-full hover:bg-neutral-100 transition-colors z-10"
                                    title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                                  >
                                    <Star
                                      size={13}
                                      className={
                                        isFav
                                          ? 'text-[#90B800] fill-[#90B800]'
                                          : 'text-neutral-400 group-hover:text-neutral-700'
                                      }
                                    />
                                  </button>
                                  <div className="w-16 h-16 flex items-center justify-center my-2">
                                    <CharmThumbnailImage charm={charm} />
                                  </div>
                                  <div className="w-full">
                                    <div className="text-xs font-bold text-neutral-900 truncate">{charm.name}</div>
                                    <div className="text-[10px] text-neutral-500 truncate">{charm.category}</div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}

                {/* Subtab: ROPES */}
                {librarySubTab === 'ropes' && (
                  <div className="space-y-4">
                    {/* Live Rope Adjustment Banner */}
                    <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-bold text-neutral-900 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-[#90B800]" />
                          <span>Rope Geometry & Dimensions</span>
                        </div>
                        <span className="text-[11px] text-[#6B8A00] capitalize font-semibold">
                          {selectedRopeStyle} cord
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                        {/* Rope Length */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-neutral-600 font-medium">Rope Length</span>
                            <span className="font-mono text-neutral-900 bg-white px-2 py-0.5 rounded text-[11px] border border-neutral-200 font-bold">
                              {ropeLengthPx}px
                            </span>
                          </div>
                          <input
                            type="range"
                            min="40"
                            max="650"
                            value={ropeLengthPx}
                            onChange={(e) => setRopeLengthPx(Number(e.target.value))}
                            style={{
                              background: `linear-gradient(to right, #90B800 0%, #90B800 ${
                                Math.max(0, Math.min(100, ((ropeLengthPx - 40) / 610) * 100))
                              }%, #E5E7EB ${Math.max(0, Math.min(100, ((ropeLengthPx - 40) / 610) * 100))}%, #E5E7EB 100%)`,
                            }}
                            className="charm-size-slider w-full appearance-none cursor-pointer"
                          />
                          <div className="flex justify-between text-[10px] text-neutral-500 font-medium">
                            <button type="button" onClick={() => setRopeLengthPx(90)} className="hover:text-[#6B8A00] transition-colors">Top (90px)</button>
                            <button type="button" onClick={() => setRopeLengthPx(280)} className="hover:text-[#6B8A00] transition-colors">Medium (280px)</button>
                            <button type="button" onClick={() => setRopeLengthPx(520)} className="hover:text-[#6B8A00] text-[#6B8A00] font-semibold transition-colors">Middle (520px)</button>
                          </div>
                        </div>

                        {/* Rope Thickness / Width */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-neutral-600 font-medium">Rope Thickness / Width</span>
                            <span className="font-mono text-neutral-900 bg-white px-2 py-0.5 rounded text-[11px] border border-neutral-200 font-bold">
                              {ropeWidthPx}px
                            </span>
                          </div>
                          <input
                            type="range"
                            min="3"
                            max="20"
                            step="0.5"
                            value={ropeWidthPx}
                            onChange={(e) => setRopeWidthPx(Number(e.target.value))}
                            style={{
                              background: `linear-gradient(to right, #90B800 0%, #90B800 ${
                                ((ropeWidthPx - 3) / 17) * 100
                              }%, #E5E7EB ${((ropeWidthPx - 3) / 17) * 100}%, #E5E7EB 100%)`,
                            }}
                            className="charm-size-slider w-full appearance-none cursor-pointer"
                          />
                          <div className="flex justify-between text-[10px] text-neutral-500 font-medium">
                            <button type="button" onClick={() => setRopeWidthPx(4)} className="hover:text-[#6B8A00] transition-colors">Delicate (4px)</button>
                            <button type="button" onClick={() => setRopeWidthPx(8.5)} className="hover:text-[#6B8A00] transition-colors">Standard (8.5px)</button>
                            <button type="button" onClick={() => setRopeWidthPx(15)} className="hover:text-[#6B8A00] transition-colors">Thick (15px)</button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Rope Filter SelectorBar */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs text-neutral-600 font-medium">
                        Select an authentic physical rope texture for your charms. All 9 photographic styles apply live:
                      </div>
                      <div className="flex items-center bg-neutral-100 p-1 rounded-xl border border-neutral-200 shrink-0">
                        <button
                          onClick={() => {
                            sound.playClick();
                            setRopeFilter('all');
                          }}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                            ropeFilter === 'all'
                              ? 'bg-[#90B800] text-white shadow-sm'
                              : 'text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          All ropes
                        </button>
                        <button
                          onClick={() => {
                            sound.playClick();
                            setRopeFilter('favourites');
                          }}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                            ropeFilter === 'favourites'
                              ? 'bg-[#90B800] text-white shadow-sm'
                              : 'text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          Favourites
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {ropesCatalog
                        .filter((rope) => ropeFilter === 'all' || favoriteRopes.has(rope.id))
                        .map((rope) => {
                          const isEquipped = selectedRopeStyle === rope.id;
                          const isFav = favoriteRopes.has(rope.id);
                          return (
                            <div
                              key={rope.id}
                              onClick={() => {
                                sound.playClick();
                                setSelectedRopeStyle(rope.id);
                                setRopeWidthPx(getDefaultRopeWidth(rope.id));
                                setResetKey((k) => k + 1);
                              }}
                              className={`p-3.5 rounded-2xl cursor-pointer transition-all border flex items-center gap-3.5 relative ${
                                isEquipped
                                  ? 'bg-[#F4F6EE] border-2 border-[#90B800] shadow-md'
                                  : 'bg-white hover:bg-neutral-50 border-neutral-200 shadow-2xs'
                              }`}
                            >
                              {/* Authentic Rope Swatch */}
                              <div className="w-12 h-20 rounded-xl bg-neutral-50 p-1 flex items-center justify-center shrink-0 border border-neutral-200 overflow-hidden">
                                <RopeSwatchImage
                                  style={rope.id}
                                  alt={rope.name}
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-xs font-bold text-neutral-900 flex items-center gap-2">
                                  <span>{rope.name}</span>
                                  {isEquipped && (
                                    <span className="text-[10px] text-white font-semibold font-mono px-1.5 py-0.2 bg-[#90B800] rounded">
                                      Equipped
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-[#6B8A00] font-semibold truncate">
                                  {rope.material}
                                </div>
                                <div className="text-[10px] text-neutral-500 truncate">
                                  {rope.desc}
                                </div>
                              </div>
                              {/* Star Toggle for Rope */}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleFavoriteRope(rope.id);
                                }}
                                className="p-1 rounded-full hover:bg-neutral-100 transition-colors shrink-0 text-neutral-400 hover:text-neutral-700"
                                title={isFav ? 'Remove from favourites' : 'Add to favourites'}
                              >
                                <Star
                                  size={14}
                                  className={isFav ? 'fill-[#E1E100] text-[#90B800]' : ''}
                                />
                              </button>
                              {isEquipped && (
                                <Check size={16} className="text-[#90B800] shrink-0" />
                              )}
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ================= TAB 2: CREATE VIEW (CREATOR STUDIO) ================= */}
            {activeTab === 'create' && (
              <div className="flex-1 flex flex-col h-full overflow-y-auto md:overflow-hidden bg-[#FAFAF7]">
                {/* Hidden native file input triggered by Choose Image button or folder icon */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/heic,image/*"
                  className="hidden"
                  onClick={(e) => {
                    (e.target as HTMLInputElement).value = '';
                  }}
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleProcessFile(e.target.files[0]);
                    }
                  }}
                />

                {/* Top Action Header (Responsive: clean two-row bar on mobile, single row on desktop) */}
                <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-3.5 sm:px-5 py-2.5 sm:py-3 border-b border-neutral-200 bg-[#F8FAF2] shrink-0">
                  {/* Left: Charm Name / Title with pen */}
                  <div className="flex items-center gap-2 min-w-0 flex-1 sm:flex-initial sm:max-w-[45%]">
                    <Edit3 size={15} className="text-[#90B800] shrink-0" />
                    {createdImageUrl ? (
                      <input
                        type="text"
                        value={charmNameInput}
                        onChange={(e) => setCharmNameInput(e.target.value)}
                        className="bg-transparent text-neutral-900 font-semibold text-sm focus:outline-none focus:border-b border-[#90B800] truncate w-full"
                        placeholder="Charm name..."
                      />
                    ) : (
                      <span className="text-neutral-900 font-semibold text-sm whitespace-nowrap">Create</span>
                    )}
                  </div>

                  {/* Mobile-compact utility icons (always on row 1 next to title on narrow phones) */}
                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 sm:ml-auto">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      title="Open Image (Ctrl+O)"
                      className="p-2 sm:p-1.5 rounded-lg bg-white hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900 border border-neutral-200 transition-colors shrink-0"
                    >
                      <Folder size={14} />
                    </button>

                    {createdImageUrl && (
                      <button
                        type="button"
                        onClick={handleClearImage}
                        title="Clear Image"
                        className="p-2 sm:p-1.5 rounded-lg bg-white hover:bg-neutral-100 text-neutral-600 hover:text-neutral-900 border border-neutral-200 transition-colors shrink-0"
                      >
                        <X size={14} />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleUndo}
                      disabled={historyIndex <= 0}
                      title="Undo"
                      className="p-2 sm:p-1.5 rounded-lg bg-white hover:bg-neutral-100 disabled:opacity-30 text-neutral-600 hover:text-neutral-900 border border-neutral-200 transition-colors shrink-0"
                    >
                      <Undo2 size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={handleRedo}
                      disabled={historyIndex >= historyStack.length - 1}
                      title="Redo"
                      className="p-2 sm:p-1.5 rounded-lg bg-white hover:bg-neutral-100 disabled:opacity-30 text-neutral-600 hover:text-neutral-900 border border-neutral-200 transition-colors shrink-0"
                    >
                      <Redo2 size={14} />
                    </button>
                  </div>

                  {/* Primary Action Buttons: cleanly full-row on mobile, inline right on desktop */}
                  <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                    {/* Use on rope toggle */}
                    <button
                      type="button"
                      onClick={handleEquipCreatedCharm}
                      disabled={!createdImageUrl}
                      className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 h-8 sm:h-auto px-3 py-1.5 sm:py-1 rounded-lg text-xs font-semibold transition-all border whitespace-nowrap shrink-0 ${
                        isUsedOnRope
                          ? 'bg-[#90B800] text-white border-[#90B800] shadow-sm'
                          : 'bg-white text-neutral-700 border-neutral-200 hover:text-neutral-900 hover:bg-neutral-50 disabled:opacity-40'
                      }`}
                    >
                      <Check size={12} strokeWidth={isUsedOnRope ? 3 : 2} />
                      <span>Use on rope</span>
                    </button>

                    {/* Save button (Primary accent #90B800) */}
                    <button
                      type="button"
                      onClick={handleSaveCharm}
                      disabled={!createdImageUrl}
                      className="flex-1 sm:flex-initial inline-flex items-center justify-center h-8 sm:h-auto px-4 py-1.5 sm:py-1 rounded-lg bg-[#90B800] hover:bg-[#7D9E00] disabled:opacity-40 text-white font-bold text-xs transition-colors shadow-sm whitespace-nowrap shrink-0"
                    >
                      Save
                    </button>
                  </div>
                </div>

                {/* State A: EMPTY DROP ZONE (Positioned cleanly above the Android floating pill) */}
                {!createdImageUrl ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsDraggingFile(true);
                    }}
                    onDragEnter={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsDraggingFile(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsDraggingFile(false);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsDraggingFile(false);
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        handleProcessFile(e.dataTransfer.files[0]);
                      }
                    }}
                    className="px-4 pt-4 pb-28 sm:p-12 flex-1 flex flex-col items-center justify-start sm:justify-center min-h-0 sm:min-h-[440px] relative"
                  >
                    {isProcessingBg && (
                      <div className="absolute inset-0 bg-white/85 backdrop-blur-xs flex flex-col items-center justify-center z-30">
                        <Loader2 size={36} className="text-[#90B800] animate-spin mb-3" />
                        <span className="text-sm text-neutral-900 font-semibold">Isolating charm & removing background...</span>
                        <span className="text-xs text-neutral-500 mt-1">Finding edges and subject...</span>
                      </div>
                    )}
                    <div
                      className={`w-full max-w-xl border-2 border-dashed rounded-3xl px-5 py-7 sm:p-14 flex flex-col items-center justify-center text-center transition-all ${
                        isDraggingFile
                          ? 'border-[#90B800] bg-[#90B800]/5 scale-[1.01]'
                          : 'border-neutral-300 hover:border-[#90B800]/50 bg-neutral-50/70'
                      }`}
                    >
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white border border-neutral-200 flex items-center justify-center text-neutral-600 mb-4 sm:mb-5 shadow-sm">
                        <ImageIcon size={28} strokeWidth={1.5} />
                      </div>

                      <h3 className="text-base sm:text-xl font-bold text-neutral-900 tracking-tight mb-2">
                        Drop an image to make a charm
                      </h3>

                      <p className="text-xs sm:text-sm text-neutral-500 max-w-md mb-5 sm:mb-6 leading-relaxed">
                        PNG, JPEG, WebP or HEIC. The background is removed and the subject found for you. You can also paste an image.
                      </p>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#90B800] hover:bg-[#7D9E00] text-white text-sm font-bold border border-[#90B800] transition-all shadow-sm hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap"
                      >
                        Choose Image...
                      </button>
                    </div>
                  </div>
                ) : (
                  /* State B: ACTIVE 3-COLUMN STUDIO (Stacks cleanly on mobile!) */
                  <div className="flex-1 flex flex-col md:flex-row overflow-y-auto md:overflow-hidden pb-28 md:pb-0">
                    {/* Column 1: Original Image Thumbnail Card */}
                    <div className="hidden md:flex w-48 sm:w-56 p-4 border-r border-neutral-200 bg-[#F9FAF6] flex-col shrink-0 overflow-y-auto">
                      <div className="text-[11px] font-semibold text-neutral-500 mb-2 uppercase tracking-wider">
                        Original
                      </div>
                      <div className="rounded-xl overflow-hidden border border-neutral-200 bg-white p-1.5 shadow-sm">
                        <img
                          src={originalImageUrl || ''}
                          alt="Original"
                          className="w-full h-44 object-contain rounded-lg bg-neutral-100"
                        />
                      </div>
                      <div className="mt-2.5">
                        <div className="text-xs font-medium text-neutral-900 truncate" title={uploadedFileName}>
                          {uploadedFileName}
                        </div>
                        <div className="text-[11px] text-neutral-500 mt-0.5 font-mono">
                          {imageDimensions ? `${imageDimensions.width} × ${imageDimensions.height}` : ''}
                        </div>
                      </div>
                    </div>

                    {/* Column 2: Center Main Preview with Subtabs (Cut-out, Charm, On the Rope) */}
                    <div className="flex-1 min-w-0 md:min-w-[320px] flex flex-col p-3 sm:p-4 md:overflow-y-auto">
                      {/* Subtabs matching Hangly: Cut-out | Charm | On the Rope */}
                      <div className="flex items-center justify-center gap-6 mb-3 shrink-0">
                        {[
                          { id: 'cutout', label: 'Cut-out' },
                          { id: 'charm', label: 'Charm' },
                          { id: 'onrope', label: 'On the Rope' },
                        ].map((tab) => {
                          const isActive = createViewMode === tab.id;
                          return (
                            <button
                              key={tab.id}
                              onClick={() => {
                                sound.playClick();
                                setCreateViewMode(tab.id as any);
                              }}
                              className={`text-xs font-semibold pb-1 relative transition-colors ${
                                isActive ? 'text-neutral-900' : 'text-neutral-500 hover:text-neutral-800'
                              }`}
                            >
                              <span>{tab.label}</span>
                              {isActive && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#90B800] rounded-full" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Center Preview Card */}
                      <div className="flex-1 min-h-[340px] rounded-2xl border border-neutral-200 relative flex flex-col items-center justify-center overflow-hidden bg-white shadow-sm">
                        {isProcessingBg && (
                          <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex flex-col items-center justify-center z-30">
                            <Loader2 size={28} className="text-[#90B800] animate-spin mb-2" />
                            <span className="text-xs text-neutral-900 font-medium">Removing background...</span>
                          </div>
                        )}

                        {/* Mode 1: Cut-out (Checkerboard transparent pattern) */}
                        {createViewMode === 'cutout' && (
                          <div className="w-full h-full relative flex items-center justify-center p-6">
                            <div
                              className="absolute inset-0 opacity-40"
                              style={{
                                backgroundImage:
                                  'linear-gradient(45deg, #E5E7EB 25%, transparent 25%), linear-gradient(-45deg, #E5E7EB 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #E5E7EB 75%), linear-gradient(-45deg, transparent 75%, #E5E7EB 75%)',
                                backgroundSize: '20px 20px',
                                backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                              }}
                            />
                            <img
                              src={createdImageUrl}
                              alt="Cutout"
                              className="max-h-[260px] max-w-[260px] object-contain relative z-10 drop-shadow-md"
                              style={{
                                transform: `scale(${(charmFill / 92) * (charmSizeScale / 12)})`,
                                transition: 'transform 0.08s ease-out',
                              }}
                            />
                            <div className="absolute bottom-2.5 text-[11px] text-neutral-500 pointer-events-none">
                              Check the edges of the cut-out.
                            </div>
                            <div className="absolute bottom-2.5 left-3 text-[10px] text-neutral-600 flex items-center gap-1">
                              <span>🔍</span>
                              <span>1 subject detected</span>
                            </div>
                          </div>
                        )}

                        {/* Mode 2: Charm (3D lighting & rim drop shadow on card) */}
                        {createViewMode === 'charm' && (
                          <div className="w-full h-full relative flex flex-col items-center justify-center p-6 bg-gradient-to-br from-[#F9FAF6] to-[#EEF2E6]">
                            <img
                              src={createdImageUrl}
                              alt="Charm Preview"
                              className="max-h-[260px] max-w-[260px] object-contain relative z-10 drop-shadow-[0_16px_32px_rgba(0,0,0,0.18)] filter brightness-105"
                              style={{
                                transform: `scale(${(charmFill / 92) * (charmSizeScale / 12)})`,
                                transition: 'transform 0.08s ease-out',
                              }}
                            />
                            <div className="absolute bottom-2.5 text-[11px] text-neutral-500 pointer-events-none">
                              The charm as the rope will draw it.
                            </div>
                          </div>
                        )}

                        {/* Mode 3: On the Rope (Interactive swinging pendulum rig) */}
                        {createViewMode === 'onrope' && (
                          <div className="w-full h-full relative flex flex-col items-center justify-center">
                            <RealisticHangingCharm
                              customCharm={{
                                src: createdImageUrl,
                                width: Math.round(118 * (cutoutDimensions.height > 0 ? cutoutDimensions.width / cutoutDimensions.height : 0.8)),
                                height: 118,
                                attachOffsetX: 0,
                                attachOffsetY: 0,
                                anchorXRatio: charmAnchor.x,
                                anchorYRatio: charmAnchor.y,
                                exitXRatio: 0.5,
                                exitYRatio: 1.0,
                                name: charmNameInput || 'Custom Charm',
                                aspect: cutoutDimensions.height > 0 ? cutoutDimensions.width / cutoutDimensions.height : 0.8,
                              }}
                              ropeLength={Math.min(235, Math.round(ropeLengthPx * 0.38 + 32))}
                              ropeWidth={ropeWidthPx}
                              ropeStyle={selectedRopeStyle}
                              scale={charmSizeScale / 12}
                              isElastic={ropeType === 'elastic'}
                              className="w-full h-full"
                            />
                            <div className="absolute bottom-2.5 text-[11px] text-neutral-500 pointer-events-none">
                              Push it to see how its weight swings.
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Column 3: Right Controls Panel */}
                    <div className="w-full md:w-72 lg:w-80 p-4 border-t md:border-t-0 md:border-l border-neutral-200 bg-[#F9FAF6] flex flex-col md:overflow-y-auto space-y-4 shrink-0">
                      {/* Section: Background */}
                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-neutral-900 tracking-tight">Background</div>
                        <div className="space-y-1.5">
                          {[
                            { id: 'auto', label: 'Automatic' },
                            { id: 'subject', label: 'Detected subject' },
                            { id: 'flat', label: 'Flat background' },
                            { id: 'original', label: 'Keep original' },
                          ].map((opt) => {
                            const isSelected = isolationMode === opt.id;
                            return (
                              <label
                                key={opt.id}
                                onClick={() => handleIsolationModeChange(opt.id as any)}
                                className="flex items-center gap-2.5 text-xs text-neutral-700 hover:text-neutral-900 cursor-pointer py-0.5 select-none"
                              >
                                <div
                                  className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-colors ${
                                    isSelected
                                      ? 'border-[#90B800] bg-[#90B800]/20'
                                      : 'border-neutral-300 bg-white'
                                  }`}
                                >
                                  {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-[#90B800]" />}
                                </div>
                                <span className={isSelected ? 'text-neutral-900 font-semibold' : ''}>{opt.label}</span>
                              </label>
                            );
                          })}
                        </div>

                        {/* Tolerance Slider for Flat background */}
                        {isolationMode === 'flat' && (
                          <div className="space-y-1 pt-1.5 pb-0.5">
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-neutral-700">Tolerance</span>
                              <span className="font-mono text-neutral-900 text-[11px] font-semibold text-right min-w-[50px]">{cornerTolerance}</span>
                            </div>
                            <input
                              type="range"
                              min="5"
                              max="80"
                              value={cornerTolerance}
                              onChange={(e) => handleToleranceChange(Number(e.target.value))}
                              className="creator-purple-slider w-full cursor-pointer"
                            />
                            <div className="text-[10px] text-neutral-500 leading-relaxed">
                              How different from the corner colour a pixel may be and still count as background.
                            </div>
                          </div>
                        )}

                        {isolationMode === 'auto' && (
                          <p className="text-[10px] text-neutral-500 leading-relaxed pt-1">
                            Existing transparency is kept. Otherwise the detected subject is used, then a flat-background fill.
                          </p>
                        )}
                        {isolationMode === 'subject' && (
                          <p className="text-[10px] text-neutral-500 leading-relaxed pt-1">
                            The main subject is detected and isolated.
                          </p>
                        )}
                        {isolationMode === 'original' && (
                          <p className="text-[10px] text-neutral-500 leading-relaxed pt-1">
                            The image is used exactly as it is.
                          </p>
                        )}
                      </div>

                      {/* Section: Charm Name & Sliders */}
                      <div className="space-y-3 pt-3 border-t border-neutral-200">
                        <div className="text-xs font-semibold text-neutral-900 tracking-tight">Charm</div>
                        <input
                          type="text"
                          value={charmNameInput}
                          onChange={(e) => setCharmNameInput(e.target.value)}
                          className="w-full bg-white border border-neutral-200 rounded-lg px-2.5 py-1 text-xs text-neutral-900 focus:outline-none focus:border-[#90B800]"
                          placeholder="Charm name..."
                        />

                        {/* Size slider */}
                        <div className="space-y-0.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-neutral-700">Size</span>
                            <span className="font-mono text-neutral-900 text-[11px] font-semibold text-right min-w-[50px]">{charmSizeScale}%</span>
                          </div>
                          <input
                            type="range"
                            min="5"
                            max="35"
                            value={charmSizeScale}
                            onChange={(e) => setCharmSizeScale(Number(e.target.value))}
                            className="creator-purple-slider w-full cursor-pointer"
                          />
                          <div className="text-[10px] text-neutral-500">
                            How large it hangs. Nothing to do with how heavy it is.
                          </div>
                        </div>

                        {/* Weight slider */}
                        <div className="space-y-0.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-neutral-700">Weight</span>
                            <span className="font-mono text-neutral-900 text-[11px] font-semibold text-right min-w-[50px]">×{charmWeight.toFixed(2)}</span>
                          </div>
                          <input
                            type="range"
                            min="0.30"
                            max="2.50"
                            step="0.05"
                            value={charmWeight}
                            onChange={(e) => handleWeightChange(Number(e.target.value))}
                            className="creator-purple-slider w-full cursor-pointer"
                          />
                          <div className="text-[10px] text-neutral-500">
                            How it swings. It does not change the size.
                          </div>
                        </div>

                        {/* Fill slider */}
                        <div className="space-y-0.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-neutral-700">Fill</span>
                            <span className="font-mono text-neutral-900 text-[11px] font-semibold text-right min-w-[50px]">{charmFill}%</span>
                          </div>
                          <input
                            type="range"
                            min="60"
                            max="100"
                            value={charmFill}
                            onChange={(e) => handleFillChange(Number(e.target.value))}
                            className="creator-purple-slider w-full cursor-pointer"
                          />
                          <div className="text-[10px] text-neutral-500">
                            How much of its square the picture takes. Not size, not weight.
                          </div>
                        </div>
                      </div>

                      {/* Section: Physics */}
                      <div className="space-y-1 pt-3 border-t border-neutral-200">
                        <div className="text-xs font-semibold text-neutral-900 tracking-tight mb-1">Physics</div>
                        <div className="flex justify-between items-center text-xs text-neutral-700">
                          <span>Mass</span>
                          <span className="font-mono text-neutral-900 font-semibold text-right min-w-[50px]">{charmMassVal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs text-neutral-700">
                          <span>Analysed</span>
                          <span className="font-mono text-neutral-900 font-semibold text-right min-w-[50px]">{charmAnalysedMass.toFixed(2)}</span>
                        </div>
                        <p className="text-[10px] text-neutral-500 leading-relaxed pt-1">
                          Mass comes from how much shape there is, times your weight. Fill does not change it.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ================= TAB 3: APPEARANCE VIEW (Matching Hangly Image 2) ================= */}
            {activeTab === 'appearance' && (
              <div className="p-4 pb-28 sm:p-7 sm:pb-7 space-y-6 max-w-2xl bg-white text-neutral-900">
                <div>
                  <h3 className="text-2xl font-bold text-neutral-900 tracking-tight">Appearance</h3>
                </div>

                {/* Section: Desktop / Mobile charm visibility */}
                <div className="space-y-3 pb-5 border-b border-neutral-200">
                  <h4 className="text-base sm:text-lg font-bold text-neutral-900 tracking-tight">
                    {isMobileDevice ? 'Mobile charm' : 'Desktop charm'}
                  </h4>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showCharmOnDesktop}
                    onClick={() => {
                      sound.playClick();
                      const next = !showCharmOnDesktop;
                      handleToggleShowCharm(next);
                      const androidBridge = (window as any).HangifyAndroid;
                      if (androidBridge) {
                        if (next && androidBridge.showOverlay) {
                          void syncCharmsToAndroid();
                          const fallbackSrc =
                            cachedAndroidCharmRef.current.data ||
                            (activeCharm?.icon?.startsWith('http')
                              ? activeCharm.icon
                              : `${window.location.origin}${activeCharm?.icon?.startsWith('/') ? '' : '/'}${activeCharm?.icon || '/charms/Evil-Eye.svg'}`);
                          androidBridge.showOverlay(fallbackSrc, activeCharm?.name || 'Hangify Charm');
                        } else if (!next && androidBridge.hideOverlay) {
                          androidBridge.hideOverlay();
                        }
                      }
                    }}
                    className="w-full flex items-center justify-between gap-4 cursor-pointer group py-1.5 select-none text-left rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#90B800] focus-visible:ring-offset-2"
                  >
                    <span>
                      <span className="block text-sm text-neutral-800 group-hover:text-black transition-colors font-medium">
                        {isMobileDevice ? 'Show charm on mobile screen' : 'Show charm on desktop'}
                      </span>
                      <span className="block text-[11px] text-neutral-500 font-normal">
                        Turn off to hide the hanging charm and rope — your setup stays saved
                      </span>
                    </span>
                    <span
                      className={`shrink-0 w-10 h-6 flex items-center rounded-full p-1 transition-colors ${
                        showCharmOnDesktop ? 'bg-[#90B800]' : 'bg-neutral-300'
                      }`}
                    >
                      <span
                        className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                          showCharmOnDesktop ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>

                  {/* Mobile-only Screen Hang Button (works directly inside Android APK & falls back cleanly on mobile web) */}
                  {isMobileDevice && (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        const androidBridge = (window as any).HangifyAndroid;
                        if (androidBridge?.showOverlay) {
                          void syncCharmsToAndroid();
                          const fallbackSrc =
                            cachedAndroidCharmRef.current.data ||
                            (activeCharm?.icon?.startsWith('http')
                              ? activeCharm.icon
                              : `${window.location.origin}${activeCharm?.icon?.startsWith('/') ? '' : '/'}${activeCharm?.icon || '/charms/Evil-Eye.svg'}`);
                          androidBridge.showOverlay(fallbackSrc, activeCharm?.name || 'Hangify Charm');
                          setShowCharmOnDesktop(true);
                        } else {
                          setShowLivePreview(true);
                        }
                      }}
                      className="w-full mt-2 py-2.5 px-4 rounded-xl bg-[#90B800] hover:bg-[#7D9F00] text-[#0B0D12] font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm active:scale-[0.99]"
                    >
                      <Smartphone size={14} />
                      <span>Hang {activeCharm?.name || 'Charm'} on Mobile Screen</span>
                    </button>
                  )}
                  {!showCharmOnDesktop && (
                    <div className="flex items-start gap-2 rounded-xl bg-neutral-50 border border-neutral-200 px-3 py-2">
                      <EyeOff size={13} className="text-neutral-500 mt-0.5 shrink-0" />
                      <p className="text-[11px] text-neutral-600 leading-relaxed">
                        {isMobileDevice
                          ? 'The charm is hidden on your mobile screen. Everything you set below is kept and comes back when you switch this on again.'
                          : 'The charm is hidden on your desktop. Everything you set below is kept and comes back when you switch this on again.'}
                      </p>
                    </div>
                  )}
                </div>

                {/* Section: Charm & Rope */}
                <div className="space-y-5">
                  <h4 className="text-base sm:text-lg font-bold text-neutral-900 tracking-tight">
                    Charm &amp; Rope
                  </h4>

                  {/* 1. Horizontal position */}
                  <div className="space-y-1.5">
                    <div className="text-sm font-medium text-neutral-900">
                      Horizontal position <span className="text-neutral-400">—</span> <span className="text-neutral-900 font-semibold">{horizontalPosPercent}%</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="95"
                      value={horizontalPosPercent}
                      onChange={(e) => setHorizontalPosPercent(Number(e.target.value))}
                      style={{
                        background: `linear-gradient(to right, #90B800 0%, #90B800 ${((horizontalPosPercent - 5) / 90) * 100}%, #E5E7EB ${((horizontalPosPercent - 5) / 90) * 100}%, #E5E7EB 100%)`,
                      }}
                      className="appearance-purple-slider w-full cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-neutral-500">
                      <span>Left</span>
                      <span>Right</span>
                    </div>
                  </div>

                  {/* 2. Vertical position */}
                  <div className="space-y-1.5">
                    <div className="text-sm font-medium text-neutral-900 flex justify-between items-center">
                      <span>
                        Vertical position <span className="text-neutral-400">—</span>{' '}
                        <span className="text-neutral-900 font-semibold">{verticalOffsetPx} pt from the top</span>
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="500"
                      value={verticalOffsetPx}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setVerticalOffsetPx(val);
                        try { localStorage.setItem('orbitkeeps_vertical_offset', String(val)); } catch {}
                      }}
                      style={{
                        background: `linear-gradient(to right, #90B800 0%, #90B800 ${(verticalOffsetPx / 500) * 100}%, #E5E7EB ${(verticalOffsetPx / 500) * 100}%, #E5E7EB 100%)`,
                      }}
                      className="appearance-purple-slider w-full cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-neutral-500">
                      <span>Top</span>
                      <span>Lower</span>
                    </div>
                    <div className="pt-2 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                          Quick presets
                        </span>
                        <button
                          type="button"
                          onClick={handleResetPosition}
                          className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 hover:text-neutral-900 text-[11px] font-semibold border border-neutral-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <RotateCcw size={12} />
                          <span>Reset position</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { label: 'Top', sub: '0 pt', val: 0 },
                          { label: 'Medium', sub: '180 pt', val: 180 },
                          { label: 'Lower', sub: '420 pt', val: 420 },
                        ].map((preset) => {
                          const isActive = verticalOffsetPx === preset.val;
                          return (
                            <button
                              key={preset.val}
                              type="button"
                              onClick={() => {
                                sound.playClick();
                                setVerticalOffsetPx(preset.val);
                                try { localStorage.setItem('orbitkeeps_vertical_offset', String(preset.val)); } catch {}
                              }}
                              className={`flex flex-col items-center justify-center h-12 px-2 rounded-xl border transition-all cursor-pointer select-none ${
                                isActive
                                  ? 'bg-[#90B800]/15 border-[#90B800] text-[#6B8A00] shadow-[0_0_0_1px_rgba(144,184,0,0.2)]'
                                  : 'bg-neutral-50 hover:bg-neutral-100 border-neutral-200 text-neutral-800 hover:border-neutral-300'
                              }`}
                            >
                              <span className="text-xs font-bold leading-tight whitespace-nowrap">{preset.label}</span>
                              <span
                                className={`text-[10px] font-medium leading-tight mt-0.5 tabular-nums whitespace-nowrap ${
                                  isActive ? 'text-[#6B8A00] opacity-80' : 'text-neutral-500'
                                }`}
                              >
                                {preset.sub}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* 3. Charm size & Opacity side-by-side */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
                    {/* Charm size */}
                    <div className="space-y-1.5">
                      <div className="text-sm font-medium text-neutral-900">
                        Charm size <span className="text-neutral-400">—</span> <span className="text-neutral-900 font-semibold">{charmSizePercent}%</span>
                      </div>
                      <input
                        type="range"
                        min="60"
                        max={maxCharmSize}
                        value={charmSizePercent}
                        onChange={(e) => setCharmSizePercent(Number(e.target.value))}
                        style={{
                          background: `linear-gradient(to right, #90B800 0%, #90B800 ${((charmSizePercent - 60) / (maxCharmSize - 60)) * 100}%, #E5E7EB ${((charmSizePercent - 60) / (maxCharmSize - 60)) * 100}%, #E5E7EB 100%)`,
                        }}
                        className="appearance-purple-slider w-full cursor-pointer"
                      />
                    </div>

                    {/* Opacity */}
                    <div className="space-y-1.5">
                      <div className="text-sm font-medium text-neutral-900">
                        Opacity <span className="text-neutral-400">—</span> <span className="text-neutral-900 font-semibold">{charmOpacity}%</span>
                      </div>
                      <input
                        type="range"
                        min="20"
                        max="100"
                        value={charmOpacity}
                        onChange={(e) => setCharmOpacity(Number(e.target.value))}
                        style={{
                          background: `linear-gradient(to right, #90B800 0%, #90B800 ${((charmOpacity - 20) / 80) * 100}%, #E5E7EB ${((charmOpacity - 20) / 80) * 100}%, #E5E7EB 100%)`,
                        }}
                        className="appearance-purple-slider w-full cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* 4. Glow */}
                  <div className="space-y-2 pt-1">
                    <div className="text-sm font-medium text-neutral-900">Glow</div>
                    <div className="flex items-center gap-6">
                      {(['off', 'soft', 'strong'] as const).map((g) => {
                        const isGlowSelected = glowIntensity === g;
                        return (
                          <label
                            key={g}
                            onClick={() => {
                              sound.playClick();
                              setGlowIntensity(g);
                            }}
                            className="flex items-center gap-2 cursor-pointer group select-none"
                          >
                            <div
                              className={`w-4 h-4 rounded-full flex items-center justify-center border transition-all ${
                                isGlowSelected
                                  ? 'border-[#90B800] bg-white'
                                  : 'border-neutral-300 bg-white group-hover:border-neutral-400'
                              }`}
                            >
                              {isGlowSelected && (
                                <div className="w-2 h-2 rounded-full bg-[#90B800]" />
                              )}
                            </div>
                            <span className="text-sm text-neutral-900 capitalize font-normal">{g}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* 5. Rope length */}
                  <div className="space-y-1.5 pt-1">
                    <div className="text-sm font-medium text-neutral-900 flex justify-between items-center">
                      <span>Rope length</span>
                      <span className="text-[#6B8A00] font-mono font-semibold">{ropeLengthPx}px</span>
                    </div>
                    <input
                      type="range"
                      min="40"
                      max="650"
                      value={ropeLengthPx}
                      onChange={(e) => setRopeLengthPx(Number(e.target.value))}
                      style={{
                        background: `linear-gradient(to right, #90B800 0%, #90B800 ${Math.max(0, Math.min(100, ((ropeLengthPx - 40) / 610) * 100))}%, #E5E7EB ${Math.max(0, Math.min(100, ((ropeLengthPx - 40) / 610) * 100))}%, #E5E7EB 100%)`,
                      }}
                      className="appearance-purple-slider w-full cursor-pointer"
                    />
                  </div>

                  {/* 6. Rope type & Mouse interaction side-by-side */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
                    {/* Rope type */}
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-neutral-900">Rope type</div>
                      <div className="flex items-center gap-5">
                        {(['standard', 'elastic'] as const).map((t) => {
                          const isTypeSelected = ropeType === t;
                          return (
                            <label
                              key={t}
                              onClick={() => {
                                sound.playClick();
                                setRopeType(t);
                              }}
                              className="flex items-center gap-2 cursor-pointer group select-none"
                            >
                              <div
                                className={`w-4 h-4 rounded-full flex items-center justify-center border transition-all ${
                                  isTypeSelected
                                    ? 'border-[#90B800] bg-white'
                                    : 'border-neutral-300 bg-white group-hover:border-neutral-400'
                                }`}
                              >
                                {isTypeSelected && (
                                  <div className="w-2 h-2 rounded-full bg-[#90B800]" />
                                )}
                              </div>
                              <span className="text-sm text-neutral-900 capitalize font-normal">{t}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {/* Mouse interaction */}
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-neutral-900">Mouse interaction</div>
                      <div className="flex items-center gap-5">
                        {(['normal', 'reactive'] as const).map((m) => {
                          const isInteractionSelected = mouseInteraction === m;
                          return (
                            <label
                              key={m}
                              onClick={() => {
                                sound.playClick();
                                setMouseInteraction(m);
                              }}
                              className="flex items-center gap-2 cursor-pointer group select-none"
                            >
                              <div
                                className={`w-4 h-4 rounded-full flex items-center justify-center border transition-all ${
                                  isInteractionSelected
                                    ? 'border-[#90B800] bg-white'
                                    : 'border-neutral-300 bg-white group-hover:border-neutral-400'
                                }`}
                              >
                                {isInteractionSelected && (
                                  <div className="w-2 h-2 rounded-full bg-[#90B800]" />
                                )}
                              </div>
                              <span className="text-sm text-neutral-900 capitalize font-normal">{m}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-neutral-500 leading-relaxed pt-0.5">
                    Elastic stretches when you pull the charm. Reactive drifts away from a quick pointer.
                  </p>
                </div>

                {/* Section: Behaviour */}
                <div className="space-y-4 pt-4 border-t border-neutral-200">
                  <h4 className="text-base sm:text-lg font-bold text-neutral-900 tracking-tight">
                    Behaviour
                  </h4>
                  <div className="space-y-3">
                    {[
                      {
                        label: 'Always on top of other windows',
                        desc: 'Keep charm swinging over other apps',
                        value: alwaysOnTop,
                        onClick: () => handleToggleAlwaysOnTop(!alwaysOnTop),
                      },
                      {
                        label: 'Hang directly on the desktop wallpaper',
                        desc: 'Hang behind open windows on wallpaper',
                        value: onTheDesktop,
                        onClick: () => handleToggleOnTheDesktop(!onTheDesktop),
                      },
                      {
                        label: 'Launch at login',
                        desc: 'Start automatically when system boots',
                        value: launchAtLogin,
                        onClick: () => handleToggleLaunchAtLogin(!launchAtLogin),
                      },
                      {
                        label: 'Swing on launch & appearance',
                        desc: 'Charm gently swings when entering view',
                        value: swingOnLaunch,
                        onClick: () => handleToggleSwingOnLaunch(!swingOnLaunch),
                      },
                      {
                        label: 'Auto-hide on video playback',
                        desc: 'Hide automatically during full-screen movies',
                        value: autoHideFullscreen,
                        onClick: () => handleToggleAutoHideFullscreen(!autoHideFullscreen),
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        onClick={() => {
                          sound.playClick();
                          item.onClick();
                        }}
                        className="flex items-center justify-between cursor-pointer group py-1.5 select-none"
                      >
                        <div>
                          <div className="text-sm text-neutral-800 group-hover:text-black transition-colors font-medium">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-neutral-500">{item.desc}</div>
                        </div>
                        <button
                          type="button"
                          className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors ${
                            item.value ? 'bg-[#90B800]' : 'bg-neutral-300'
                          }`}
                        >
                          <div
                            className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                              item.value ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    ))}

                    {/* Spider-Man Entrance Animation */}
                    {activeVisibleCharmIds.some((id) => id.toLowerCase().includes('spider')) && (
                      <label className="flex items-center justify-between cursor-pointer group py-2 px-3 rounded-xl bg-neutral-50 border border-neutral-200 transition-colors">
                        <div>
                          <div className="text-sm text-neutral-800 group-hover:text-black font-medium flex items-center gap-1.5">
                            <span>Spider-Man entrance animation</span>
                            <span className="text-[10px] text-[#6B8A00] font-mono px-1.5 py-0.2 bg-[#90B800]/20 rounded">
                              Hero
                            </span>
                          </div>
                          <div className="text-[11px] text-neutral-500">Play custom web-slinging entrance motion & sound</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setSpiderManEntrance(!spiderManEntrance);
                          }}
                          className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors ${
                            spiderManEntrance ? 'bg-[#90B800]' : 'bg-neutral-300'
                          }`}
                        >
                          <div
                            className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                              spiderManEntrance ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </label>
                    )}

                    {/* Sound Volume Slider */}
                    <div className="pt-2 border-t border-neutral-200 space-y-1.5">
                      <div className="text-sm font-medium text-neutral-900 flex justify-between items-center">
                        <span>
                          Sound volume <span className="text-neutral-400">—</span>{' '}
                          <span className="text-neutral-900 font-semibold">{soundVolume}%</span>
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={soundVolume}
                        onChange={(e) => handleSoundVolumeChange(Number(e.target.value))}
                        style={{
                          background: `linear-gradient(to right, #90B800 0%, #90B800 ${soundVolume}%, #E5E7EB ${soundVolume}%, #E5E7EB 100%)`,
                        }}
                        className="appearance-purple-slider w-full cursor-pointer"
                      />
                    </div>

                    {/* User display name */}
                    <div className="pt-2 border-t border-neutral-200 space-y-1.5">
                      <label className="text-sm font-medium text-neutral-900">About You (Desktop User)</label>
                      <input
                        type="text"
                        value={username}
                        onChange={(e) => handleUsernameChange(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2 text-xs text-neutral-900 focus:outline-none focus:border-[#90B800]"
                        placeholder="Your name"
                      />
                    </div>

                    {/* Privacy Section */}
                    <div className="p-4 rounded-2xl bg-[#F9FAF6] border border-neutral-200 space-y-2 mt-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-semibold text-neutral-900">Privacy</div>
                          <div className="text-xs text-neutral-600 max-w-sm leading-relaxed">
                            Hangly runs entirely on your device, collects zero telemetry, and stores everything in your local app data.
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setActiveTab('about');
                            setAuditActive(true);
                          }}
                          className="text-xs text-[#90B800] hover:text-[#7D9E00] hover:underline font-semibold whitespace-nowrap ml-4 shrink-0"
                        >
                          View privacy details
                        </button>
                      </div>
                    </div>

                    {/* Restore Defaults Button */}
                    <div className="pt-4 border-t border-neutral-200 flex items-center justify-between">
                      <span className="text-xs text-neutral-500">
                        Reset rope geometry, visual options, and physics to factory defaults.
                      </span>
                      <button
                        type="button"
                        onClick={handleRestoreDefaults}
                        className="px-4 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 text-xs font-semibold text-[#6B8A00] hover:text-[#526B00] transition-all shadow-sm shrink-0"
                      >
                        Restore defaults
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ================= TAB 4: ABOUT VIEW ================= */}
            {activeTab === 'about' && (
              <div className="p-4 pb-28 sm:p-6 sm:pb-6 space-y-6 text-neutral-900">
                <div className="flex items-center gap-4">
                  {AppIconImage.path() && (
                    <img
                      src={AppIconImage.path()!}
                      alt={AppInfo.name}
                      className="w-16 h-16 rounded-2xl shadow-md border border-neutral-200 object-contain p-1 bg-white shrink-0"
                    />
                  )}
                  <div className="space-y-1">
                    <h3 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight flex items-center gap-2">
                      <span>{AppInfo.name}</span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-[#90B800]/15 text-[#6B8A00] border border-[#90B800]/40">
                        v{AppInfo.version} (Build {AppInfo.buildNumber})
                      </span>
                    </h3>
                    <p className="text-xs text-neutral-500">
                      Native hardware-accelerated desktop charm companion for Windows & macOS.
                    </p>
                    <p className="text-[11px] text-neutral-400">
                      {AppInfo.copyright}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#6B8A00] uppercase tracking-wider">
                    Your Companion Milestones
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: 'Launches', value: '42' },
                      { label: 'Charms hung', value: '118' },
                      { label: 'Swings survived', value: '14,890' },
                      { label: 'Secrets found', value: secretsCount.toString() },
                    ].map((m) => (
                      <div
                        key={m.label}
                        className="bg-neutral-50 border border-neutral-200 p-3 rounded-2xl text-center space-y-1"
                      >
                        <div className="text-xl sm:text-2xl font-extrabold text-neutral-900 font-mono">
                          {m.value}
                        </div>
                        <div className="text-[11px] text-neutral-500 font-medium">
                          {m.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <button
                    onClick={handleCheckUpdate}
                    disabled={checkingUpdate}
                    className="w-full py-3 rounded-xl bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 text-xs font-semibold text-neutral-800 transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw
                      size={14}
                      className={checkingUpdate ? 'animate-spin text-[#90B800]' : 'text-[#90B800]'}
                    />
                    <span>
                      {checkingUpdate ? 'Connecting to live Hangify update registry...' : 'Check for updates'}
                    </span>
                  </button>

                  {/* Update Available Banner */}
                  {updateInfo?.hasUpdate && (
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-[#F4F6EE] to-[#E9F0D0] border-2 border-[#90B800] text-neutral-900 space-y-3 shadow-md animate-fadeIn">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#90B800] animate-ping" />
                          <span className="font-extrabold text-xs text-[#556E00] uppercase tracking-wide">
                            🚀 Update Available!
                          </span>
                        </div>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#90B800] text-black font-bold">
                          v{updateInfo.latestVersion} (Build {updateInfo.latestBuild})
                        </span>
                      </div>

                      {updateInfo.notes && (
                        <p className="text-xs text-neutral-700 leading-relaxed font-medium">
                          {updateInfo.notes}
                        </p>
                      )}

                      {updateInfo.changelog && updateInfo.changelog.length > 0 && (
                        <div className="space-y-1 bg-white/80 backdrop-blur-sm p-3 rounded-xl border border-[#90B800]/30 text-[11px] text-neutral-700">
                          <div className="font-bold text-neutral-900 text-xs mb-1">What's New in this Build:</div>
                          {updateInfo.changelog.map((item, idx) => (
                            <div key={idx} className="flex items-start gap-1.5">
                              <span className="text-[#90B800] font-bold">•</span>
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="pt-1 space-y-2">
                        <button
                          onClick={async () => {
                            sound.playClick();
                            const native = (window as any).orbitkeepsNative;
                            if (native && typeof native.refreshLiveApp === 'function') {
                              await native.refreshLiveApp();
                              return;
                            }
                            if (isNative) {
                              window.location.replace(`https://hangify.co.in/?app=true&v=${Date.now()}`);
                              return;
                            }
                            window.location.replace(`${window.location.origin}/?app=true&v=${Date.now()}`);
                          }}
                          className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#90B800] to-[#E1E100] text-black font-extrabold text-xs hover:brightness-105 active:scale-95 transition-all shadow flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <RefreshCw size={14} className="text-black" />
                          <span>Apply Update Inside App (No Reinstall)</span>
                        </button>
                        <div className="text-center">
                          <button
                            type="button"
                            onClick={() => handleDownload('windows-installer')}
                            className="text-[10px] text-neutral-600 hover:text-black underline cursor-pointer"
                          >
                            Optional: download desktop installer ({updateInfo.fileSize || '~195 MB'})
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Up to date confirmation */}
                  {updateInfo && !updateInfo.hasUpdate && (
                    <div className="p-3 rounded-xl bg-[#F4F6EE] border border-[#90B800]/40 text-xs text-neutral-800 flex items-center gap-2 animate-fadeIn">
                      <Check size={14} className="text-[#90B800] shrink-0" />
                      <span>
                        Hangify v{updateInfo.currentVersion} (Build {updateInfo.currentBuild}) is the latest version. All channels synchronized.
                      </span>
                    </div>
                  )}

                  {/* Error banner */}
                  {updateError && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 flex items-center gap-2 animate-fadeIn">
                      <span className="text-sm">⚠️</span>
                      <span>{updateError}</span>
                    </div>
                  )}

                  <button
                    onClick={handleSecret}
                    className="w-full py-3 rounded-xl bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 text-xs font-semibold text-[#6B8A00] transition-colors flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Sparkles size={14} className="text-[#90B800]" />
                    <span>Tell me a secret</span>
                  </button>

                  {secretMessage && (
                    <div className="p-3 rounded-xl bg-[#F4F6EE] border border-[#90B800]/60 text-xs text-neutral-800 leading-relaxed animate-fadeIn">
                      {secretMessage}
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
                  <div className="text-xs font-bold text-neutral-900">
                    Download Native Packages Directly:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      onClick={() => handleDownload('windows-installer')}
                      className="px-3 py-2.5 rounded-xl bg-white hover:bg-neutral-100 border border-neutral-200 text-xs font-medium text-neutral-900 flex items-center gap-2.5 transition-colors text-left shadow-sm"
                    >
                      <Monitor size={15} className="text-[#90B800] shrink-0" />
                      <div className="min-w-0">
                        <div className="font-semibold truncate">Windows Installer</div>
                        <div className="text-[10px] text-neutral-500 truncate">
                          Setup.exe (1-Click Install)
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => handleDownload('windows')}
                      className="px-3 py-2.5 rounded-xl bg-white hover:bg-neutral-100 border border-neutral-200 text-xs font-medium text-neutral-900 flex items-center gap-2.5 transition-colors text-left shadow-sm"
                    >
                      <Monitor size={15} className="text-[#90B800] shrink-0" />
                      <div className="min-w-0">
                        <div className="font-semibold truncate">Direct Setup (.exe)</div>
                        <div className="text-[10px] text-neutral-500 truncate">
                          Standalone Windows Installer
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => handleDownload('mac')}
                      className="px-3 py-2.5 rounded-xl bg-white hover:bg-neutral-100 border border-neutral-200 text-xs font-medium text-neutral-900 flex items-center gap-2.5 transition-colors text-left shadow-sm"
                    >
                      <Apple size={15} className="text-[#90B800] shrink-0" />
                      <div className="min-w-0">
                        <div className="font-semibold truncate">macOS App</div>
                        <div className="text-[10px] text-neutral-500 truncate">
                          Apple Silicon & Intel
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Section: Support Creator UPI */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-[#F4F6EE] via-white to-[#EEF5DC] border border-[#90B800]/40 shadow-sm space-y-3.5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#E1E100]/20 rounded-full blur-2xl pointer-events-none" />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#90B800]/20 border border-[#90B800]/40 flex items-center justify-center text-[#90B800] shadow-sm">
                        <Heart size={18} className="fill-[#90B800]/40 text-[#90B800]" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-neutral-900 tracking-tight">{SupportCard.Title}</h4>
                        <p className="text-[11px] text-neutral-500">Independent software craft, 100% ad-free & tracker-free.</p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#90B800]/20 text-[#6B8A00] border border-[#90B800]/30">
                      {SupportCard.Amount}
                    </span>
                  </div>

                  <p className="text-xs text-neutral-700 leading-relaxed">
                    If having a companion hanging from your screen brightened your day, consider chipping in{' '}
                    <strong className="text-neutral-900 font-bold">{SupportCard.Amount}</strong> to keep Hangify free, open-source, and thriving.
                  </p>

                  <button
                    onClick={() => {
                      sound.playClick();
                      setIsSupportSheetOpen(true);
                    }}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-[#90B800] to-[#7D9E00] hover:from-[#7D9E00] hover:to-[#6B8A00] text-white font-bold text-xs tracking-wide shadow-md transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
                  >
                    <Heart size={15} className="fill-white" />
                    <span>Support with UPI QR Code ({SupportCard.Amount})</span>
                  </button>
                </div>

                {/* Section: Frame Audit & Performance Diagnostics */}
                <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold text-neutral-900 flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${auditActive ? 'bg-[#90B800] animate-pulse' : 'bg-neutral-400'}`} />
                      <span>Frame Audit & Diagnostics</span>
                    </div>
                    <span className="text-[10px] font-mono text-[#6B8A00]">
                      {auditActive ? 'Active (HANGLY_AUDIT_FRAMES=1)' : 'Inert (Zero-Overhead)'}
                    </span>
                  </div>

                  <p className="text-[11px] text-neutral-600 leading-relaxed">
                    Per-frame compositor timing (<span className="text-neutral-900 font-mono">{globalDisplayTiming.getHz()}Hz / {globalDisplayTiming.getPeriodMs().toFixed(1)}ms</span> VSync lock) eliminating physics judder, plus WeakRef memory leak tracking.
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      onClick={handleToggleAudit}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                        auditActive
                          ? 'bg-[#90B800] text-white border-[#90B800]'
                          : 'bg-white text-neutral-700 border-neutral-200 hover:text-neutral-900'
                      }`}
                    >
                      {auditActive ? 'Disable Frame Audit' : 'Enable Frame Audit'}
                    </button>

                    <button
                      onClick={handleRunLeakReport}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-neutral-100 text-neutral-700 hover:text-neutral-900 border border-neutral-200 transition-all"
                    >
                      Run WeakRef Leak Report
                    </button>
                  </div>

                  {auditReportMessage && (
                    <div className="p-2.5 rounded-xl bg-white border border-neutral-200 text-[11px] font-mono text-neutral-800 break-all leading-normal">
                      {auditReportMessage}
                    </div>
                  )}
                </div>

                {/* Section: Official Links & Creator Credit */}
                <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-2.5">
                  <div className="text-xs font-bold text-neutral-900">
                    About & Resources
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600">
                    <a
                      href={AppInfo.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-[#90B800] underline underline-offset-4 decoration-neutral-300 transition-colors"
                    >
                      Website
                    </a>
                    <span>•</span>
                    <a
                      href={AppInfo.gitHubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-[#90B800] underline underline-offset-4 decoration-neutral-300 transition-colors"
                    >
                      GitHub
                    </a>
                    <span>•</span>
                    <a
                      href={AppInfo.releaseNotesUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-[#90B800] underline underline-offset-4 decoration-neutral-300 transition-colors"
                    >
                      Release Notes
                    </a>
                  </div>
                  <div className="pt-2 border-t border-neutral-200 text-[11px] text-neutral-500 flex items-center justify-between">
                    <span>{AppInfo.creatorHandle}</span>
                    <span>{AppInfo.creatorDisciplines}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ================= RIGHT LIVE PREVIEW STAGE (TOGGLEABLE VIA BUTTON; HIDDEN BY DEFAULT FOR FULL BIG SCREEN) ================= */}
          {activeTab !== 'create' && showLivePreview && (
            <div className="fixed inset-0 z-[60] md:static md:z-auto flex flex-col w-full md:w-80 lg:flex-1 h-full md:h-auto min-h-[260px] md:min-h-0 bg-gradient-to-br from-[#FAFAF7] via-[#F4F6EE] to-[#EBF0DC] overflow-hidden md:border-l border-neutral-200 shrink-0 animate-fadeIn">
              {/* Mobile Close Preview Bar */}
              <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#141822] border-b border-white/10 z-30 shrink-0">
                <span className="text-xs font-bold text-[#edeff5]">Live Charm Preview</span>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setShowLivePreview(false);
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#90B800] text-[#0B0D12] text-xs font-bold flex items-center gap-1.5"
                >
                  <EyeOff size={13} />
                  <span>Hide Preview</span>
                </button>
              </div>
              {/* Concentric Wallpaper Rings */}
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <radialGradient id="modalGlow" cx="50%" cy="30%" r="65%">
                    <stop offset="0%" stopColor="#E1E100" stopOpacity="0.22" />
                    <stop offset="50%" stopColor="#90B800" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect width="100%" height="100%" fill="url(#modalGlow)" />
                <circle cx="50%" cy="30%" r="100" fill="none" stroke="#90B800" strokeWidth="1" strokeOpacity="0.20" />
                <circle cx="50%" cy="30%" r="180" fill="none" stroke="#90B800" strokeWidth="1" strokeOpacity="0.14" />
                <circle cx="50%" cy="30%" r="280" fill="none" stroke="#90B800" strokeWidth="1" strokeOpacity="0.09" />
                <circle cx="50%" cy="30%" r="390" fill="none" stroke="#90B800" strokeWidth="1" strokeOpacity="0.05" />
              </svg>

              {/* Top Desktop Indicator */}
              <div className="relative z-20 p-3 flex items-center justify-between text-[11px] text-neutral-500">
                <div className="flex items-center gap-1.5 bg-white/90 px-2.5 py-1 rounded-lg border border-neutral-200 shadow-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#90B800]" />
                  <span className="text-neutral-900 font-medium">
                    {charmSlotsCount} Charm{charmSlotsCount > 1 ? 's' : ''} Stacked
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="bg-white/90 px-2.5 py-1 rounded-lg border border-neutral-200 capitalize font-medium text-neutral-700 shadow-xs">
                    {selectedRopeStyle} cord
                  </div>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setShowLivePreview(false);
                    }}
                    title="Hide Live Preview (Expand to Full Big Screen)"
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/90 hover:bg-white text-neutral-600 hover:text-[#90B800] border border-neutral-200 text-xs font-semibold transition-colors shadow-xs"
                  >
                    <EyeOff size={12} />
                    <span>Hide</span>
                  </button>
                </div>
              </div>

              {/* REALISTIC HANGING CHARM RIG (RENDERING BOTH/ALL CHARMS & GENUINE ROPE TEXTURE) */}
              <div
                className="absolute inset-0 pointer-events-auto z-20 transition-[opacity,filter] duration-150 overflow-visible"
                style={{
                  opacity: charmOpacity / 100,
                  filter: glowIntensity === 'strong'
                    ? 'drop-shadow(0 0 24px rgba(225,225,0,0.85)) drop-shadow(0 0 8px rgba(144,184,0,0.7))'
                    : glowIntensity === 'soft'
                    ? 'drop-shadow(0 0 14px rgba(225,225,0,0.6))'
                    : 'none',
                }}
              >
                <RealisticHangingCharm
                  key={`${activeVisibleCharmIds.join('-')}-${resetKey}`}
                  charmIds={activeVisibleCharmIds}
                  ropeLength={Math.min(235, Math.round(ropeLengthPx * 0.38 + 32))}
                  ropeWidth={ropeWidthPx}
                  ropeStyle={selectedRopeStyle}
                  initialSwing={12}
                  scale={charmSizePercent / 100}
                  isElastic={ropeType === 'elastic'}
                  anchorXRatio={horizontalPosPercent / 100}
                  anchorYOffset={Math.round((verticalOffsetPx / 500) * 110)}
                  className="w-full h-full"
                />

                {/* Grab and swing prompt */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1.5 text-[10px] text-neutral-700 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full border border-neutral-200 pointer-events-none whitespace-nowrap shadow-md">
                  <span className="text-[#90B800]">✋</span>
                  <span>Grab. Swing. Let go.</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= SAVE SUCCESS POPUP MODAL (Matching Hangly Image 3) ================= */}
      {isSaveSuccessModalOpen && lastSavedCharm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn select-none">
          <div className="relative w-full max-w-[400px] bg-white border border-neutral-200 rounded-2xl p-7 shadow-2xl flex flex-col items-center text-center">
            {/* Center Square / Fitted Charm Thumbnail */}
            <div className="w-24 h-28 rounded-xl bg-neutral-50 border border-neutral-200 p-2 flex items-center justify-center shadow-inner overflow-hidden">
              <img
                src={lastSavedCharm.icon}
                alt={lastSavedCharm.name}
                className="max-h-full max-w-full object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.2)]"
              />
            </div>

            {/* Title */}
            <h3 className="text-neutral-900 text-base sm:text-lg font-semibold mt-4 tracking-tight px-2 break-words">
              Saved “{lastSavedCharm.name}” to your library
            </h3>

            {/* Subtitle */}
            <p className="text-neutral-500 text-xs sm:text-sm mt-1 mb-6">
              It's on the rope now.
            </p>

            {/* Two Action Buttons: Make Another & Done (HanglyButtons) */}
            <div className="flex items-center justify-center gap-3 w-full">
              <div className="flex-1 max-w-[150px]">
                <HanglySecondaryButton height={44} onClick={handleMakeAnother}>
                  Make Another
                </HanglySecondaryButton>
              </div>
              <div className="flex-1 max-w-[150px]">
                <HanglyPrimaryButton height={44} onClick={handleDoneSaving}>
                  Done
                </HanglyPrimaryButton>
              </div>
            </div>

            {/* Export as Hangly-compatible SVG */}
            <button
              onClick={() => handleDownloadCharmSvg(lastSavedCharm)}
              className="mt-4 flex items-center gap-1.5 text-xs text-neutral-500 hover:text-[#90B800] transition-colors"
              title="Download charm artwork as Hangly .svg format"
            >
              <Download size={13} />
              <span>Export Hangly .svg</span>
            </button>
          </div>
        </div>
      )}

      {/* ================= DELETE CONFIRMATION DIALOG (WinUI ContentDialog matching ConfirmAndDeleteAsync) ================= */}
      {deleteConfirmCharm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn select-none">
          <div className="relative w-full max-w-[420px] bg-white border border-neutral-200 rounded-2xl p-6 shadow-2xl flex flex-col space-y-4">
            <h3 className="text-neutral-900 text-base font-semibold">Delete custom charm?</h3>
            <p className="text-neutral-600 text-xs sm:text-sm leading-relaxed">
              “{deleteConfirmCharm.name}” will be permanently removed from your library. This cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmCharm(null)}
                className="px-4 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-xs sm:text-sm text-neutral-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-xs sm:text-sm text-white font-medium transition-colors shadow-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= RIGHT-CLICK CONTEXT FLYOUT MENU (CharmTemplate ContextFlyout) ================= */}
      {contextMenu && (
        <div
          className="fixed z-50 bg-white border border-neutral-200 rounded-xl shadow-2xl py-1 w-44 text-xs select-none animate-fadeIn"
          style={{ left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => {
              toggleFavorite(contextMenu.charm.id);
              setContextMenu(null);
            }}
            className="w-full text-left px-3 py-2 text-neutral-800 hover:text-neutral-900 hover:bg-[#F4F6EE] flex items-center gap-2 transition-colors"
          >
            <Star
              size={13}
              className={favoriteIds.has(contextMenu.charm.id) ? 'fill-[#E1E100] text-[#90B800]' : ''}
            />
            <span>{favoriteIds.has(contextMenu.charm.id) ? 'Unfavourite' : 'Favourite'}</span>
          </button>
          {(contextMenu.charm.category === 'Custom' ||
            contextMenu.charm.category === 'Your Own Charms' ||
            contextMenu.charm.tags.includes('custom') ||
            contextMenu.charm.tags.includes('your own')) && (
            <button
              type="button"
              onClick={() => {
                const charmToDelete = contextMenu.charm;
                setContextMenu(null);
                handleConfirmDelete(charmToDelete);
              }}
              className="w-full text-left px-3 py-2 text-red-600 hover:text-red-700 hover:bg-red-50 flex items-center gap-2 transition-colors border-t border-neutral-100"
            >
              <Trash2 size={13} />
              <span>Delete</span>
            </button>
          )}
        </div>
      )}

      {/* ================= RESTORE DEFAULTS TOAST ================= */}
      {resetDefaultsToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-white border border-[#90B800] text-neutral-900 text-xs px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 animate-fadeIn select-none">
          <span className="text-[#90B800]">✓</span>
          <span>Defaults restored successfully</span>
        </div>
      )}

      {/* ================= CREATOR UPI SUPPORT SHEET (Hangly SupportSheet.cs) ================= */}
      <SupportSheet
        isOpen={isSupportSheetOpen}
        onClose={() => setIsSupportSheetOpen(false)}
      />

      {/* In-modal Android / iOS Install Guide (never blocked by alert popups) */}
      {mobileInstallGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setMobileInstallGuide(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border p-5 shadow-2xl space-y-4"
            style={{
              backgroundColor: '#141822',
              borderColor: 'rgba(144, 184, 0, 0.35)',
              color: '#EDEFF5',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {mobileInstallGuide === 'android' ? (
                  <Smartphone size={22} className="text-[#b7e21e] shrink-0" />
                ) : (
                  <Tablet size={22} className="text-[#b7e21e] shrink-0" />
                )}
                <div>
                  <h4 className="text-base font-extrabold text-white">
                    {mobileInstallGuide === 'android' ? 'Install Hangify on Android' : 'Install Hangify on iPad / iOS'}
                  </h4>
                  <p className="text-xs text-[#98a0b4]">
                    {mobileInstallGuide === 'android' ? 'Takes 5 seconds in Chrome' : 'Takes 5 seconds in Safari'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileInstallGuide(null)}
                className="p-1.5 rounded-full hover:bg-white/10 text-[#98a0b4]"
              >
                <X size={16} />
              </button>
            </div>
            <ol className="space-y-2.5 text-xs text-[#EDEFF5]">
              {mobileInstallGuide === 'android' ? (
                <>
                  <li className="rounded-2xl bg-white/5 border border-white/10 p-3">
                    1. Tap the <strong>⋮ Menu</strong> button at the top right of Google Chrome.
                  </li>
                  <li className="rounded-2xl bg-white/5 border border-white/10 p-3">
                    2. Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>) and confirm.
                  </li>
                </>
              ) : (
                <>
                  <li className="rounded-2xl bg-white/5 border border-white/10 p-3">
                    1. In <strong>Safari</strong>, tap <strong>Allow</strong> when asked to download the Hangify profile.
                  </li>
                  <li className="rounded-2xl bg-white/5 border border-white/10 p-3">
                    2. Open <strong>Settings → Profile Downloaded → Install</strong> (enter passcode once). Or use <strong>Share → Add to Home Screen</strong>.
                  </li>
                </>
              )}
            </ol>
            <button
              type="button"
              onClick={() => setMobileInstallGuide(null)}
              className="w-full py-2.5 rounded-full bg-[#90B800] hover:bg-[#7D9F00] font-bold text-xs text-[#0B0D12]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
