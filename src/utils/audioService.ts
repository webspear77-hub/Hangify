//
//  audioService.ts
//  OrbitKeeps (Transcription of Hangly's AudioService.cs, SoundSynthesizer.cs, SoundPolicy.cs & CharmSound.cs)
//
//  Playing a material's sound, and holding nothing open when there is none.
//

/**
 * A charm's material, which decides the sound it makes.
 * Directly corresponds to Hangly's CharmSound enum.
 */
export type CharmSound = 'bell' | 'wood' | 'glass' | 'metal' | 'soft';

/**
 * Rank order for sound carrying: Bell > Glass > Metal > Wood > Soft
 */
const SOUND_RANK: Record<CharmSound, number> = {
  bell: 4,
  glass: 3,
  metal: 2,
  wood: 1,
  soft: 0,
};

/**
 * Identifies the authentic material sound of any charm by ID, name, or tags.
 */
export function getCharmSound(charmIdOrName: string): CharmSound {
  const clean = (charmIdOrName || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  // Exact known catalogue matches from Hangly CharmCatalog.Generated.cs
  if (clean.includes('ghanta') || clean.includes('templebell') || clean.includes('bell') || clean.includes('mani')) {
    return 'bell';
  }
  if (clean.includes('evileye') || clean.includes('glass') || clean.includes('crystal') || clean.includes('nazar')) {
    return 'glass';
  }
  if (
    clean.includes('hulk') ||
    clean.includes('ironman') ||
    clean.includes('captain') ||
    clean.includes('shield') ||
    clean.includes('batman') ||
    clean.includes('metal') ||
    clean.includes('brass') ||
    clean.includes('copper') ||
    clean.includes('gold') ||
    clean.includes('silver') ||
    clean.includes('coin') ||
    clean.includes('om') ||
    clean.includes('vel') ||
    clean.includes('shazam') ||
    clean.includes('levi')
  ) {
    return 'metal';
  }
  if (
    clean.includes('drishti') ||
    clean.includes('wood') ||
    clean.includes('daruma') ||
    clean.includes('karuppu') ||
    clean.includes('mask') ||
    clean.includes('dreamcatcher') ||
    clean.includes('himmeli')
  ) {
    return 'wood';
  }

  // Soft by default: fabrics, soft plastics, Spider-Man, custom user charms
  return 'soft';
}

/**
 * Every decision about sound that is not the speaker's.
 * Directly corresponds to Hangly's SoundPolicy.cs.
 */
export const SoundPolicy = {
  /** Two sounds inside this window collapse into one (seconds). */
  Cooldown: 0.12,

  /** Silence for this long unloads/suspends the audio engine. */
  IdleTimeout: 3.0,

  ThrowThreshold: 500,
  ThrowFullSpeed: 2600,
  AttachIntensity: 0.6,
  CollisionThreshold: 300,
  CollisionFullSpeed: 2600,
  CollisionGain: 0.7,

  /** Below this, a sound is not worth waking the engine for. */
  AudibleVolume: 0.005,

  /** How loud a throw is, or null for no sound. */
  throwIntensity(speed: number): number | null {
    if (speed <= this.ThrowThreshold) return null;
    return Math.min(1, Math.max(0.25, (speed - this.ThrowThreshold) / this.ThrowFullSpeed));
  },

  /** How loud a collision is, or null for no sound. */
  collisionIntensity(speed: number, reducedMotion = false): number | null {
    if (reducedMotion || speed <= this.CollisionThreshold) return null;
    return Math.min(1, Math.max(0.2, (speed - this.CollisionThreshold) / this.CollisionFullSpeed)) * this.CollisionGain;
  },

  /** When two charms meet, the one whose material carries: bell > glass > metal > wood > soft. */
  carrier(first: CharmSound, second: CharmSound): CharmSound {
    return SOUND_RANK[first] >= SOUND_RANK[second] ? first : second;
  },

  /** The volume to play at, or null when it should not play. */
  volume(
    enabled: boolean,
    userVolume: number,
    intensity: number,
    sinceLast: number,
    systemQuiet = false
  ): number | null {
    if (!enabled || systemQuiet || sinceLast < this.Cooldown) {
      return null;
    }
    const vol = Math.min(1, Math.max(0, userVolume)) * Math.min(1, Math.max(0, intensity));
    return vol > this.AudibleVolume ? vol : null;
  },
};

/**
 * Voice definition for SoundSynthesizer: a fundamental, partials, duration, and attack.
 */
interface Partial {
  ratio: number;
  amplitude: number;
  decay: number;
}

interface Voice {
  fundamental: number;
  partials: Partial[];
  duration: number;
  attack: number;
}

/**
 * Produces mono PCM samples for each CharmSound.
 * Line-for-line mathematical port of Hangly's SoundSynthesizer.cs.
 * Pinned to identical test fingerprints as macOS and Windows native audio engines.
 */
export const SoundSynthesizer = {
  SampleRate: 44100,
  Release: 0.12,

  Bell: {
    fundamental: 1046,
    partials: [
      { ratio: 1.00, amplitude: 1.00, decay: 1.30 },
      { ratio: 2.00, amplitude: 0.55, decay: 0.90 },
      { ratio: 2.41, amplitude: 0.40, decay: 0.70 },
      { ratio: 3.00, amplitude: 0.30, decay: 0.50 },
      { ratio: 4.52, amplitude: 0.18, decay: 0.35 },
      { ratio: 5.19, amplitude: 0.10, decay: 0.25 },
    ],
    duration: 1.5,
    attack: 0.003,
  } as Voice,

  Glass: {
    fundamental: 2600,
    partials: [
      { ratio: 1.00, amplitude: 1.0, decay: 0.28 },
      { ratio: 1.90, amplitude: 0.5, decay: 0.20 },
      { ratio: 2.75, amplitude: 0.3, decay: 0.14 },
    ],
    duration: 0.35,
    attack: 0.001,
  } as Voice,

  Metal: {
    fundamental: 1800,
    partials: [
      { ratio: 1.00, amplitude: 1.00, decay: 0.45 },
      { ratio: 1.56, amplitude: 0.60, decay: 0.32 },
      { ratio: 2.31, amplitude: 0.35, decay: 0.22 },
      { ratio: 3.10, amplitude: 0.20, decay: 0.15 },
    ],
    duration: 0.55,
    attack: 0.001,
  } as Voice,

  Wood: {
    fundamental: 190,
    partials: [
      { ratio: 1.0, amplitude: 1.0, decay: 0.03 },
      { ratio: 1.7, amplitude: 0.4, decay: 0.02 },
    ],
    duration: 0.07,
    attack: 0.0005,
  } as Voice,

  Soft: {
    fundamental: 160,
    partials: [{ ratio: 1, amplitude: 1, decay: 0.045 }],
    duration: 0.09,
    attack: 0.002,
  } as Voice,

  render(voice: Voice): Float32Array {
    const count = Math.floor(voice.duration * this.SampleRate);
    const release = Math.min(this.Release, voice.duration * 0.3);
    const output = new Float32Array(count);

    for (let index = 0; index < count; index++) {
      const time = index / this.SampleRate;
      const attack = voice.attack > 0 ? Math.min(1, time / voice.attack) : 1;
      const fade = Math.min(1, (voice.duration - time) / release);
      const envelope = attack * Math.max(0, fade);
      let value = 0;

      for (let pIdx = 0; pIdx < voice.partials.length; pIdx++) {
        const partial = voice.partials[pIdx];
        const amplitude = partial.amplitude * Math.exp(-time / partial.decay);
        value += amplitude * Math.sin(2 * Math.PI * voice.fundamental * partial.ratio * time);
      }

      output[index] = value * envelope;
    }

    return output;
  },

  noiseBurst(duration: number, decay: number, smoothing: number, gain: number): Float32Array {
    const count = Math.floor(duration * this.SampleRate);
    const output = new Float32Array(count);
    let state = 0x9e3779b9 >>> 0;
    let filtered = 0.0;

    for (let index = 0; index < count; index++) {
      // 32-bit linear congruential generator matching Hangly / Swift
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const white = (state / 4294967295) * 2 - 1;
      filtered += smoothing * (white - filtered);
      const time = index / this.SampleRate;
      output[index] = filtered * Math.exp(-time / decay) * gain;
    }

    return output;
  },

  mix(first: Float32Array, second: Float32Array): Float32Array {
    const len = Math.max(first.length, second.length);
    const output = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const a = i < first.length ? first[i] : 0;
      const b = i < second.length ? second[i] : 0;
      output[i] = a + b;
    }
    return output;
  },

  normalized(samples: Float32Array, peak: number): Float32Array {
    let loudest = 0;
    for (let i = 0; i < samples.length; i++) {
      const a = Math.abs(samples[i]);
      if (a > loudest) loudest = a;
    }
    if (loudest <= 0) return samples;
    const scale = peak / loudest;
    const res = new Float32Array(samples.length);
    for (let i = 0; i < samples.length; i++) {
      res[i] = samples[i] * scale;
    }
    return res;
  },

  samples(sound: CharmSound): Float32Array {
    switch (sound) {
      case 'bell':
        return this.normalized(this.render(this.Bell), 0.85);
      case 'glass':
        return this.normalized(this.render(this.Glass), 0.7);
      case 'metal':
        return this.normalized(this.render(this.Metal), 0.75);
      case 'wood':
        return this.normalized(
          this.mix(this.noiseBurst(0.07, 0.012, 0.25, 0.7), this.render(this.Wood)),
          0.8
        );
      case 'soft':
      default:
        return this.normalized(
          this.mix(this.render(this.Soft), this.noiseBurst(0.09, 0.006, 0.08, 0.15)),
          0.5
        );
    }
  },
};

/**
 * AudioService: Plays a material's sound, and holds nothing open when there is none.
 * Direct transcription of Hangly's AudioService.cs.
 */
export class AudioService {
  private ctx: AudioContext | null = null;
  private buffers = new Map<CharmSound, AudioBuffer>();
  private activeSources: Set<AudioBufferSourceNode> = new Set();
  private lastPlayTime = -Infinity;
  private idleTimer: number | null = null;

  public enabled = true;
  public userVolume = 0.85; // 0.0 to 1.0

  constructor(enabled = true, userVolume = 0.85) {
    this.enabled = enabled;
    this.userVolume = userVolume;
  }

  /**
   * How many sounds are currently active, for diagnostics / audits: zero means nothing is open.
   */
  public get openHandles(): number {
    return this.activeSources.size;
  }

  /**
   * Initializes or resumes the Web Audio context on user gesture.
   */
  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx({ sampleRate: SoundSynthesizer.SampleRate });
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    // Clear any idle timer that was about to suspend/close
    if (this.idleTimer !== null) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }

    return this.ctx;
  }

  /**
   * Lazily loads or creates the AudioBuffer for a specific material sound.
   */
  private getBuffer(ctx: AudioContext, sound: CharmSound): AudioBuffer {
    let buf = this.buffers.get(sound);
    if (!buf) {
      const pcm = SoundSynthesizer.samples(sound);
      buf = ctx.createBuffer(1, pcm.length, SoundSynthesizer.SampleRate);
      buf.getChannelData(0).set(pcm);
      this.buffers.set(sound, buf);
    }
    return buf;
  }

  /**
   * Schedules the idle cleanup after 3 seconds of silence.
   * Matches Hangly: "idle-CPU budget met by construction rather than keeping audio threads hot."
   */
  private scheduleIdle() {
    if (this.idleTimer !== null) {
      clearTimeout(this.idleTimer);
    }
    this.idleTimer = window.setTimeout(() => {
      this.idleTimer = null;
      if (this.activeSources.size === 0 && this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    }, SoundPolicy.IdleTimeout * 1000);
  }

  /**
   * Plays a material sound at a given intensity (0.0 to 1.0).
   * Safe from any event, non-blocking, respect SoundPolicy cooldown and volume gating.
   */
  public play(sound: CharmSound, intensity: number): void {
    const now = performance.now() / 1000;
    const sinceLast = now - this.lastPlayTime;

    const isSystemQuiet = typeof document !== 'undefined' && document.hidden;
    const vol = SoundPolicy.volume(this.enabled, this.userVolume, intensity, sinceLast, isSystemQuiet);
    if (vol === null) return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    this.lastPlayTime = now;

    try {
      const buffer = this.getBuffer(ctx, sound);
      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, ctx.currentTime);

      source.connect(gain);
      gain.connect(ctx.destination);

      this.activeSources.add(source);
      source.onended = () => {
        this.activeSources.delete(source);
        if (this.activeSources.size === 0) {
          this.scheduleIdle();
        }
      };

      source.start();
    } catch {
      // Audio play blocked or device unavailable
    }
  }

  /**
   * Plays sound on throw (letting go of a charm fast).
   */
  public playThrow(speed: number, sound: CharmSound): void {
    const intensity = SoundPolicy.throwIntensity(speed);
    if (intensity !== null) {
      this.play(sound, intensity);
    }
  }

  /**
   * Plays sound on charm arrival / attachment to cord.
   */
  public playAttach(sound: CharmSound): void {
    this.play(sound, SoundPolicy.AttachIntensity);
  }

  /**
   * Plays sound on collision between two charms in multi-charm mode.
   */
  public playCollision(first: CharmSound, second: CharmSound, speed: number, reducedMotion = false): void {
    const intensity = SoundPolicy.collisionIntensity(speed, reducedMotion);
    if (intensity !== null) {
      const carrierSound = SoundPolicy.carrier(first, second);
      this.play(carrierSound, intensity);
    }
  }

  /**
   * Plays Spider-Man entrance web sling sound.
   */
  public playEntrance(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      // Synthetic authentic Spider-Man web whoosh & snap
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(350, now + 0.38);

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.35);

      gain.gain.setValueAtTime(0.09 * this.userVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.45);

      // Web arrival click/tink
      setTimeout(() => {
        this.play('soft', 0.85);
      }, 160);
    } catch {
      // ignore
    }
  }

  /**
   * Micro-interactions: UI Click
   */
  public playClick(): void {
    if (!this.enabled) return;
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(400, now + 0.03);

      gain.gain.setValueAtTime(0.06 * this.userVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.04);
    } catch {}
  }

  /**
   * Micro-interactions: UI Nudge
   */
  public playNudge(): void {
    if (!this.enabled) return;
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.12);

      gain.gain.setValueAtTime(0.08 * this.userVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.13);
    } catch {}
  }

  /**
   * Micro-interactions: Chime
   */
  public playChime(): void {
    if (!this.enabled) return;
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [587.33, 880, 1174.66].forEach((freq, idx) => {
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);

        gain.gain.setValueAtTime(0.04 * this.userVolume, now + idx * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.04 + 0.4);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.04);
        osc.stop(now + idx * 0.04 + 0.42);
      });
    } catch {}
  }

  /**
   * Micro-interactions: Swoosh
   */
  public playSwoosh(): void {
    if (!this.enabled) return;
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.2);

      gain.gain.setValueAtTime(0.03 * this.userVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.23);
    } catch {}
  }

  /**
   * Disposes the audio engine and releases any active AudioContext and nodes.
   */
  public dispose(): void {
    if (this.idleTimer !== null) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
    this.activeSources.forEach((src) => {
      try {
        src.stop();
        src.disconnect();
      } catch {}
    });
    this.activeSources.clear();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.buffers.clear();
  }
}

/**
 * Singleton instance of AudioService matching Hangly's architecture.
 */
export const audioService = new AudioService();
