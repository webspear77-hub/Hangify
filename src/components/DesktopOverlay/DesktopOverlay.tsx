import React, { useEffect, useState, useRef } from 'react';
import { RealisticHangingCharm, RopeStyle, CharmRenderInfo, isPointInCharm, registerCustomCharmConfig } from '../Physics/RealisticHangingCharm';
import { registerCustomCharm } from '../../data/charmsCatalog';
import { sound } from '../../utils/sound';

export interface CustomCharmSyncInfo {
  id: string;
  name: string;
  icon: string;
  width?: number;
  height?: number;
  anchorXRatio?: number;
  anchorYRatio?: number;
}

export interface DesktopCharmConfig {
  charmIds: string[];
  customCharms?: CustomCharmSyncInfo[];
  ropeLength: number;
  ropeWidth: number;
  ropeStyle: RopeStyle;
  scale: number;
  anchorXRatio: number;
  visible: boolean;
  verticalOffset?: number;
  opacity?: number;
  glow?: 'off' | 'soft' | 'strong';
  isElastic?: boolean;
  mouseInteraction?: 'normal' | 'reactive';
  swingOnLaunch?: boolean;
  alwaysOnTop?: boolean;
  onTheDesktop?: boolean;
  autoHideFullscreen?: boolean;
}

const syncCustomCharms = (charms?: CustomCharmSyncInfo[]) => {
  if (charms && Array.isArray(charms)) {
    charms.forEach((c) => {
      if (!c || !c.id || !c.icon) return;
      const aspect = (c.width && c.height && c.height > 0) ? c.width / c.height : 0.8;
      const baseHeight = 118;
      const height = aspect >= 1.0 ? Math.round((baseHeight * Math.min(1.45, aspect)) / aspect) : baseHeight;
      const width = aspect >= 1.0 ? Math.round(baseHeight * Math.min(1.45, aspect)) : Math.round(baseHeight * aspect);
      registerCustomCharm({
        id: c.id,
        name: c.name || c.id,
        category: 'Your Own Charms',
        icon: c.icon,
        tags: ['custom', 'your own', c.name || c.id],
        width: c.width || width,
        height: c.height || height,
        anchorXRatio: c.anchorXRatio ?? 0.5,
        cordDrawn: false,
      });
      registerCustomCharmConfig(c.id, {
        src: c.icon,
        width: c.width || width,
        height: c.height || height,
        attachOffsetX: 0,
        attachOffsetY: 0,
        anchorXRatio: c.anchorXRatio ?? 0.5,
        anchorYRatio: c.anchorYRatio ?? 0.0,
        exitXRatio: 0.5,
        exitYRatio: 1.0,
        aspect,
        name: c.name || c.id,
        hasHook: false,
      });
    });
  }
};

const DEFAULT_CONFIG: DesktopCharmConfig = {
  charmIds: ['hulkFist'],
  ropeLength: 105,
  ropeWidth: 8.5,
  ropeStyle: 'thread',
  scale: 1.45,
  anchorXRatio: 0.88, // Near top-right corner of screen, like Hangly
  visible: true,
  verticalOffset: 0,
  opacity: 100,
  glow: 'off',
  isElastic: false,
  mouseInteraction: 'reactive',
  swingOnLaunch: true,
  alwaysOnTop: true,
  onTheDesktop: false,
  autoHideFullscreen: true,
};

export const DesktopOverlay: React.FC = () => {
  const [config, setConfig] = useState<DesktopCharmConfig>(() => {
    try {
      const storedCustom = localStorage.getItem('orbitkeeps_custom_charms');
      if (storedCustom) {
        syncCustomCharms(JSON.parse(storedCustom));
      }
      const saved = localStorage.getItem('orbitkeeps_desktop_config');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.customCharms) syncCustomCharms(parsed.customCharms);
        return { ...DEFAULT_CONFIG, ...parsed };
      }
    } catch {}
    return DEFAULT_CONFIG;
  });

  const effectiveAnchorXRatio = config.anchorXRatio ?? 0.88;

  const configRef = useRef(config);
  configRef.current = config;

  const isDraggingRef = useRef(false);
  const liveCharmsRef = useRef<CharmRenderInfo[]>([]);
  const [swingKey, setSwingKey] = useState(0);

  useEffect(() => {
    // Document styling for transparent overlay
    document.body.style.backgroundColor = 'transparent';
    document.documentElement.style.backgroundColor = 'transparent';
    document.body.style.overflow = 'hidden';

    let isCurrentlyCapturing = false;

    const setCapture = (capture: boolean) => {
      if (isCurrentlyCapturing === capture) return;
      isCurrentlyCapturing = capture;
      const native = (window as any).orbitkeepsNative;
      if (native && native.setIgnoreMouseEvents) {
        if (capture) {
          native.setIgnoreMouseEvents(false);
        } else {
          native.setIgnoreMouseEvents(true, { forward: true });
        }
      }
    };

    // Initial state: ignore mouse events everywhere so background apps/companion are fully clickable
    const native = (window as any).orbitkeepsNative;
    if (native && native.setIgnoreMouseEvents) {
      native.setIgnoreMouseEvents(true, { forward: true });
    }

    // Precise hit-testing: ONLY enable mouse capture when cursor is directly over the charm image/boundary
    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingRef.current) {
        // If mouse button was released while dragging, release drag
        if (e.buttons === 0) {
          isDraggingRef.current = false;
          setCapture(false);
          return;
        }
        setCapture(true);
        return;
      }

      // Check if cursor is directly over any charm image (till boundary + 18px padding)
      const liveCharms = liveCharmsRef.current;
      let isOver = false;

      // Caption buttons zone on Windows (top-right corner: x > screenW - 140, y < 40)
      const isCaptionZone = e.clientY < 40 && e.clientX > window.innerWidth - 140;

      if (!isCaptionZone) {
        if (liveCharms && liveCharms.length > 0) {
          for (const c of liveCharms) {
            if (isPointInCharm(e.clientX, e.clientY, c, 18)) {
              isOver = true;
              break;
            }
          }
        } else {
          const cfg = configRef.current;
          const anchorX = window.innerWidth * (cfg.anchorXRatio ?? 0.88);
          const scale = cfg.scale || 1.45;
          const ropeLen = (cfg.ropeLength || 105) * scale;
          const slotsCount = cfg.charmIds?.length || 1;
          for (let i = 0; i < slotsCount; i++) {
            const cy = ropeLen + (75 + i * 110) * scale;
            if (Math.hypot(e.clientX - anchorX, e.clientY - cy) <= 85 * scale) {
              isOver = true;
              break;
            }
          }
        }
      }

      setCapture(isOver);
    };

    const handlePointerDown = (e: MouseEvent) => {
      const liveCharms = liveCharmsRef.current;
      let hit = false;
      if (liveCharms && liveCharms.length > 0) {
        for (const c of liveCharms) {
          if (isPointInCharm(e.clientX, e.clientY, c, 18)) {
            hit = true;
            break;
          }
        }
      } else {
        hit = true;
      }
      if (hit) {
        isDraggingRef.current = true;
        setCapture(true);
      }
    };

    const handleRelease = () => {
      isDraggingRef.current = false;
      setCapture(false);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown as any, { passive: true });
    window.addEventListener('pointerup', handleRelease, { passive: true });
    window.addEventListener('mouseup', handleRelease, { passive: true });
    window.addEventListener('pointercancel', handleRelease, { passive: true });
    window.addEventListener('mouseleave', handleRelease);
    window.addEventListener('blur', handleRelease);

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'orbitkeeps_desktop_config' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed.customCharms) syncCustomCharms(parsed.customCharms);
          setConfig((prev) => ({ ...prev, ...parsed }));
          setSwingKey((k) => k + 1);
        } catch {}
      } else if (e.key === 'orbitkeeps_custom_charms' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          syncCustomCharms(parsed);
          setSwingKey((k) => k + 1);
        } catch {}
      }
    };

    window.addEventListener('storage', handleStorage);

    const handleCharmChanged = (e: any) => {
      if (e && e.detail) {
        if (e.detail.customCharms) syncCustomCharms(e.detail.customCharms);
        setConfig((prev) => ({ ...prev, ...e.detail }));
        setSwingKey((k) => k + 1);
      }
    };
    window.addEventListener('orbitkeeps:charm-changed', handleCharmChanged);

    // Immediately query persistent disk config from native app (across PC reboots/shutdowns)
    if (native && native.getInitialCharmConfig) {
      native.getInitialCharmConfig().then((diskConfig: any) => {
        if (diskConfig) {
          if (diskConfig.customCharms) syncCustomCharms(diskConfig.customCharms);
          if (diskConfig.charmIds && diskConfig.charmIds.length > 0) {
            setConfig((prev) => ({ ...prev, ...diskConfig }));
            try {
              localStorage.setItem('orbitkeeps_desktop_config', JSON.stringify(diskConfig));
            } catch {}
            setSwingKey((k) => k + 1);
          }
        }
      }).catch(() => {});
    }

    // Listen to native IPC messages if available
    if (native && native.onDesktopCharmUpdated) {
      native.onDesktopCharmUpdated((newConfig: Partial<DesktopCharmConfig>) => {
        if (newConfig && newConfig.customCharms) {
          syncCustomCharms(newConfig.customCharms);
        }
        setConfig((prev) => ({ ...prev, ...newConfig }));
        setSwingKey((k) => k + 1);
      });
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('pointerdown', handlePointerDown as any);
      window.removeEventListener('pointerup', handleRelease);
      window.removeEventListener('mouseup', handleRelease);
      window.removeEventListener('pointercancel', handleRelease);
      window.removeEventListener('mouseleave', handleRelease);
      window.removeEventListener('blur', handleRelease);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('orbitkeeps:charm-changed', handleCharmChanged);
    };
  }, []);

  // Video / Fullscreen Detection for Auto-Hide
  const [isFullscreenActive, setIsFullscreenActive] = useState(false);
  useEffect(() => {
    const checkFullscreen = () => {
      const isFs = Boolean(
        document.fullscreenElement ||
        (window as any).fullScreen ||
        (window.innerWidth >= screen.width && window.innerHeight >= screen.height && window.screenTop === 0)
      );
      setIsFullscreenActive(isFs);
    };

    document.addEventListener('fullscreenchange', checkFullscreen);
    window.addEventListener('resize', checkFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', checkFullscreen);
      window.removeEventListener('resize', checkFullscreen);
    };
  }, []);

  if (!config.visible || (config.autoHideFullscreen && isFullscreenActive)) return null;

  return (
    <div
      className="fixed inset-0 w-full h-full overflow-hidden pointer-events-none select-none bg-transparent"
      style={{ zIndex: 999999 }}
    >
      <div
        className="w-full h-full relative pointer-events-auto cursor-default transition-[opacity,filter] duration-150"
        style={{
          opacity: typeof config.opacity === 'number' ? config.opacity / 100 : 1.0,
          filter: config.glow === 'strong'
            ? 'drop-shadow(0 0 24px rgba(225,225,0,0.85)) drop-shadow(0 0 8px rgba(144,184,0,0.7))'
            : config.glow === 'soft'
            ? 'drop-shadow(0 0 14px rgba(225,225,0,0.6))'
            : 'none',
        }}
      >
        <RealisticHangingCharm
          key={`${config.charmIds.join('-')}-${swingKey}`}
          charmIds={config.charmIds}
          ropeLength={config.ropeLength}
          ropeWidth={config.ropeWidth}
          ropeStyle={config.ropeStyle}
          initialSwing={config.swingOnLaunch !== false ? 15 : 0}
          scale={config.scale}
          isElastic={config.isElastic}
          mouseInteraction={config.mouseInteraction || 'reactive'}
          anchorXRatio={effectiveAnchorXRatio}
          anchorYOffset={config.verticalOffset || 0}
          className="w-full h-full"
          onCharmsRendered={(charms) => {
            liveCharmsRef.current = charms;
          }}
        />
      </div>
    </div>
  );
};
