//
//  displayTiming.ts
//  OrbitKeeps (Transcription of Hangly's DisplayTiming.cs)
//
//  How much display time a frame stands for, from the compositor itself.
//  Counts in refreshes rather than stopwatch time to eliminate physics micro-judder.
//

/**
 * Standard hardware display refresh rates and their exact periods in seconds.
 */
export const KNOWN_REFRESH_PERIODS = [
  { hz: 240, period: 1 / 240 },
  { hz: 165, period: 1 / 165 },
  { hz: 144, period: 1 / 144 },
  { hz: 120, period: 1 / 120 },
  { hz: 90,  period: 1 / 90 },
  { hz: 75,  period: 1 / 75 },
  { hz: 60,  period: 1 / 60 },
] as const;

/**
 * DisplayTiming
 *
 * Transcribed from Hangly's DisplayTiming.cs:
 *
 * Why it matters:
 * The rope's physics advances in fixed steps, and each frame used to advance it by
 * however long the stopwatch said the last frame took. That wobbles around 16.7 ms, so the
 * step count per frame wobbled with it — measured on the VM, 3, 4 or 5 steps where a 60 Hz
 * display shows 4 — and the charm moved a quarter too little in one frame and a quarter too
 * much in the next: a fine, constant judder in every swing.
 *
 * The compositor counts its refreshes and knows its refresh period, so a frame that followed
 * one refresh after the last stands for exactly one period, and one that missed a refresh
 * for exactly two. The physics then moves by display time, not by when the thread happened to wake.
 */
export class DisplayTiming {
  private lastTimestamp = 0;
  private detectedPeriodSeconds = 1 / 60; // Default to 60Hz (16.6667ms)
  private detectedHz = 60;
  private sampleCount = 0;
  private sampleSum = 0;
  private isCalibrated = false;

  constructor() {
    this.detectInitialDisplayRate();
  }

  /**
   * Quick heuristic to inspect screen refresh rate or default to 60Hz.
   */
  private detectInitialDisplayRate(): void {
    if (typeof window === 'undefined') return;

    // Check high-refresh screens if reported by matchMedia
    if (window.matchMedia && window.matchMedia('(min-resolution: 2dppx)').matches) {
      // Common for ProMotion displays (e.g. MacBook Pro 120Hz)
      this.detectedPeriodSeconds = 1 / 120;
      this.detectedHz = 120;
    }
  }

  /**
   * Advances timing by one frame.
   * Returns the exact display time in seconds that this frame stands for (e.g. 1/60, 2/60, 1/120),
   * or null if the clock was reset, stalled (> 30 refreshes / 0.5s), or first frame.
   */
  public advance(currentTime?: number): number | null {
    const now = typeof currentTime === 'number' ? currentTime : performance.now();
    const previous = this.lastTimestamp;
    this.lastTimestamp = now;

    if (previous <= 0) {
      return null;
    }

    const elapsedSeconds = (now - previous) / 1000;
    if (elapsedSeconds <= 0) {
      return null;
    }

    // Half a second or more: a stall, background tab, or wake.
    // Matching Hangly: if (refreshes > 30) return null;
    if (elapsedSeconds > 0.5) {
      this.reset();
      return null;
    }

    // Calibrate display period over the first 30 frames
    if (!this.isCalibrated) {
      this.calibrate(elapsedSeconds);
    }

    // Count exact compositor refreshes elapsed
    const rawRefreshes = elapsedSeconds / this.detectedPeriodSeconds;
    const refreshes = Math.round(rawRefreshes);

    if (refreshes < 1 || refreshes > 30) {
      return null;
    }

    // If within 35% tolerance of an integer number of display refreshes, snap to display time!
    const tolerance = this.detectedPeriodSeconds * 0.35;
    const diff = Math.abs(elapsedSeconds - refreshes * this.detectedPeriodSeconds);
    if (diff <= tolerance) {
      return refreshes * this.detectedPeriodSeconds;
    }

    // Fallback if jitter was unusually large
    return elapsedSeconds;
  }

  /**
   * Rolling calibration to match monitor's native hardware VSync period.
   */
  private calibrate(deltaSeconds: number): void {
    if (deltaSeconds < 0.003 || deltaSeconds > 0.035) return;

    this.sampleSum += deltaSeconds;
    this.sampleCount++;

    if (this.sampleCount >= 24) {
      const avgPeriod = this.sampleSum / this.sampleCount;

      // Find closest standard refresh rate
      let closest = KNOWN_REFRESH_PERIODS[KNOWN_REFRESH_PERIODS.length - 1];
      let minDiff = Infinity;

      for (const item of KNOWN_REFRESH_PERIODS) {
        const diff = Math.abs(avgPeriod - item.period);
        if (diff < minDiff) {
          minDiff = diff;
          closest = item;
        }
      }

      this.detectedPeriodSeconds = closest.period;
      this.detectedHz = closest.hz;
      this.isCalibrated = true;
    }
  }

  /**
   * Resets the refresh counter.
   * After the rope has slept or the window was hidden, the refreshes it slept through are not a frame.
   */
  public reset(): void {
    this.lastTimestamp = 0;
  }

  /**
   * Current detected monitor refresh rate in Hz (e.g. 60, 120, 144).
   */
  public getHz(): number {
    return this.detectedHz;
  }

  /**
   * Current compositor frame period in milliseconds (e.g. 16.67ms for 60Hz, 8.33ms for 120Hz).
   */
  public getPeriodMs(): number {
    return this.detectedPeriodSeconds * 1000;
  }

  /**
   * Current compositor frame period in seconds.
   */
  public getPeriodSeconds(): number {
    return this.detectedPeriodSeconds;
  }
}

// Global Singleton Instance
export const globalDisplayTiming = new DisplayTiming();
