//
//  frameAudit.ts
//  OrbitKeeps (Transcription of Hangly's FrameAudit.cs & LiveObjects)
//
//  Smoothness, frame latency, spike detection, and memory leak auditing.
//  Inert and zero-allocation when auditing is not enabled.
//  Activate via ?audit=true, localStorage.setItem('ORBITKEEPS_AUDIT_FRAMES', '1'),
//  or in devtools with window.OrbitKeepsAudit.enable().
//

import { globalDisplayTiming } from './displayTiming';

export interface FrameMetricsSnapshot {
  fps: number;
  workMeanMs: number;
  workWorstMs: number;
  movingFrames: number;
  lastFrameWorkMs: number;
  spikesCount: number;
  startupWorstMs: number;
  firstFrameMs: number;
  isAuditing: boolean;
}

interface WeakRefLike<T extends object = object> {
  deref(): T | undefined;
}

type WeakRefCtor = new <T extends object>(target: T) => WeakRefLike<T>;

/**
 * Live tracking of created objects via WeakRef.
 * Used to verify memory hygiene and detect retention leaks without holding strong references.
 */
export class LiveObjects {
  private static tracked: Array<{ kind: string; ref: WeakRefLike<object> }> = [];

  public static track(kind: string, instance: object): void {
    if (!FrameAudit.isEnabled()) return;
    const Ctor = (globalThis as unknown as { WeakRef?: WeakRefCtor }).WeakRef;
    if (!Ctor) return;

    try {
      this.tracked.push({ kind, ref: new Ctor(instance) });
    } catch {
      // Primitive types or unsupported objects safely ignored
    }
  }

  /**
   * Generates a report of objects created vs currently alive in memory.
   */
  public static report(): string {
    const counts: Record<string, { alive: number; total: number }> = {};

    this.tracked = this.tracked.filter((entry) => {
      const isAlive = entry.ref.deref() !== undefined;
      if (!counts[entry.kind]) {
        counts[entry.kind] = { alive: 0, total: 0 };
      }
      counts[entry.kind].total++;
      if (isAlive) {
        counts[entry.kind].alive++;
      }
      return isAlive;
    });

    const entries = Object.entries(counts).sort(([a], [b]) => a.localeCompare(b));
    if (entries.length === 0) return 'No live objects tracked';

    return entries
      .map(([kind, data]) => `${kind}: ${data.alive} alive of ${data.total} made`)
      .join(', ');
  }

  public static getCounts(): Record<string, { alive: number; total: number }> {
    const counts: Record<string, { alive: number; total: number }> = {};
    for (const entry of this.tracked) {
      if (!counts[entry.kind]) counts[entry.kind] = { alive: 0, total: 0 };
      counts[entry.kind].total++;
      if (entry.ref.deref() !== undefined) {
        counts[entry.kind].alive++;
      }
    }
    return counts;
  }
}

/**
 * Per-frame accounting for the overlay's frame loop.
 * Transcribed from Hangly's FrameAudit.cs.
 */
export class FrameAudit {
  public static readonly SpikeMs = 16.7; // 60 Hz budget threshold
  public static readonly StartupSeconds = 8.0;

  private static auditOverride: boolean | null = null;

  public static isEnabled(): boolean {
    if (FrameAudit.auditOverride !== null) return FrameAudit.auditOverride;
    if (typeof window === 'undefined') return false;

    try {
      if (new URLSearchParams(window.location.search).has('audit')) return true;
      if (localStorage.getItem('ORBITKEEPS_AUDIT_FRAMES') === '1') return true;
      if ((window as unknown as { __ORBITKEEPS_AUDIT_FRAMES?: boolean }).__ORBITKEEPS_AUDIT_FRAMES) return true;
    } catch {
      // In restricted iframe or storage
    }
    return false;
  }

  public static setEnabled(enabled: boolean): void {
    FrameAudit.auditOverride = enabled;
    try {
      if (typeof window !== 'undefined') {
        if (enabled) {
          localStorage.setItem('ORBITKEEPS_AUDIT_FRAMES', '1');
        } else {
          localStorage.removeItem('ORBITKEEPS_AUDIT_FRAMES');
        }
      }
    } catch {}
  }

  private started = performance.now();
  private frameStarted = 0;
  private subStepStart = 0;

  // Window metrics (rolling 3 seconds)
  private frames = 0;
  private workTotal = 0;
  private workWorst = 0;
  private spikesCount = 0;
  private lastFrameWorkMs = 0;

  // Startup tracking
  private startupFrames = 0;
  private startupWorst = 0;
  private startupWorstAt = 0;
  private firstFrameAt = -1;
  private startupReported = false;

  // Sub-step breakdown
  public readonly sub: Record<string, number> = {
    step: 0,
    sounds: 0,
    swings: 0,
    rope: 0,
    connectors: 0,
    draw: 0,
  };

  public beginFrame(): void {
    if (!FrameAudit.isEnabled()) return;
    this.frameStarted = performance.now();
    this.subStepStart = this.frameStarted;
    for (const key of Object.keys(this.sub)) {
      this.sub[key] = 0;
    }
  }

  public noteSub(step: 'step' | 'sounds' | 'swings' | 'rope' | 'connectors' | 'draw'): void {
    if (!FrameAudit.isEnabled()) return;
    const now = performance.now();
    this.sub[step] = now - this.subStepStart;
    this.subStepStart = now;
  }

  public endFrame(drew: boolean, moving: boolean, interval: number): void {
    if (!FrameAudit.isEnabled()) return;

    const now = performance.now();
    const work = now - this.frameStarted;
    this.lastFrameWorkMs = work;
    const sinceStart = (now - this.started) / 1000.0;

    // Startup evaluation (first 8 seconds)
    if (drew && sinceStart <= FrameAudit.StartupSeconds) {
      if (this.firstFrameAt < 0) {
        this.firstFrameAt = sinceStart;
      }
      this.startupFrames++;
      if (work > this.startupWorst) {
        this.startupWorst = work;
        this.startupWorstAt = sinceStart;
      }
    } else if (!this.startupReported && sinceStart > FrameAudit.StartupSeconds) {
      this.startupReported = true;
      console.log(
        `%c[Hangify Startup Audit]%c First frame at ${(this.firstFrameAt * 1000).toFixed(0)} ms, ` +
          `${this.startupFrames} frames drawn in ${FrameAudit.StartupSeconds} s, ` +
          `worst frame ${this.startupWorst.toFixed(1)} ms at ${this.startupWorstAt.toFixed(2)} s`,
        'color: #90B800; font-weight: bold;',
        'color: inherit;'
      );
    }

    if (drew && moving) {
      this.frames++;
      this.workTotal += work;
      this.workWorst = Math.max(this.workWorst, work);
    }

    // Frame over-budget spike report (> 16.7ms for 60Hz budget)
    if (drew && work > FrameAudit.SpikeMs) {
      this.spikesCount++;
      const subBreakdown = Object.entries(this.sub)
        .map(([k, v]) => `${k} ${v.toFixed(1)}ms`)
        .join(', ');

      console.warn(
        `[Hangify Frame SPIKE] at ${sinceStart.toFixed(2)}s: work ${work.toFixed(1)}ms (budget ${FrameAudit.SpikeMs}ms, dt ${(interval * 1000).toFixed(1)}ms); ` +
          `breakdown: ${subBreakdown}; ${LiveObjects.report()}`
      );
    }
  }

  /**
   * Moving 3-second window stats, then reset.
   */
  public take(): string {
    const text =
      this.frames === 0
        ? 'no moving frames'
        : `${this.frames} moving frames, work mean ${(this.workTotal / this.frames).toFixed(2)} ms, worst ${this.workWorst.toFixed(1)} ms, spikes: ${this.spikesCount}`;
    this.frames = 0;
    this.workTotal = 0;
    this.workWorst = 0;
    return `${text}; compositor: ${globalDisplayTiming.getHz()} Hz (${globalDisplayTiming.getPeriodMs().toFixed(2)} ms VSync)`;
  }

  public getSnapshot(): FrameMetricsSnapshot {
    const isAuditing = FrameAudit.isEnabled();
    const fps = this.lastFrameWorkMs > 0 ? Math.min(60, Math.round(1000 / Math.max(16.6, this.lastFrameWorkMs))) : 60;
    return {
      fps,
      workMeanMs: this.frames > 0 ? this.workTotal / this.frames : this.lastFrameWorkMs,
      workWorstMs: this.workWorst,
      movingFrames: this.frames,
      lastFrameWorkMs: this.lastFrameWorkMs,
      spikesCount: this.spikesCount,
      startupWorstMs: this.startupWorst,
      firstFrameMs: this.firstFrameAt > 0 ? this.firstFrameAt * 1000 : 0,
      isAuditing,
    };
  }
}

// Global Singleton Instance
export const globalFrameAudit = new FrameAudit();

// Global DevTools Interface for browser console testing
if (typeof window !== 'undefined') {
  (window as unknown as { HangifyAudit: object; OrbitKeepsAudit: object }).HangifyAudit = {
    enable: () => {
      FrameAudit.setEnabled(true);
      console.log('[Hangify Audit] Enabled. Spike detection & WeakRef leak tracking active.');
    },
    disable: () => {
      FrameAudit.setEnabled(false);
      console.log('[Hangify Audit] Disabled.');
    },
    status: () => FrameAudit.isEnabled(),
    report: () => console.log(`[Hangify Live Objects] ${LiveObjects.report()}`),
    stats: () => console.log(`[Hangify Frame Stats] ${globalFrameAudit.take()}`),
    display: () => ({ hz: globalDisplayTiming.getHz(), periodMs: globalDisplayTiming.getPeriodMs() }),
    snapshot: () => globalFrameAudit.getSnapshot(),
  };
  (window as unknown as { OrbitKeepsAudit: object }).OrbitKeepsAudit = (window as unknown as { HangifyAudit: object }).HangifyAudit;
}
