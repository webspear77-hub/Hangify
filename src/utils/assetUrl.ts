/**
 * assetUrl.ts
 *
 * Universal asset URL resolver for OrbitKeeps.
 * Ensures all static assets (charms, connectors, ropes, QR, fonts) resolve properly
 * both in Web development/production (http://) and native Electron runtime (file://).
 */

export function getAssetUrl(assetPath?: string | null): string {
  if (!assetPath) return '';

  // Already an absolute URL, data URI, or blob URI
  if (
    assetPath.startsWith('data:') ||
    assetPath.startsWith('blob:') ||
    assetPath.startsWith('http://') ||
    assetPath.startsWith('https://')
  ) {
    return assetPath;
  }

  // Strip any leading ./ or /
  let clean = assetPath.trim();
  if (clean.startsWith('./')) {
    clean = clean.slice(2);
  } else if (clean.startsWith('/')) {
    clean = clean.slice(1);
  }

  // Properly URI-encode each directory segment to handle spaces & unicode (e.g., "Tamil Gods", "Nazar Boncuğu")
  const encodedSegments = clean
    .split('/')
    .map((segment) => encodeURIComponent(decodeURIComponent(segment)))
    .join('/');

  // In Electron desktop environment (file:// protocol):
  if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
    return `./${encodedSegments}`;
  }

  // In browser web environment:
  return `/${encodedSegments}`;
}
