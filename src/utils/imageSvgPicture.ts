//
//  imageSvgPicture.ts
//  OrbitKeeps (Transcription of Hangly's ImageSvgPicture.cs)
//
//  Charm artwork as a clean picture without requiring a heavy external SVG library.
//  Extracts, renders, and packages embedded PNG/WebP charm artwork inside SVG wrappers.
//

export interface ViewBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface AffineTransform {
  a: number; // m11
  b: number; // m12
  c: number; // m21
  d: number; // m22
  e: number; // dx
  f: number; // dy
}

export interface ImageLayer {
  box: Box;
  encoded: string; // Base64 data URI (data:image/png;base64,...) or image URL
  transform: AffineTransform;
}

export interface ImageSvgDocument {
  viewBox: ViewBox;
  layers: ImageLayer[];
}

/**
 * ImageSvgPicture
 *
 * Transcribed from Hangly's ImageSvgPicture.cs:
 * Charm artwork as a picture without an external SVG library.
 *
 * Each embedded picture is fitted into its box centred and keeping its aspect,
 * which is what SVG does for an <image> with no preserveAspectRatio or preserveAspectRatio="xMidYMid meet".
 */
export class ImageSvgPicture {
  /**
   * Parse an SVG markup string containing embedded <image> layers.
   * Extracts the viewBox and all image layers with their bounding boxes and transforms.
   */
  public static fromMarkup(markup: string): ImageSvgDocument | null {
    if (!markup || typeof markup !== 'string') return null;

    try {
      // 1. Extract viewBox="left top width height" or "0 0 width height"
      const viewBoxMatch = markup.match(/viewBox\s*=\s*["']([^"']+)["']/i);
      let viewBox: ViewBox = { left: 0, top: 0, width: 300, height: 300 };

      if (viewBoxMatch && viewBoxMatch[1]) {
        const parts = viewBoxMatch[1].trim().split(/[\s,]+/).map(Number);
        if (parts.length === 4 && parts.every((n) => !isNaN(n))) {
          viewBox = {
            left: parts[0],
            top: parts[1],
            width: parts[2],
            height: parts[3],
          };
        }
      } else {
        // Fallback to width / height on <svg> tag
        const widthMatch = markup.match(/<svg[^>]*\bwidth\s*=\s*["'](\d+(\.\d+)?)["']/i);
        const heightMatch = markup.match(/<svg[^>]*\bheight\s*=\s*["'](\d+(\.\d+)?)["']/i);
        if (widthMatch && heightMatch) {
          viewBox = {
            left: 0,
            top: 0,
            width: parseFloat(widthMatch[1]),
            height: parseFloat(heightMatch[1]),
          };
        }
      }

      // 2. Find all <image> tags
      const layers: ImageLayer[] = [];
      const imageRegex = /<image\b([^>]*)\/?>/gi;
      let match: RegExpExecArray | null;

      while ((match = imageRegex.exec(markup)) !== null) {
        const attrStr = match[1];

        // Extract href or xlink:href
        const hrefMatch =
          attrStr.match(/(?:href|xlink:href)\s*=\s*["']([^"']+)["']/i);
        if (!hrefMatch || !hrefMatch[1]) continue;
        const encoded = hrefMatch[1].trim();

        // Extract width and height
        const wMatch = attrStr.match(/\bwidth\s*=\s*["'](\d+(\.\d+)?)["']/i);
        const hMatch = attrStr.match(/\bheight\s*=\s*["'](\d+(\.\d+)?)["']/i);
        const xMatch = attrStr.match(/\bx\s*=\s*["'](-?\d+(\.\d+)?)["']/i);
        const yMatch = attrStr.match(/\by\s*=\s*["'](-?\d+(\.\d+)?)["']/i);

        const width = wMatch ? parseFloat(wMatch[1]) : viewBox.width;
        const height = hMatch ? parseFloat(hMatch[1]) : viewBox.height;
        const left = xMatch ? parseFloat(xMatch[1]) : 0;
        const top = yMatch ? parseFloat(yMatch[1]) : 0;

        // Extract transform (e.g., matrix(a,b,c,d,e,f))
        let transform: AffineTransform = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
        const transformMatch = attrStr.match(/transform\s*=\s*["']matrix\(([^)]+)\)["']/i);
        if (transformMatch && transformMatch[1]) {
          const matrixValues = transformMatch[1].split(/[\s,]+/).map(Number);
          if (matrixValues.length === 6 && matrixValues.every((n) => !isNaN(n))) {
            transform = {
              a: matrixValues[0],
              b: matrixValues[1],
              c: matrixValues[2],
              d: matrixValues[3],
              e: matrixValues[4],
              f: matrixValues[5],
            };
          }
        }

        layers.push({
          box: { left, top, width, height },
          encoded,
          transform,
        });
      }

      if (layers.length === 0) {
        return null;
      }

      return { viewBox, layers };
    } catch {
      return null;
    }
  }

  /**
   * Load an SVG document from a URL or local asset path.
   */
  public static async load(url: string): Promise<ImageSvgDocument | null> {
    try {
      const response = await fetch(url);
      if (!response.ok) return null;
      const text = await response.text();
      return ImageSvgPicture.fromMarkup(text);
    } catch {
      return null;
    }
  }

  /**
   * Wrap an image (base64 PNG data URL) into an official Hangly-compatible SVG document.
   * This is how Hangly encodes its charms: an SVG with a viewBox containing an embedded <image>.
   */
  public static createMarkup(
    pngDataUrl: string,
    width: number,
    height: number,
    charmName = 'Custom Charm'
  ): string {
    const cleanWidth = Math.round(width);
    const cleanHeight = Math.round(height);

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${cleanWidth} ${cleanHeight}" width="${cleanWidth}" height="${cleanHeight}">
  <title>${charmName}</title>
  <g id="Charm">
    <image width="${cleanWidth}" height="${cleanHeight}" href="${pngDataUrl}" />
  </g>
</svg>`;
  }

  /**
   * Render an ImageSvgDocument onto an HTML5 CanvasRenderingContext2D.
   * Replicates Hangly's ImageSvgPicture.Record / Skia canvas drawImage logic:
   * Each embedded picture is fitted into its box centred and keeping its aspect ratio.
   */
  public static async drawToCanvas(
    ctx: CanvasRenderingContext2D,
    doc: ImageSvgDocument,
    targetBounds?: Box
  ): Promise<boolean> {
    const bounds = targetBounds || {
      left: 0,
      top: 0,
      width: doc.viewBox.width,
      height: doc.viewBox.height,
    };

    ctx.save();
    // Translate viewBox origin
    const scaleX = bounds.width / doc.viewBox.width;
    const scaleY = bounds.height / doc.viewBox.height;
    ctx.translate(bounds.left, bounds.top);
    ctx.scale(scaleX, scaleY);
    ctx.translate(-doc.viewBox.left, -doc.viewBox.top);

    for (const layer of doc.layers) {
      const img = await ImageSvgPicture.loadImageElement(layer.encoded);
      if (!img || img.naturalWidth <= 0 || img.naturalHeight <= 0) continue;

      const t = layer.transform;
      ctx.save();
      // Apply layer matrix transform: [a c e; b d f; 0 0 1]
      ctx.transform(t.a, t.b, t.c, t.d, t.e, t.f);

      // Centered aspect-ratio fitting matching Hangly:
      // double fit = Math.Min(layer.Box.Width / image.Width, layer.Box.Height / image.Height);
      const fit = Math.min(
        layer.box.width / img.naturalWidth,
        layer.box.height / img.naturalHeight
      );
      const drawWidth = img.naturalWidth * fit;
      const drawHeight = img.naturalHeight * fit;
      const drawX = layer.box.left + (layer.box.width - drawWidth) / 2;
      const drawY = layer.box.top + (layer.box.height - drawHeight) / 2;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
      ctx.restore();
    }

    ctx.restore();
    return true;
  }

  /**
   * Helper to load an HTMLImageElement from a URL or Base64 Data URI.
   */
  private static loadImageElement(src: string): Promise<HTMLImageElement | null> {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }
}
