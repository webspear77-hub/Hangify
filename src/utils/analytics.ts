/**
 * HANGIFY™ Client Analytics Tracker
 * Automatically tracks page visits, charm interactions, and software downloads.
 */

const API_BASE = '/api';

export interface AnalyticsEventPayload {
  event: 'page_view' | 'download' | 'charm_click' | 'custom_charm_create';
  platform?: string;
  data?: Record<string, any>;
}

// Local storage fallback for development / offline stats
const LOCAL_ANALYTICS_KEY = 'hangify_local_analytics_v1';

export function getLocalStats() {
  try {
    const raw = localStorage.getItem(LOCAL_ANALYTICS_KEY);
    return raw ? JSON.parse(raw) : { views: 0, downloads: 0, events: [] };
  } catch {
    return { views: 0, downloads: 0, events: [] };
  }
}

function recordLocalEvent(event: AnalyticsEventPayload) {
  try {
    const stats = getLocalStats();
    if (event.event === 'page_view') stats.views++;
    if (event.event === 'download') stats.downloads++;
    stats.events.unshift({
      event: event.event,
      platform: event.platform || 'windows-x64',
      data: event.data,
      timestamp: new Date().toISOString(),
    });
    if (stats.events.length > 200) stats.events = stats.events.slice(0, 200);
    localStorage.setItem(LOCAL_ANALYTICS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage issues
  }
}

/**
 * Send event to backend API (gracefully falls back if server not ready)
 */
export async function trackEvent(payload: AnalyticsEventPayload): Promise<void> {
  recordLocalEvent(payload);

  try {
    const res = await fetch(`${API_BASE}/analytics.php?action=track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      // Quiet fail
    }
  } catch (err) {
    // Offline / dev fallback
  }
}

/**
 * Track a page view
 */
export function trackPageView(pageName = 'Home') {
  trackEvent({
    event: 'page_view',
    data: {
      page: pageName,
      path: window.location.pathname + window.location.hash,
      referrer: document.referrer || 'direct',
      screen: `${window.innerWidth}x${window.innerHeight}`,
    },
  });
}

/**
 * Track software installer download
 */
export function trackSoftwareDownload(platform = 'windows-x64', filename = 'Hangify-win-x64-Setup.exe') {
  trackEvent({
    event: 'download',
    platform,
    data: {
      filename,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
    },
  });
}
