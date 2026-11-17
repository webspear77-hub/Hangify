/**
 * Advanced Client-Side Studio-Grade Image Isolation & Background Removal Engine
 * Matches Hangly Creator Studio's 4 modes:
 * - 'auto': Preserves existing transparency or auto-detects and isolates subject with clean edge barrier & auto-crop
 * - 'subject': Focuses on central subject cluster, cutting perimeter background with skin & edge protection
 * - 'flat': Removes flat / corner background colors using corner tolerance flood fill with subject protection
 * - 'original': Preserves original image without cutout
 */

import mp from '@mediapipe/selfie_segmentation';

export type IsolationMode = 'auto' | 'subject' | 'flat' | 'original';

export interface ProcessedCharmResult {
  dataUrl: string;
  originalWidth: number;
  originalHeight: number;
  cutoutWidth: number;
  cutoutHeight: number;
  mass: number;
  analyzedMass: number;
  subjectCount: number;
  anchorXRatio: number; // Normalized X position (0..1) where rope connects to top of subject
  anchorYRatio: number; // Normalized Y position (0..1) where rope connects to top of subject
}

export interface CropResult {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  anchorXRatio: number;
  anchorYRatio: number;
}

// Helper: Check if pixel is likely skin tone (YCbCr space)
function isSkinTone(r: number, g: number, b: number): boolean {
  if (r <= g || g <= b || r < 80 || r - g < 15) return false;
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  return cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173;
}

/**
 * Robust subject auto-cropping with noise-resistant bounding box
 * and precise top-center anchor computation.
 * Guarantees zero gap between the hanging rope and the subject!
 */
export function autoCropCanvasWithAnchor(sourceCanvas: HTMLCanvasElement, paddingRatio = 0.03): CropResult {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  const ctx = sourceCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || w <= 0 || h <= 0) {
    return { canvas: sourceCanvas, width: w, height: h, anchorXRatio: 0.5, anchorYRatio: 0.0 };
  }

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Filter noise: count opaque pixels per row and per column
  const rowCounts = new Int32Array(h);
  const colCounts = new Int32Array(w);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 35) {
        rowCounts[y]++;
        colCounts[x]++;
      }
    }
  }

  // Minimum opaque pixels required to count a row/col as part of the subject (ignores 1-pixel noise)
  const minThreshold = Math.max(3, Math.round(w * 0.004));

  let minY = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    if (rowCounts[y] >= minThreshold) {
      if (minY === -1) minY = y;
      maxY = y;
    }
  }

  let minX = -1;
  let maxX = -1;
  for (let x = 0; x < w; x++) {
    if (colCounts[x] >= minThreshold) {
      if (minX === -1) minX = x;
      maxX = x;
    }
  }

  // If no substantial subject found, return original
  if (minY === -1 || minX === -1 || maxX <= minX || maxY <= minY) {
    return { canvas: sourceCanvas, width: w, height: h, anchorXRatio: 0.5, anchorYRatio: 0.0 };
  }

  // Calculate top-center contact point of the subject:
  // Average the X positions of the topmost 4% of subject rows
  const topRowsSpan = Math.max(2, Math.round((maxY - minY) * 0.04));
  const topRowEnd = Math.min(maxY, minY + topRowsSpan);
  let topXSum = 0;
  let topXCount = 0;
  for (let y = minY; y <= topRowEnd; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (data[(y * w + x) * 4 + 3] > 45) {
        topXSum += x;
        topXCount++;
      }
    }
  }
  const subjectTopX = topXCount > 0 ? topXSum / topXCount : (minX + maxX) / 2;

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;

  // Add modest padding around subject
  const padX = Math.round(cropW * paddingRatio);
  const padY = Math.round(cropH * paddingRatio);

  const finalMinX = Math.max(0, minX - padX);
  const finalMinY = Math.max(0, minY - padY);
  const finalMaxX = Math.min(w - 1, maxX + padX);
  const finalMaxY = Math.min(h - 1, maxY + padY);

  const finalW = finalMaxX - finalMinX + 1;
  const finalH = finalMaxY - finalMinY + 1;

  const cropped = document.createElement('canvas');
  cropped.width = finalW;
  cropped.height = finalH;
  const cropCtx = cropped.getContext('2d');
  if (!cropCtx) {
    return { canvas: sourceCanvas, width: w, height: h, anchorXRatio: 0.5, anchorYRatio: 0.0 };
  }

  cropCtx.drawImage(sourceCanvas, finalMinX, finalMinY, finalW, finalH, 0, 0, finalW, finalH);

  // Compute normalized anchor inside the cropped canvas
  const anchorXRatio = Math.max(0.05, Math.min(0.95, (subjectTopX - finalMinX) / finalW));
  const anchorYRatio = Math.max(0.0, Math.min(0.08, (minY - finalMinY) / finalH));

  return {
    canvas: cropped,
    width: finalW,
    height: finalH,
    anchorXRatio: Number(anchorXRatio.toFixed(4)),
    anchorYRatio: Number(anchorYRatio.toFixed(4)),
  };
}

// Backward-compatible autoCropCanvas helper
function autoCropCanvas(sourceCanvas: HTMLCanvasElement, paddingRatio = 0.03): HTMLCanvasElement {
  return autoCropCanvasWithAnchor(sourceCanvas, paddingRatio).canvas;
}

// ─────────────────────────────────────────────────────────────────────────────
// MEDIAPIPE AI SELFIE SEGMENTATION (Persistent Singleton Engine)
// ─────────────────────────────────────────────────────────────────────────────

let cachedSegmenter: any = null;
let segmenterInitPromise: Promise<any> | null = null;

/**
 * Pre-warms and initializes MediaPipe SelfieSegmentation.
 * Called immediately on app startup and modal open for instant 50ms cuts.
 */
export async function initMediaPipe(): Promise<any> {
  if (cachedSegmenter) return cachedSegmenter;
  if (segmenterInitPromise) return segmenterInitPromise;

  segmenterInitPromise = (async () => {
    try {
      // 1. Resolve constructor from either direct npm import or global script
      const SegmenterClass: any =
        (mp as any)?.SelfieSegmentation ||
        (mp as any)?.default?.SelfieSegmentation ||
        (typeof window !== 'undefined' && (window as any).SelfieSegmentation);

      if (!SegmenterClass) {
        console.warn('MediaPipe SelfieSegmentation constructor not found.');
        return null;
      }

      const segmenter = new SegmenterClass({
        locateFile: (file: string) => `/mediapipe/${file}`,
      });

      segmenter.setOptions({
        modelSelection: 1, // 1: full-body / landscape (optimal for portraits & outdoor scenes)
        selfieMode: false,
      });

      if (typeof segmenter.initialize === 'function') {
        await segmenter.initialize();
      }

      cachedSegmenter = segmenter;
      return segmenter;
    } catch (err) {
      console.warn('Failed to initialize MediaPipe segmenter:', err);
      segmenterInitPromise = null;
      return null;
    }
  })();

  return segmenterInitPromise;
}

// Automatically start pre-warming on module load in browser
if (typeof window !== 'undefined') {
  setTimeout(() => {
    initMediaPipe().catch(() => {});
  }, 100);
}

/**
 * Executes local MediaPipe AI selfie segmentation to cleanly isolate subjects
 * from complex backgrounds (mountains, trees, rooms, landscapes).
 */
async function runMediaPipeAi(canvas: HTMLCanvasElement): Promise<HTMLCanvasElement | null> {
  const segmenter = await initMediaPipe();
  if (!segmenter) return null;

  return new Promise((resolve) => {
    let finished = false;

    const timer = setTimeout(() => {
      if (!finished) {
        finished = true;
        console.warn('MediaPipe segmentation timed out after 14s');
        resolve(null);
      }
    }, 14000);

    segmenter.onResults((results: any) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);

      try {
        if (!results || !results.segmentationMask) {
          resolve(null);
          return;
        }

        const w = canvas.width;
        const h = canvas.height;

        // Step 1: Draw the returned segmentation mask to an offscreen 2D canvas
        const maskCanvas = document.createElement('canvas');
        maskCanvas.width = w;
        maskCanvas.height = h;
        const maskCtx = maskCanvas.getContext('2d', { willReadFrequently: true });
        if (!maskCtx) {
          resolve(null);
          return;
        }
        maskCtx.drawImage(results.segmentationMask, 0, 0, w, h);
        const maskImg = maskCtx.getImageData(0, 0, w, h);
        const maskData = maskImg.data;

        // Step 2: Draw the original canvas and apply pixel-level segmentation mask
        const outCanvas = document.createElement('canvas');
        outCanvas.width = w;
        outCanvas.height = h;
        const outCtx = outCanvas.getContext('2d', { willReadFrequently: true });
        if (!outCtx) {
          resolve(null);
          return;
        }
        outCtx.drawImage(canvas, 0, 0, w, h);
        const outImg = outCtx.getImageData(0, 0, w, h);
        const outData = outImg.data;

        // Determine if mask is stored in Alpha channel or in RGB/Luminance:
        // Sample corners (which are background) vs center
        let cornerLum = 0;
        let cornerAlpha = 0;
        const cIndices = [0, (w - 1) * 4, ((h - 1) * w) * 4, ((h - 1) * w + w - 1) * 4];
        for (const ci of cIndices) {
          cornerLum += 0.299 * maskData[ci] + 0.587 * maskData[ci + 1] + 0.114 * maskData[ci + 2];
          cornerAlpha += maskData[ci + 3];
        }
        cornerLum /= 4;
        cornerAlpha /= 4;

        let centerLum = 0;
        let centerAlpha = 0;
        const midX = Math.floor(w / 2);
        const midY = Math.floor(h / 2);
        let centerCnt = 0;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const ci = ((midY + dy) * w + (midX + dx)) * 4;
            centerLum += 0.299 * maskData[ci] + 0.587 * maskData[ci + 1] + 0.114 * maskData[ci + 2];
            centerAlpha += maskData[ci + 3];
            centerCnt++;
          }
        }
        centerLum /= centerCnt;
        centerAlpha /= centerCnt;

        const useAlpha = Math.abs(centerAlpha - cornerAlpha) > Math.abs(centerLum - cornerLum) && cornerAlpha < 120;
        const inverted = useAlpha ? cornerAlpha > centerAlpha : cornerLum > centerLum;

        for (let i = 0; i < outData.length; i += 4) {
          let rawVal = useAlpha ? maskData[i + 3] : 0.299 * maskData[i] + 0.587 * maskData[i + 1] + 0.114 * maskData[i + 2];
          if (inverted) rawVal = 255 - rawVal;

          const prob = rawVal / 255;
          if (prob < 0.22) {
            outData[i + 3] = 0; // Cut out background completely
          } else if (prob < 0.82) {
            // Smooth edge feathering
            const factor = (prob - 0.22) / 0.60;
            outData[i + 3] = Math.round(outData[i + 3] * factor);
          }
        }

        outCtx.putImageData(outImg, 0, 0);
        resolve(outCanvas);
      } catch (e) {
        console.warn('Error compositing MediaPipe mask:', e);
        resolve(null);
      }
    });

    segmenter.send({ image: canvas }).catch((err: any) => {
      console.warn('MediaPipe send error:', err);
      if (!finished) {
        finished = true;
        clearTimeout(timer);
        resolve(null);
      }
    });
  });
}

/**
 * Removes background from an image and produces a clean cutout data URL
 */
export async function processCharmImage(
  imageSource: string | File,
  mode: IsolationMode = 'auto',
  weightMultiplier: number = 1.0,
  fillPercent: number = 92,
  tolerance: number = 36
): Promise<ProcessedCharmResult> {
  return new Promise((resolve) => {
    const img = new Image();

    if (typeof imageSource === 'string' && (imageSource.startsWith('http://') || imageSource.startsWith('https://'))) {
      img.crossOrigin = 'anonymous';
    }

    const loadHandler = async () => {
      try {
        const origW = img.naturalWidth || img.width || 400;
        const origH = img.naturalHeight || img.height || 400;

        // Mode 4: Keep original image
        if (mode === 'original') {
          const origCanvas = document.createElement('canvas');
          origCanvas.width = origW;
          origCanvas.height = origH;
          const oCtx = origCanvas.getContext('2d');
          if (oCtx) oCtx.drawImage(img, 0, 0, origW, origH);
          const dataUrl = origCanvas.toDataURL('image/png');
          resolve({
            dataUrl,
            originalWidth: origW,
            originalHeight: origH,
            cutoutWidth: origW,
            cutoutHeight: origH,
            mass: Number((3.13 * weightMultiplier).toFixed(2)),
            analyzedMass: 3.13,
            subjectCount: 1,
            anchorXRatio: 0.5,
            anchorYRatio: 0.0,
          });
          return;
        }

        // Scale down for fast high-accuracy pixel processing (max 900px)
        const maxDim = 900;
        let procW = origW;
        let procH = origH;
        if (procW > maxDim || procH > maxDim) {
          if (procW > procH) {
            procH = Math.round((procH * maxDim) / procW);
            procW = maxDim;
          } else {
            procW = Math.round((procW * maxDim) / procH);
            procH = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = procW;
        canvas.height = procH;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          fallbackOriginal(origW, origH);
          return;
        }

        ctx.drawImage(img, 0, 0, procW, procH);
        const imgData = ctx.getImageData(0, 0, procW, procH);
        const data = imgData.data;
        const totalPixels = procW * procH;

        // Check if image already has transparent cutout
        let transparentPixels = 0;
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] < 200) transparentPixels++;
        }
        const hasExistingTransparency = transparentPixels / totalPixels > 0.05;

        let opaqueCount = totalPixels;

        // Mode 1: Auto with existing transparent cutout
        if (mode === 'auto' && hasExistingTransparency) {
          opaqueCount = totalPixels - transparentPixels;
          const cropRes = autoCropCanvasWithAnchor(canvas);
          const dataUrl = cropRes.canvas.toDataURL('image/png');
          const analyzedMass = Number(Math.max(0.6, ((opaqueCount / totalPixels) * 3.8 + 0.4)).toFixed(2));
          resolve({
            dataUrl,
            originalWidth: origW,
            originalHeight: origH,
            cutoutWidth: cropRes.width,
            cutoutHeight: cropRes.height,
            mass: Number((analyzedMass * weightMultiplier).toFixed(2)),
            analyzedMass,
            subjectCount: 1,
            anchorXRatio: cropRes.anchorXRatio,
            anchorYRatio: cropRes.anchorYRatio,
          });
          return;
        }

        // ─────────────────────────────────────────────────────────────────────
        // MODE: FLAT BACKGROUND (Tolerance-controlled flood fill from corners)
        // ─────────────────────────────────────────────────────────────────────
        if (mode === 'flat') {
          const corners: [number, number, number][] = [];
          const cornerPositions = [
            [0, 0],
            [procW - 1, 0],
            [0, procH - 1],
            [procW - 1, procH - 1],
          ];

          cornerPositions.forEach(([cx, cy]) => {
            let rSum = 0, gSum = 0, bSum = 0, cCount = 0;
            for (let dy = -1; dy <= 1; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                const px = Math.max(0, Math.min(procW - 1, cx + dx));
                const py = Math.max(0, Math.min(procH - 1, cy + dy));
                const idx = (py * procW + px) * 4;
                rSum += data[idx];
                gSum += data[idx + 1];
                bSum += data[idx + 2];
                cCount++;
              }
            }
            corners.push([Math.round(rSum / cCount), Math.round(gSum / cCount), Math.round(bSum / cCount)]);
          });

          const distThreshold = Math.max(15, tolerance * 1.55);
          const isBg = new Uint8Array(totalPixels);
          const visited = new Uint8Array(totalPixels);
          const queue: number[] = [];

          for (let x = 0; x < procW; x += 4) {
            queue.push(0 * procW + x);
          }
          for (let y = 0; y < procH; y += 4) {
            queue.push(y * procW + 0);
            queue.push(y * procW + (procW - 1));
          }

          let qHead = 0;
          while (qHead < queue.length) {
            const idx = queue[qHead++];
            if (visited[idx]) continue;
            visited[idx] = 1;

            const px = idx % procW;
            const py = Math.floor(idx / procW);
            const pIdx = idx * 4;
            const r = data[pIdx];
            const g = data[pIdx + 1];
            const b = data[pIdx + 2];

            const normX = Math.abs(px - procW / 2) / (procW / 2);
            const normY = Math.abs(py - procH / 2) / (procH / 2);
            if (normX < 0.35 && normY < 0.45 && !isSkinTone(r, g, b)) {
              let minCornerDist = Infinity;
              for (const c of corners) {
                const d = Math.sqrt(0.3 * (r - c[0]) ** 2 + 0.59 * (g - c[1]) ** 2 + 0.11 * (b - c[2]) ** 2);
                if (d < minCornerDist) minCornerDist = d;
              }
              if (minCornerDist > distThreshold * 0.75) {
                continue;
              }
            }

            let minCornerDist = Infinity;
            for (const c of corners) {
              const d = Math.sqrt(0.3 * (r - c[0]) ** 2 + 0.59 * (g - c[1]) ** 2 + 0.11 * (b - c[2]) ** 2);
              if (d < minCornerDist) minCornerDist = d;
            }

            if (minCornerDist <= distThreshold) {
              isBg[idx] = 1;
              if (px > 0 && !visited[idx - 1]) queue.push(idx - 1);
              if (px < procW - 1 && !visited[idx + 1]) queue.push(idx + 1);
              if (py > 0 && !visited[idx - procW]) queue.push(idx - procW);
              if (py < procH - 1 && !visited[idx + procW]) queue.push(idx + procW);
            }
          }

          opaqueCount = 0;
          for (let i = 0; i < totalPixels; i++) {
            if (isBg[i] === 1) {
              data[i * 4 + 3] = 0;
            } else {
              opaqueCount++;
            }
          }

          if (opaqueCount < totalPixels * 0.08) {
            opaqueCount = 0;
            for (let y = Math.round(procH * 0.2); y < Math.round(procH * 0.85); y++) {
              for (let x = Math.round(procW * 0.25); x < Math.round(procW * 0.75); x++) {
                const i = y * procW + x;
                data[i * 4 + 3] = 255;
                opaqueCount++;
              }
            }
          }

          ctx.putImageData(imgData, 0, 0);
          const cropRes = autoCropCanvasWithAnchor(canvas);
          const dataUrl = cropRes.canvas.toDataURL('image/png');
          const analyzedMass = Number(Math.max(0.6, ((opaqueCount / totalPixels) * 3.8 + 0.4)).toFixed(2));
          resolve({
            dataUrl,
            originalWidth: origW,
            originalHeight: origH,
            cutoutWidth: cropRes.width,
            cutoutHeight: cropRes.height,
            mass: Number((analyzedMass * weightMultiplier).toFixed(2)),
            analyzedMass,
            subjectCount: 1,
            anchorXRatio: cropRes.anchorXRatio,
            anchorYRatio: cropRes.anchorYRatio,
          });
          return;
        }

        // ─────────────────────────────────────────────────────────────────────
        // MODE: AUTOMATIC & DETECTED SUBJECT
        // Primary Engine: Local MediaPipe AI Selfie Segmentation (Zero-CDN)
        // Secondary Fallback: Sobel edge barrier + multi-sample flood fill
        // ─────────────────────────────────────────────────────────────────────

        // Step 0: Try local MediaPipe AI first for studio-grade isolation
        try {
          const aiSegmentedCanvas = await runMediaPipeAi(canvas);
          if (aiSegmentedCanvas) {
            const aiCtx = aiSegmentedCanvas.getContext('2d');
            if (aiCtx) {
              const aiData = aiCtx.getImageData(0, 0, procW, procH).data;
              let aiOpaqueCount = 0;
              for (let i = 3; i < aiData.length; i += 4) {
                if (aiData[i] > 30) aiOpaqueCount++;
              }

              // Ensure at least 1.5% pixels were retained as subject
              if (aiOpaqueCount > totalPixels * 0.015) {
                const cropRes = autoCropCanvasWithAnchor(aiSegmentedCanvas, 0.03);
                const dataUrl = cropRes.canvas.toDataURL('image/png');
                const analyzedMass = Number(Math.max(0.6, ((aiOpaqueCount / totalPixels) * 3.8 + 0.4)).toFixed(2));
                resolve({
                  dataUrl,
                  originalWidth: origW,
                  originalHeight: origH,
                  cutoutWidth: cropRes.width,
                  cutoutHeight: cropRes.height,
                  mass: Number((analyzedMass * weightMultiplier).toFixed(2)),
                  analyzedMass,
                  subjectCount: 1,
                  anchorXRatio: cropRes.anchorXRatio,
                  anchorYRatio: cropRes.anchorYRatio,
                });
                return;
              }
            }
          }
        } catch (mpErr) {
          console.warn('MediaPipe execution fell back to edge barrier fill:', mpErr);
        }

        // Step 1: Compute Sobel edge gradient magnitude map
        const edges = new Float32Array(totalPixels);
        for (let y = 1; y < procH - 1; y++) {
          for (let x = 1; x < procW - 1; x++) {
            const idxLeft = (y * procW + (x - 1)) * 4;
            const idxRight = (y * procW + (x + 1)) * 4;
            const idxUp = ((y - 1) * procW + x) * 4;
            const idxDown = ((y + 1) * procW + x) * 4;

            const dxR = data[idxRight] - data[idxLeft];
            const dxG = data[idxRight + 1] - data[idxLeft + 1];
            const dxB = data[idxRight + 2] - data[idxLeft + 2];
            const dx = Math.sqrt(dxR * dxR + dxG * dxG + dxB * dxB);

            const dyR = data[idxDown] - data[idxUp];
            const dyG = data[idxDown + 1] - data[idxUp + 1];
            const dyB = data[idxDown + 2] - data[idxUp + 2];
            const dy = Math.sqrt(dyR * dyR + dyG * dyG + dyB * dyB);

            edges[y * procW + x] = dx + dy;
          }
        }

        // Step 2: Sample border background palette (top 15% and side 10% margins)
        const bgPalette: [number, number, number][] = [];
        const step = Math.max(2, Math.floor(procW / 24));

        for (let y = 0; y < Math.round(procH * 0.15); y += 3) {
          for (let x = 0; x < procW; x += step) {
            const idx = (y * procW + x) * 4;
            bgPalette.push([data[idx], data[idx + 1], data[idx + 2]]);
          }
        }
        for (let y = Math.round(procH * 0.15); y < Math.round(procH * 0.75); y += 4) {
          for (let x = 0; x < Math.round(procW * 0.08); x += 2) {
            const idx = (y * procW + x) * 4;
            bgPalette.push([data[idx], data[idx + 1], data[idx + 2]]);
          }
          for (let x = Math.round(procW * 0.92); x < procW; x += 2) {
            const idx = (y * procW + x) * 4;
            bgPalette.push([data[idx], data[idx + 1], data[idx + 2]]);
          }
        }

        // Step 3: Flood fill from outer borders inwards
        const isBg = new Uint8Array(totalPixels);
        const visited = new Uint8Array(totalPixels);
        const queue: number[] = [];

        for (let x = 0; x < procW; x++) {
          queue.push(0 * procW + x);
          queue.push(1 * procW + x);
        }
        for (let y = 0; y < procH; y++) {
          queue.push(y * procW + 0);
          queue.push(y * procW + (procW - 1));
        }

        const edgeThreshold = 38;
        const bgDistThreshold = 55;

        let qHead = 0;
        while (qHead < queue.length) {
          const idx = queue[qHead++];
          if (visited[idx]) continue;
          visited[idx] = 1;

          const px = idx % procW;
          const py = Math.floor(idx / procW);
          const pIdx = idx * 4;
          const r = data[pIdx];
          const g = data[pIdx + 1];
          const b = data[pIdx + 2];

          if (edges[idx] > edgeThreshold && (py > procH * 0.12 && px > procW * 0.15 && px < procW * 0.85)) {
            continue;
          }

          if (isSkinTone(r, g, b) && py > procH * 0.10) {
            continue;
          }

          let minBgDist = Infinity;
          for (let s = 0; s < bgPalette.length; s += 2) {
            const sample = bgPalette[s];
            const d = Math.sqrt(
              0.3 * (r - sample[0]) ** 2 +
              0.59 * (g - sample[1]) ** 2 +
              0.11 * (b - sample[2]) ** 2
            );
            if (d < minBgDist) {
              minBgDist = d;
              if (d < 12) break;
            }
          }

          const isOuterMargin = py < procH * 0.10 || px < procW * 0.08 || px > procW * 0.92;
          if (minBgDist <= bgDistThreshold || isOuterMargin) {
            isBg[idx] = 1;

            if (px > 0 && !visited[idx - 1]) queue.push(idx - 1);
            if (px < procW - 1 && !visited[idx + 1]) queue.push(idx + 1);
            if (py > 0 && !visited[idx - procW]) queue.push(idx - procW);
            if (py < procH - 1 && !visited[idx + procW]) queue.push(idx + procW);
          }
        }

        // Step 4: Protect central person core and human features
        const cX = procW / 2;
        const cY = procH * 0.52;
        opaqueCount = 0;

        for (let y = 0; y < procH; y++) {
          for (let x = 0; x < procW; x++) {
            const idx = y * procW + x;
            const pIdx = idx * 4;
            const r = data[pIdx];
            const g = data[pIdx + 1];
            const b = data[pIdx + 2];

            const inSubjectCore = Math.abs(x - cX) < procW * 0.28 && Math.abs(y - cY) < procH * 0.38;
            if (inSubjectCore && isSkinTone(r, g, b)) {
              isBg[idx] = 0;
            }

            if (isBg[idx] === 1) {
              data[pIdx + 3] = 0;
            } else {
              opaqueCount++;
            }
          }
        }

        // Step 5: Edge feathering
        for (let y = 1; y < procH - 1; y++) {
          for (let x = 1; x < procW - 1; x++) {
            const idx = y * procW + x;
            const pIdx = idx * 4;
            if (data[pIdx + 3] > 0) {
              const hasTransNeighbor =
                data[((y - 1) * procW + x) * 4 + 3] === 0 ||
                data[((y + 1) * procW + x) * 4 + 3] === 0 ||
                data[(y * procW + (x - 1)) * 4 + 3] === 0 ||
                data[(y * procW + (x + 1)) * 4 + 3] === 0;

              if (hasTransNeighbor) {
                data[pIdx + 3] = Math.round(data[pIdx + 3] * 0.65);
              }
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);

        // Step 6: Auto-Crop / Trim to subject bounding box with contact anchor
        const cropRes = autoCropCanvasWithAnchor(canvas, 0.03);
        const dataUrl = cropRes.canvas.toDataURL('image/png');

        const analyzedMass = Number(
          Math.max(0.6, ((opaqueCount / totalPixels) * 3.8 + 0.4)).toFixed(2)
        );
        const mass = Number((analyzedMass * weightMultiplier).toFixed(2));

        resolve({
          dataUrl,
          originalWidth: origW,
          originalHeight: origH,
          cutoutWidth: cropRes.width,
          cutoutHeight: cropRes.height,
          mass,
          analyzedMass,
          subjectCount: 1,
          anchorXRatio: cropRes.anchorXRatio,
          anchorYRatio: cropRes.anchorYRatio,
        });
      } catch (err) {
        console.warn('Background removal error, falling back to original image:', err);
        fallbackOriginal(img.naturalWidth || 400, img.naturalHeight || 400);
      }
    };

    function fallbackOriginal(w: number, h: number) {
      try {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          resolve({
            dataUrl: c.toDataURL('image/png'),
            originalWidth: w,
            originalHeight: h,
            cutoutWidth: w,
            cutoutHeight: h,
            mass: 1.0,
            analyzedMass: 1.0,
            subjectCount: 1,
            anchorXRatio: 0.5,
            anchorYRatio: 0.0,
          });
          return;
        }
      } catch {
        // ignore
      }
      resolve({
        dataUrl: typeof imageSource === 'string' ? imageSource : (img.src || ''),
        originalWidth: w,
        originalHeight: h,
        cutoutWidth: w,
        cutoutHeight: h,
        mass: 1.0,
        analyzedMass: 1.0,
        subjectCount: 1,
        anchorXRatio: 0.5,
        anchorYRatio: 0.0,
      });
    }

    img.onload = loadHandler;
    img.onerror = () => {
      console.warn('Image element failed to load source, attempting fallback');
      fallbackOriginal(400, 400);
    };

    if (typeof imageSource === 'string') {
      img.src = imageSource;
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          img.src = e.target.result as string;
        } else {
          fallbackOriginal(400, 400);
        }
      };
      reader.onerror = () => {
        fallbackOriginal(400, 400);
      };
      reader.readAsDataURL(imageSource);
    }
  });
}
