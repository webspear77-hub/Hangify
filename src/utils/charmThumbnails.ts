//
//  charmThumbnails.ts
//  OrbitKeeps (Transcription of Hangly's CharmThumbnails.cs)
//
//  Charm artwork, small, for choosing by.
//

import { LibraryCharmItem } from '../data/charmsCatalog';
import { ImageSvgPicture } from './imageSvgPicture';
import { getAssetUrl } from './assetUrl';
import { clockFaceFor, type ClockFace, type ClockHand } from '../data/clockCharms';

/**
 * Rasterises each charm once, to a high-DPI thumbnail (256x256), for the picker to show.
 *
 * Transcribed from Hangly's CharmThumbnails.cs:
 * "Deliberately not the overlay's CharmArtworkCache. That one produces bitmaps at whatever
 * size the current frame needs and throws them away when the charm resizes; this one wants
 * images at one fixed size, held for as long as the window is open, and handed to the UI
 * rather than to a drawing session.
 *
 * Rendered at twice the display size (256px) so the grid stays sharp at 200%.
 *
 * The whole artwork is drawn, cord and beads included, which is right here: the picker is
 * showing what the charm IS, not how it will hang."
 */
export class CharmThumbnails {
  /** Rendered at twice the display size so the grid stays sharp at 200%. */
  public static readonly Pixels = 256;

  private static readonly memoryCache = new Map<string, string>();
  private static readonly pendingPromises = new Map<string, Promise<string>>();
  private static isWarming = false;

  /** Charm ids are camelCase words, but a key should not have to trust that. */
  public static safeName(id: string): string {
    return id.replace(/[^a-zA-Z0-9]/g, '_');
  }

  /**
   * The cached PNG for this charm, or null when it has not been rendered yet.
   */
  public static cachedPathFor(entry: LibraryCharmItem | { id: string; icon: string }): string | null {
    const key = this.cacheKey(entry);
    return this.memoryCache.get(key) || null;
  }

  /**
   * Generates a stable cache key combining sanitized id and source icon URI.
   */
  private static cacheKey(entry: { id: string; icon: string }): string {
    return `${this.safeName(entry.id)}-${entry.icon}`;
  }

  /**
   * Returns a promise resolving to the 256x256 rasterised PNG thumbnail.
   * If already cached, resolves immediately.
   */
  public static async pathFor(entry: LibraryCharmItem | { id: string; icon: string; name?: string }): Promise<string> {
    const key = this.cacheKey(entry);
    const cached = this.memoryCache.get(key);
    if (cached) {
      return cached;
    }

    const pending = this.pendingPromises.get(key);
    if (pending) {
      return pending;
    }

    const renderPromise = this.render(entry).then((dataUrl) => {
      this.memoryCache.set(key, dataUrl);
      this.pendingPromises.delete(key);
      return dataUrl;
    }).catch((err) => {
      this.pendingPromises.delete(key);
      console.warn(`[CharmThumbnails] Failed to render thumbnail for ${entry.id}:`, err);
      // Fallback to original icon source on error
      return entry.icon;
    });

    this.pendingPromises.set(key, renderPromise);
    return renderPromise;
  }

  /**
   * Renders the charm artwork into a 256x256 PNG canvas.
   * Center-fitted, transparent background, aspect ratio preserved.
   */
  private static async render(entry: { id: string; icon: string; name?: string }): Promise<string> {
    if (typeof window === 'undefined') {
      return entry.icon;
    }

    // Always create a dedicated canvas per render to avoid concurrent race conditions
    const canvas = document.createElement('canvas');
    canvas.width = this.Pixels;
    canvas.height = this.Pixels;

    const ctx = canvas.getContext('2d', { willReadFrequently: false });
    if (!ctx) {
      return entry.icon;
    }

    ctx.clearRect(0, 0, this.Pixels, this.Pixels);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const safeIconUrl = getAssetUrl(entry.icon);

    // 1. Try loading artwork via ImageSvgPicture if it's an SVG file
    if (entry.icon.endsWith('.svg')) {
      try {
        const doc = await ImageSvgPicture.load(safeIconUrl);
        if (doc && doc.viewBox && doc.viewBox.width > 0 && doc.viewBox.height > 0) {
          const bounds = doc.viewBox;
          const scale = Math.min(this.Pixels / bounds.width, this.Pixels / bounds.height);
          const drawW = bounds.width * scale;
          const drawH = bounds.height * scale;
          const offsetX = (this.Pixels - drawW) / 2;
          const offsetY = (this.Pixels - drawH) / 2;

          ctx.save();
          ctx.translate(offsetX, offsetY);
          ctx.scale(scale, scale);
          const drawn = await ImageSvgPicture.drawToCanvas(ctx, doc);
          // Still inside the artwork's own coordinates, so the dial can be drawn in its own pixels.
          if (drawn) {
            this.drawHands(ctx, clockFaceFor(entry.id) || clockFaceFor(entry.icon));
          }
          ctx.restore();

          if (drawn) {
            return canvas.toDataURL('image/png', 1.0);
          }
        }
      } catch {
        // Fall back to standard HTML Image loading below
      }
    }

    // 2. Standard HTML Image element loading (for PNGs, WebPs, or standard SVGs)
    const img = await new Promise<HTMLImageElement | null>((resolve) => {
      const el = new Image();
      if (!entry.icon.startsWith('data:')) {
        el.crossOrigin = 'anonymous';
      }
      el.onload = () => resolve(el);
      el.onerror = () => resolve(null);
      el.src = safeIconUrl;
    });

    if (!img || img.naturalWidth <= 0 || img.naturalHeight <= 0) {
      return entry.icon;
    }

    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const scale = Math.min(this.Pixels / w, this.Pixels / h);
    const drawW = w * scale;
    const drawH = h * scale;
    const offsetX = (this.Pixels - drawW) / 2;
    const offsetY = (this.Pixels - drawH) / 2;

    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);
    this.drawHands(ctx, clockFaceFor(entry.id) || clockFaceFor(entry.icon));
    ctx.restore();
    return canvas.toDataURL('image/png', 1.0);
  }

  /**
   * The dial hands of a clock charm, on top of its artwork.
   *
   * A clock pendant ships with its printed hands removed, so a thumbnail of the bare dial would read
   * as a blank face. Called while the canvas is still scaled to the artwork's own pixel box, which is
   * the box the dial was measured in. The set is the current wall-clock time: a thumbnail is a still,
   * and the charm itself is where the hands actually move.
   */
  private static drawHands(ctx: CanvasRenderingContext2D, face: ClockFace | null): void {
    if (!face) {
      return;
    }
    const now = new Date();
    const minutes = now.getMinutes() + now.getSeconds() / 60;
    const hours = (now.getHours() % 12) + minutes / 60;
    const hands: [ClockHand, number][] = [[face.hour, hours * 30], [face.minute, minutes * 6]];
    if (face.second) {
      hands.push([face.second, now.getSeconds() * 6]);
    }
    ctx.save();
    ctx.lineCap = 'round';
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

  /**
   * Renders thumbnails not yet in cache, one at a time on low-priority idle intervals,
   * so the Library opens with ready, sharp pictures without dropping frame rates.
   * Matches Hangly: "Started a minute after launch, when nothing else is starting."
   */
  public static warmInBackground(entries: (LibraryCharmItem | { id: string; icon: string })[]): void {
    if (this.isWarming || typeof window === 'undefined' || !entries.length) {
      return;
    }

    this.isWarming = true;
    let index = 0;

    const warmNext = () => {
      if (index >= entries.length) {
        this.isWarming = false;
        return;
      }

      const entry = entries[index++];
      if (!this.cachedPathFor(entry)) {
        this.pathFor(entry).finally(() => {
          // Schedule next warm-up on next idle callback
          if ('requestIdleCallback' in window) {
            window.requestIdleCallback(warmNext, { timeout: 150 });
          } else {
            setTimeout(warmNext, 25);
          }
        });
      } else {
        if ('requestIdleCallback' in window) {
          window.requestIdleCallback(warmNext, { timeout: 150 });
        } else {
          setTimeout(warmNext, 10);
        }
      }
    };

    // Begin warm-up after UI settles
    setTimeout(warmNext, 800);
  }

  /**
   * Deletes cached thumbnails for charms that no longer exist.
   * Replicates Hangly's CharmThumbnails.Prune(live).
   */
  public static prune(live: (LibraryCharmItem | { id: string; icon: string })[]): void {
    const liveKeys = new Set(live.map((e) => this.cacheKey(e)));
    let removed = 0;

    for (const key of this.memoryCache.keys()) {
      if (!liveKeys.has(key)) {
        this.memoryCache.delete(key);
        removed++;
      }
    }

    if (removed > 0) {
      console.log(`[CharmThumbnails] Pruned ${removed} stale thumbnail(s) of ${live.length} live`);
    }
  }

  /**
   * Clears the entire in-memory thumbnail cache.
   */
  public static clear(): void {
    this.memoryCache.clear();
    this.pendingPromises.clear();
  }
}
