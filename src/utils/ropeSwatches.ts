//
//  ropeSwatches.ts
//  OrbitKeeps (Transcription of Hangly's RopeSwatches.cs)
//
//  Each rope, drawn once, for the Library's rope cards.
//

import { RopeStyle, getDefaultRopeWidth, ROPE_IMAGE_PATHS } from '../components/Physics/RealisticHangingCharm';

/**
 * A picture of each rope style, rendered by RopeRenderer.DrawSwatch and kept in memory/cache.
 *
 * Transcribed from Hangly's RopeSwatches.cs:
 * "Static images rather than live canvases: nine small PNGs, drawn once per version of the
 * app and then only read, so the rope shelf costs a Library of images and nothing while
 * it is open — no device, no redraws, and nothing to calm under reduced motion. Drawn at
 * twice the card's size so they are sharp at 200%. Kept beside the charm thumbnails,
 * under the version, so a renderer change in an update redraws them."
 */
export class RopeSwatches {
  /** The card's swatch width, in points. */
  public static readonly Width = 56;

  /** The card's swatch height, in points. */
  public static readonly Height = 128;

  /** Rendered at twice the card's size so swatches stay sharp at 200%. */
  private static readonly Scale = 2;

  private static readonly memoryCache = new Map<string, string>();
  private static readonly pendingPromises = new Map<string, Promise<string>>();
  private static readonly imageCache = new Map<string, HTMLImageElement>();

  /**
   * Returns the cached data URL for this rope style, or null if not yet rendered.
   */
  public static cachedPathFor(style: RopeStyle): string | null {
    return this.memoryCache.get(style) || null;
  }

  /**
   * The swatch for style, drawing it the first time; returns a Promise resolving to
   * the high-DPI (112x256) PNG data URL.
   */
  public static async pathFor(style: RopeStyle): Promise<string> {
    const cached = this.memoryCache.get(style);
    if (cached) {
      return cached;
    }

    const pending = this.pendingPromises.get(style);
    if (pending) {
      return pending;
    }

    const renderPromise = this.render(style)
      .then((dataUrl) => {
        this.memoryCache.set(style, dataUrl);
        this.pendingPromises.delete(style);
        return dataUrl;
      })
      .catch((err) => {
        this.pendingPromises.delete(style);
        console.warn(`[RopeSwatches] Failed to render swatch for ${style}:`, err);
        // Fall back to raw photographic texture path
        return ROPE_IMAGE_PATHS[style] || '/ropes/thread.png';
      });

    this.pendingPromises.set(style, renderPromise);
    return renderPromise;
  }

  /**
   * Renders the swatch onto a high-DPI canvas (Width: 56, Height: 128, Scale: 2 -> 112x256)
   * from (Width/2, 6) to (Width/2, Height - 6), matching Hangly:
   * session.Clear(Microsoft.UI.Colors.Transparent);
   * RopeRenderer.DrawSwatch(session, style, new Vec2(Width / 2, 6), new Vec2(Width / 2, Height - 6));
   */
  private static async render(style: RopeStyle): Promise<string> {
    if (typeof window === 'undefined') {
      return ROPE_IMAGE_PATHS[style] || '/ropes/thread.png';
    }

    const pixelWidth = Math.round(this.Width * this.Scale); // 112px
    const pixelHeight = Math.round(this.Height * this.Scale); // 256px

    const canvas = document.createElement('canvas');
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;

    const ctx = canvas.getContext('2d', { willReadFrequently: false });
    if (!ctx) {
      return ROPE_IMAGE_PATHS[style] || '/ropes/thread.png';
    }

    ctx.clearRect(0, 0, pixelWidth, pixelHeight);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Endpoints in pixel space matching Hangly Vec2(Width / 2, 6) and Vec2(Width / 2, Height - 6)
    const x = pixelWidth / 2; // 56px
    const y0 = 6 * this.Scale; // 12px
    const y1 = (this.Height - 6) * this.Scale; // 244px

    const baseWidth = getDefaultRopeWidth(style);
    const ropeWidth = Math.max(5, Math.round(baseWidth * this.Scale));

    // 1. Soft 3D Drop Shadow offset slightly to the right and down
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + 2, y0 + 2);
    ctx.lineTo(x + 2, y1 + 2);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.lineWidth = ropeWidth + 2.5;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.restore();

    // 2. Special glow for Neon filament
    if (style === 'neon') {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.lineTo(x, y1);
      ctx.strokeStyle = '#FF7817';
      ctx.lineWidth = ropeWidth * 1.5;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#FF7817';
      ctx.shadowBlur = 18;
      ctx.stroke();
      ctx.restore();
    }

    // 3. Tile photographic texture continuously
    const imgPath = ROPE_IMAGE_PATHS[style] || '/ropes/thread.png';
    const img = await this.loadImage(imgPath);

    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      const tileH = img.naturalHeight * (ropeWidth / img.naturalWidth);
      const ratio = img.naturalHeight / tileH;

      let drawY = y0;
      let guard = 0;
      while (drawY < y1 && guard++ < 200) {
        const remainH = y1 - drawY;
        const sliceDrawH = Math.min(tileH, remainH);
        const sliceSrcH = sliceDrawH * ratio;

        if (sliceDrawH > 0.01 && sliceSrcH > 0.01) {
          ctx.drawImage(
            img,
            0,
            0,
            img.naturalWidth,
            sliceSrcH,
            x - ropeWidth / 2,
            drawY,
            ropeWidth,
            sliceDrawH + 0.5
          );
        }
        drawY += sliceDrawH;
      }
    } else {
      // Lit procedural fallback if texture unavailable
      this.drawFallbackSwatch(ctx, x, y0, y1, style, ropeWidth);
    }

    return canvas.toDataURL('image/png', 1.0);
  }

  /**
   * Procedural fallback if image decoding is delayed.
   */
  private static drawFallbackSwatch(
    ctx: CanvasRenderingContext2D,
    x: number,
    y0: number,
    y1: number,
    style: RopeStyle,
    ropeWidth: number
  ): void {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x, y1);

    const grad = ctx.createLinearGradient(x - ropeWidth / 2, y0, x + ropeWidth / 2, y0);
    if (style.includes('gold') || style === 'thread') {
      grad.addColorStop(0, '#B8860B');
      grad.addColorStop(0.35, '#FFD700');
      grad.addColorStop(0.7, '#FFA500');
      grad.addColorStop(1, '#8B6508');
    } else if (style.includes('silver')) {
      grad.addColorStop(0, '#708090');
      grad.addColorStop(0.5, '#E6E6FA');
      grad.addColorStop(1, '#4A5568');
    } else if (style === 'leather') {
      grad.addColorStop(0, '#3E2723');
      grad.addColorStop(0.5, '#5D4037');
      grad.addColorStop(1, '#271914');
    } else if (style === 'midnight-cord') {
      grad.addColorStop(0, '#101015');
      grad.addColorStop(0.5, '#2A2A35');
      grad.addColorStop(1, '#08080C');
    } else if (style === 'temple-thread') {
      grad.addColorStop(0, '#D84315');
      grad.addColorStop(0.5, '#FF7043');
      grad.addColorStop(1, '#BF360C');
    } else {
      grad.addColorStop(0, '#E0E0E0');
      grad.addColorStop(0.5, '#FFFFFF');
      grad.addColorStop(1, '#9E9E9E');
    }

    ctx.strokeStyle = grad;
    ctx.lineWidth = ropeWidth;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Cache-assisted image loader.
   */
  private static loadImage(src: string): Promise<HTMLImageElement | null> {
    const existing = this.imageCache.get(src);
    if (existing && existing.complete && existing.naturalWidth > 0) {
      return Promise.resolve(existing);
    }

    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        this.imageCache.set(src, img);
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  /**
   * Pre-renders all 9 rope styles in background on low-priority interval.
   * Matches Hangly: "drawn once per version of the app and then only read".
   */
  public static warmAll(
    styles: RopeStyle[] = [
      'thread',
      'leather',
      'gold-chain',
      'silver-chain',
      'neon',
      'spider-thread',
      'midnight-cord',
      'temple-thread',
      'silver-cord',
    ]
  ): void {
    if (typeof window === 'undefined') return;

    let index = 0;
    const warmNext = () => {
      if (index >= styles.length) return;
      const s = styles[index++];
      if (!this.cachedPathFor(s)) {
        this.pathFor(s).finally(() => {
          if ('requestIdleCallback' in window) {
            window.requestIdleCallback(warmNext, { timeout: 100 });
          } else {
            setTimeout(warmNext, 20);
          }
        });
      } else {
        warmNext();
      }
    };

    setTimeout(warmNext, 300);
  }

  /**
   * Clears the in-memory swatch cache.
   */
  public static clear(): void {
    this.memoryCache.clear();
    this.pendingPromises.clear();
  }
}
