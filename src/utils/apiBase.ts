/**
 * HANGIFY™ API Endpoint Resolver
 *
 * Ensures network requests resolve to the production Hostinger backend
 * when running inside native desktop shells (file:// protocol) or relative paths
 * when running in the browser.
 */

export const HANGIFY_REMOTE_ORIGIN = 'https://dainty-lightskyblue-gull-75.hostingersite.com';

export function getApiUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;

  // If in a standard browser session on http/https, use relative path so same-origin cookies/auth work
  if (
    typeof window !== 'undefined' &&
    window.location &&
    typeof window.location.origin === 'string' &&
    window.location.origin.startsWith('http') &&
    !window.location.origin.includes('localhost') // when dev testing, point to live backend or relative
  ) {
    return cleanPath;
  }

  // When inside packaged Electron app (file:// protocol) or local development, point to the live server
  return `${HANGIFY_REMOTE_ORIGIN}${cleanPath}`;
}
