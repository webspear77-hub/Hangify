import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Calendar,
  CalendarClock,
  ChevronDown,
  Download,
  Eye,
  RefreshCw,
  SlidersHorizontal,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';

/* ───────────────────────────── palette ───────────────────────────── */
const C = {
  forest: '#075E4B',
  forestMid: '#358675',
  forestDark: '#032D21',
  lime: '#AFE32C',
  mint: '#22C99B',
  paleMint: '#EDF7F2',
  ink: '#111714',
  sub: '#64706B',
  line: '#E2E8E4',
  white: '#FFFFFF',
  surface: '#F6F7F5',
};

type Period = 'all' | '14d';
type PlatformKey = 'All' | 'Windows' | 'macOS' | 'iOS';

export interface AnalyticsLicenseRow {
  key: string;
  name: string;
  email: string;
  platform: string;
  activated: boolean;
  uninstalled?: boolean;
  createdAt: string;
  activatedAt: string | null;
  uninstalledAt?: string | null;
}

export interface AnalyticsDashboardProps {
  stats: any;
  licenses: AnalyticsLicenseRow[];
  licenseSummary: { total: number; activated: number; pending: number; uninstalled?: number };
  isLoading: boolean;
  onRefresh: () => void;
  onOpenLicenses: () => void;
  customCharmsCount: number;
}

function normalizePlatform(raw: string): Exclude<PlatformKey, 'All'> {
  const p = String(raw || '').toLowerCase();
  if (p.includes('mac') || p.includes('dmg') || p.includes('darwin')) return 'macOS';
  if (p.includes('ios') || p.includes('ipad') || p.includes('iphone') || p.includes('pwa') || p.includes('safari')) {
    return 'iOS';
  }
  return 'Windows';
}

function fmtDate(iso: string | null | undefined) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function shortBarLabel(raw: string) {
  const clean = String(raw || '').replace(/\s+\d{4}$/, '').trim();
  // Convert "Dec 21" -> "21", "Jan 1" -> "Jan 1" so labels never truncate to "Dec ..."
  const match = clean.match(/^([A-Za-z]{3})\s+(\d{1,2})$/);
  if (match) {
    return match[2] === '1' ? `${match[1]} 1` : match[2];
  }
  return clean.slice(0, 6);
}

function getInitials(name: string) {
  const parts = String(name || 'HG')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return parts
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function useAnimatedNumber(target: number, duration = 650) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const from = val;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(from + (target - from) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return val;
}

/** Explicit white inline styling so global .site-theme-bs dark rules cannot turn cards dark */
function LightPanel({
  className = '',
  style,
  children,
}: {
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`rounded-[22px] border p-6 shadow-sm ${className}`}
      style={{
        backgroundColor: C.white,
        color: C.ink,
        borderColor: C.line,
        ...style,
      }}
    >
      {children}
    </section>
  );
}

function Chip({
  icon: Icon,
  label,
  value,
  dark,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  dark?: boolean;
}) {
  return (
    <span
      className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium whitespace-nowrap"
      style={
        dark
          ? { backgroundColor: 'rgba(255,255,255,0.14)', color: '#FFFFFF' }
          : { backgroundColor: C.surface, color: C.ink, border: `1px solid ${C.line}` }
      }
    >
      <Icon className="w-3.5 h-3.5 shrink-0" style={{ color: dark ? '#FFFFFF' : C.forest }} />
      <span>{label}</span>
      <span className="font-semibold" style={{ color: dark ? C.lime : '#0B8A6A' }}>
        {value}
      </span>
    </span>
  );
}

function DotHistogram({ pulseStep }: { pulseStep: number }) {
  const cols = [1, 1, 1, 2, 3, 5, 4, 2, 1, 1, 1];
  return (
    <div className="flex items-end gap-1 shrink-0" aria-hidden="true">
      {cols.map((h, i) => (
        <div key={i} className="flex flex-col-reverse gap-1">
          {Array.from({ length: h }).map((_, j) => {
            const activeCol = (pulseStep + i) % cols.length === 5;
            return (
              <span
                key={j}
                className="w-2.5 h-2.5 rounded-[3px] transition-all duration-500"
                style={{
                  backgroundColor:
                    j === 0
                      ? i > 2 && i < 8
                        ? C.mint
                        : '#cfd6d1'
                      : i > 3 && i < 7
                      ? '#9ee7cf'
                      : '#d9f3e9',
                  opacity: j === 0 && (i < 3 || i > 7) ? 0.55 : 1,
                  transform: activeCol && j === h - 1 ? 'scale(1.18)' : 'scale(1)',
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  stats,
  licenses,
  licenseSummary,
  isLoading,
  onRefresh,
  onOpenLicenses,
  customCharmsCount,
}) => {
  const [period, setPeriod] = useState<Period>('all');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [platformFilter, setPlatformFilter] = useState<PlatformKey>('All');
  const [sortNewest, setSortNewest] = useState(true);
  const [animated, setAnimated] = useState(false);
  const [pulseStep, setPulseStep] = useState(0);
  const [secondsAgo, setSecondsAgo] = useState(0);

  // Trigger bar entrance animation
  useEffect(() => {
    const id = window.setTimeout(() => setAnimated(true), 80);
    return () => window.clearTimeout(id);
  }, []);

  // Real-time subtle animation pulse & elapsed counter
  useEffect(() => {
    const timer = window.setInterval(() => {
      setPulseStep((s) => (s + 1) % 11);
      setSecondsAgo((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Real-time auto-refresh every 15 seconds while dashboard is visible
  useEffect(() => {
    const poll = window.setInterval(() => {
      onRefresh();
      setSecondsAgo(0);
    }, 15000);
    return () => window.clearInterval(poll);
  }, [onRefresh]);

  const handleManualRefresh = () => {
    onRefresh();
    setSecondsAgo(0);
  };

  // Real platform counts from analytics.php stats.platforms AND license keys
  const platformCounts = useMemo(() => {
    const counts = { Windows: 0, macOS: 0, iOS: 0 };

    if (stats?.platforms && typeof stats.platforms === 'object') {
      Object.entries(stats.platforms).forEach(([k, v]) => {
        counts[normalizePlatform(k)] += Number(v) || 0;
      });
    }

    const fromLicenses = { Windows: 0, macOS: 0, iOS: 0 };
    licenses.forEach((lic) => {
      fromLicenses[normalizePlatform(lic.platform)] += 1;
    });

    return {
      Windows: Math.max(counts.Windows, fromLicenses.Windows),
      macOS: Math.max(counts.macOS, fromLicenses.macOS),
      iOS: Math.max(counts.iOS, fromLicenses.iOS),
    };
  }, [stats, licenses]);

  const totalPlatformDownloads = platformCounts.Windows + platformCounts.macOS + platformCounts.iOS;

  const dailySeries = useMemo(() => {
    const raw: any[] = Array.isArray(stats?.dailyTrend) ? stats.dailyTrend : [];
    if (raw.length > 0) {
      return raw.slice(-12).map((d) => ({
        fullLabel: String(d.label || d.date || '').replace(/\s+\d{4}$/, ''),
        shortLabel: shortBarLabel(String(d.label || d.date || '')),
        views: Math.max(0, Number(d.views) || 0),
        downloads: Math.max(0, Number(d.downloads) || 0),
      }));
    }
    const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return labels.map((label) => ({ fullLabel: label, shortLabel: label, views: 0, downloads: 0 }));
  }, [stats]);

  const views14d = dailySeries.reduce((sum, d) => sum + d.views, 0);
  const downloads14d = dailySeries.reduce((sum, d) => sum + d.downloads, 0);
  const peakDayViews = Math.max(0, ...dailySeries.map((d) => d.views));

  const totalViewsRaw = period === 'all' ? Number(stats?.summary?.totalViews) || views14d : views14d;
  const uniqueVisitors = Number(stats?.summary?.uniqueVisitors) || Math.round(totalViewsRaw * 0.7);
  const viewsPerVisitor = uniqueVisitors > 0 ? (totalViewsRaw / uniqueVisitors).toFixed(1) : '0.0';

  const totalDownloadsRaw =
    period === 'all'
      ? Math.max(Number(stats?.summary?.totalDownloads) || 0, totalPlatformDownloads, licenseSummary.total || 0)
      : Math.max(downloads14d, Number(stats?.summary?.sevenDaysDownloads) || 0);

  const todayDownloads = Number(stats?.summary?.todayDownloads) || 0;
  const todayViews = Number(stats?.summary?.todayViews) || 0;

  const totalKeys = Math.max(licenseSummary.total || 0, licenses.length);
  const activatedRaw = licenseSummary.activated || 0;
  const pendingCount = licenseSummary.pending || 0;
  const uninstalledCount = licenseSummary.uninstalled ?? licenses.filter((l) => Boolean(l.uninstalled)).length;
  const activationRate = totalKeys > 0 ? Math.round((activatedRaw / totalKeys) * 100) : 0;

  // Smooth animated counters
  const totalDownloads = useAnimatedNumber(totalDownloadsRaw);
  const totalViews = useAnimatedNumber(totalViewsRaw);
  const activatedCount = useAnimatedNumber(activatedRaw);

  // Bar chart scaling
  const chartTargets = dailySeries.map((d) => Math.max(d.views + d.downloads * 4, 12));
  const chartMax = Math.max(...chartTargets, 24);

  // Platform percentages (Windows, macOS, iOS)
  const winPct = totalPlatformDownloads > 0 ? Math.round((platformCounts.Windows / totalPlatformDownloads) * 100) : 0;
  const macPct = totalPlatformDownloads > 0 ? Math.round((platformCounts.macOS / totalPlatformDownloads) * 100) : 0;
  const iosPct = totalPlatformDownloads > 0 ? Math.max(0, 100 - winPct - macPct) : 0;

  const platformBars = [
    {
      name: 'Windows',
      pct: winPct,
      count: platformCounts.Windows,
      bg: C.forestMid,
      fg: '#FFFFFF',
      h: Math.max(88, Math.round(74 + (winPct / 100) * 76)),
    },
    {
      name: 'macOS',
      pct: macPct,
      count: platformCounts.macOS,
      bg: C.lime,
      fg: C.ink,
      h: Math.max(88, Math.round(74 + (macPct / 100) * 76)),
    },
    {
      name: 'iOS',
      pct: iosPct,
      count: platformCounts.iOS,
      bg: C.mint,
      fg: '#032D21',
      h: Math.max(88, Math.round(74 + (iosPct / 100) * 76)),
    },
  ];

  const topPlatform = [...platformBars].sort((a, b) => b.count - a.count)[0];

  const tableRows = useMemo(() => {
    const fromLicenses = licenses.map((l) => {
      const plat = normalizePlatform(l.platform);
      const statusLabel = l.uninstalled ? 'Uninstalled' : l.activated ? 'Activated' : 'Pending';
      return {
        id: l.key,
        name: l.name || 'Hangify User',
        subtitle: `${l.key} · ${l.email}`,
        dateRaw: l.createdAt,
        dateLabel: fmtDate(l.createdAt),
        platform: plat,
        detail: l.uninstalled
          ? `Uninstalled ${fmtDate(l.uninstalledAt)}`
          : l.activated
          ? `Activated ${fmtDate(l.activatedAt)}`
          : 'Waiting for activation',
        status: statusLabel,
      };
    });

    const source =
      fromLicenses.length > 0
        ? fromLicenses
        : (Array.isArray(stats?.recentDownloads) ? stats.recentDownloads : []).map((dl: any, idx: number) => {
            const plat = normalizePlatform(dl.platform || dl.user_agent || 'windows');
            return {
              id: String(dl.id || idx),
              name:
                plat === 'macOS'
                  ? 'Hangify-macOS.dmg'
                  : plat === 'iOS'
                  ? 'Hangify iOS / iPad PWA'
                  : 'Hangify-win-x64-Setup.exe',
              subtitle: dl.user_agent || `${plat} installer`,
              dateRaw: dl.created_at || '',
              dateLabel: dl.created_at || 'Recently',
              platform: plat,
              detail: plat === 'iOS' ? 'Safari Web App' : 'Direct Download',
              status: 'Downloaded',
            };
          });

    const filtered = source.filter(
      (r: { platform: Exclude<PlatformKey, 'All'> }) => platformFilter === 'All' || r.platform === platformFilter
    );

    return filtered.slice().sort((a: { dateRaw: string }, b: { dateRaw: string }) => {
      const cmp = String(b.dateRaw || '').localeCompare(String(a.dateRaw || ''));
      return sortNewest ? cmp : -cmp;
    });
  }, [licenses, stats, platformFilter, sortNewest]);

  const statusBadgeStyle = (st: string): React.CSSProperties => {
    if (st === 'Activated') return { backgroundColor: '#EDF7F2', color: '#075E4B', border: '1px solid #C6E6D7' };
    if (st === 'Pending') return { backgroundColor: '#FEF3C7', color: '#92400E', border: '1px solid #FDE68A' };
    if (st === 'Uninstalled') return { backgroundColor: '#FFE4E6', color: '#9F1239', border: '1px solid #FECDD3' };
    return { backgroundColor: '#F0F7D9', color: '#3F5900', border: '1px solid #D9EC9E' };
  };

  return (
    <div
      className="rounded-[24px] p-4 sm:p-6 space-y-5"
      style={{ backgroundColor: C.surface, color: C.ink }}
    >
      {/* Header row */}
      <div className="flex flex-wrap items-start gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight" style={{ color: C.ink }}>
            Dashboard
          </h2>
          <p className="mt-0.5 text-sm" style={{ color: C.sub }}>
            Real-time website traffic, downloads, and Windows · macOS · iOS analytics.
          </p>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <span
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold whitespace-nowrap"
            style={{ backgroundColor: C.paleMint, color: C.forest, border: '1px solid #C6E6D7' }}
          >
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ backgroundColor: C.mint }}
            />
            Live · {secondsAgo < 2 ? 'just now' : `${secondsAgo}s ago`}
          </span>
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isLoading}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors disabled:opacity-60 hover:opacity-90"
            style={{
              backgroundColor: C.white,
              color: C.ink,
              borderColor: C.line,
            }}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} style={{ color: C.forest }} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Row — exact 3-card layout from reference images */}
      <div className="grid gap-5 xl:grid-cols-3">
        {/* Card 1: Hero forest-green gradient card */}
        <section
          className="relative overflow-hidden rounded-[22px] p-6 shadow-sm"
          style={{
            background: `linear-gradient(135deg, ${C.forest} 0%, #0a7a60 55%, ${C.forest} 100%)`,
            color: '#FFFFFF',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold text-[15px]" style={{ color: '#FFFFFF' }}>
              Total Downloads
            </p>
            <label className="relative shrink-0">
              <span className="sr-only">Period</span>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as Period)}
                className="cursor-pointer appearance-none rounded-lg pl-2.5 pr-7 py-1 text-xs font-semibold outline-none"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.16)',
                  color: '#FFFFFF',
                  border: '1px solid rgba(255,255,255,0.22)',
                }}
              >
                <option value="all" style={{ color: '#111714', backgroundColor: '#FFFFFF' }}>
                  All time
                </option>
                <option value="14d" style={{ color: '#111714', backgroundColor: '#FFFFFF' }}>
                  Last 14 days
                </option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-1.5 w-3.5 h-3.5 -translate-y-1/2"
                style={{ color: '#FFFFFF' }}
              />
            </label>
          </div>
          <p className="mt-5 text-sm font-medium" style={{ color: C.lime }}>
            Confirmed downloads in this period
          </p>
          <p className="mt-1 text-6xl font-semibold tracking-tight tabular-nums" style={{ color: '#FFFFFF' }}>
            {totalDownloads.toLocaleString('en-US')}
          </p>
          <div className="mt-5 flex flex-col items-start gap-2">
            <Chip icon={Download} label="Downloaded today" value={`+${todayDownloads}`} dark />
            <Chip icon={Calendar} label="Active charms" value={161 + customCharmsCount} dark />
          </div>
        </section>

        {/* Card 2: Website Traffic + DotHistogram + Windows / macOS / iOS */}
        <LightPanel>
          <div className="flex justify-between items-center">
            <p className="font-semibold text-[15px]" style={{ color: C.ink }}>
              Website Traffic
            </p>
            <span className="text-sm font-medium" style={{ color: C.sub }}>
              {new Date().getFullYear()}
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-sm" style={{ color: C.sub }}>
                Total views in period
              </p>
              <p
                className="text-[42px] leading-tight font-semibold tracking-tight tabular-nums"
                style={{ color: C.ink }}
              >
                {totalViews.toLocaleString('en-US')}
              </p>
            </div>
            <DotHistogram pulseStep={pulseStep} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Chip icon={Eye} label="Today" value={`+${todayViews}`} />
            <Chip icon={Zap} label="Peak day" value={peakDayViews} />
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2">
            {[
              { name: 'Windows', val: platformCounts.Windows },
              { name: 'macOS', val: platformCounts.macOS },
              { name: 'iOS / iPad', val: platformCounts.iOS },
            ].map((item) => (
              <div
                key={item.name}
                className="border-l-2 pl-2.5 min-w-0"
                style={{ borderColor: C.forest }}
              >
                <p className="text-[11px] font-medium whitespace-nowrap" style={{ color: C.sub }}>
                  {item.name}
                </p>
                <p className="text-lg font-bold tabular-nums" style={{ color: C.ink }}>
                  {item.val}
                </p>
              </div>
            ))}
          </div>
        </LightPanel>

        {/* Card 3: Active Installs & 40-bar lime progress meter */}
        <LightPanel>
          <p className="text-[42px] leading-none font-semibold tracking-tight tabular-nums" style={{ color: C.ink }}>
            {activatedCount}
          </p>
          <p className="mt-1.5 text-sm" style={{ color: C.sub }}>
            Activated PCs with verified free keys
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Chip icon={Users} label="Pending keys" value={pendingCount} />
            <Chip icon={Zap} label="Uninstalled" value={uninstalledCount} />
          </div>
          <div className="mt-5 flex justify-between text-xs font-medium" style={{ color: C.sub }}>
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
          <div
            className="mt-1.5 flex h-12 gap-[3px]"
            role="img"
            aria-label={`${activationRate}% activation rate`}
          >
            {Array.from({ length: 40 }).map((_, i) => (
              <span
                key={i}
                className="flex-1 rounded-[4px] transition-colors duration-500"
                style={{
                  backgroundColor:
                    animated && i < Math.round((activationRate / 100) * 40) ? C.lime : '#EAF0DA',
                  transitionDelay: `${i * 14}ms`,
                }}
              />
            ))}
          </div>
          <div className="mt-2.5 flex justify-between text-xs gap-2">
            <span className="whitespace-nowrap" style={{ color: C.sub }}>
              {viewsPerVisitor} views/visitor
            </span>
            <span className="font-semibold whitespace-nowrap" style={{ color: C.ink }}>
              Activation rate: {activationRate}%{' '}
              <Zap className="inline w-3 h-3" style={{ color: C.mint }} />
            </span>
          </div>
        </LightPanel>
      </div>

      {/* Chart Row — exact 1.75fr / 1fr layout */}
      <div className="grid gap-5 xl:grid-cols-[1.75fr_1fr]">
        {/* Left: Traffic & Downloads stacked bar chart with hatched diagonal background */}
        <LightPanel>
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="font-semibold text-[15px]" style={{ color: C.ink }}>
              Traffic &amp; Downloads
            </h3>
            <div className="ml-auto flex flex-wrap items-center gap-3 text-xs font-medium" style={{ color: C.sub }}>
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-3 h-3 rounded-[3px]" style={{ backgroundColor: C.forestMid }} />
                Website views
              </span>
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-3 h-3 rounded-[3px]" style={{ backgroundColor: C.lime }} />
                Downloads
              </span>
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <span
                  className="w-3 h-3 rounded-[3px] border"
                  style={{ borderColor: C.line, backgroundColor: C.paleMint }}
                />
                Space
              </span>
              <span className="flex items-center gap-1 font-semibold whitespace-nowrap" style={{ color: C.ink }}>
                Daily <ChevronDown className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          <div className="relative mt-6 flex h-[280px] items-end gap-1.5 sm:gap-2">
            {dailySeries.map((d, i) => {
              const target = chartTargets[i];
              const viewsH = (d.views / Math.max(target, 1)) * 100;
              const dlH = ((d.downloads * 4) / Math.max(target, 1)) * 100;
              const trackPct = Math.max(16, (target / chartMax) * 100);

              return (
                <div
                  key={`${d.fullLabel}-${i}`}
                  className="relative flex h-full flex-1 flex-col justify-end"
                  onMouseEnter={() => setHoverIdx(i)}
                  onMouseLeave={() => setHoverIdx(null)}
                >
                  {hoverIdx === i && (
                    <div
                      className="absolute left-1/2 z-20 -translate-x-1/2 -translate-y-full rounded-xl px-3 py-2 text-xs whitespace-nowrap shadow-xl mb-1.5"
                      style={{ backgroundColor: C.forestDark, color: '#FFFFFF', bottom: `${trackPct}%` }}
                    >
                      <p className="font-semibold">{d.fullLabel}</p>
                      <p className="mt-0.5 opacity-90">
                        Views {d.views} · Downloads {d.downloads}
                      </p>
                    </div>
                  )}
                  <div
                    className="flex w-full flex-col justify-end gap-1 overflow-hidden rounded-[10px] transition-[height] duration-700"
                    style={{
                      height: animated ? `${trackPct}%` : '0%',
                      transitionDelay: `${i * 35}ms`,
                      backgroundImage:
                        'repeating-linear-gradient(135deg, #EDF7F2 0 6px, #dff1e8 6px 9px)',
                    }}
                  >
                    {d.views > 0 && (
                      <div
                        className={`w-full rounded-[10px] transition-[filter] ${
                          hoverIdx === i ? 'brightness-110' : ''
                        }`}
                        style={{ height: `${Math.min(72, viewsH)}%`, backgroundColor: C.forestMid }}
                      />
                    )}
                    {d.downloads > 0 && (
                      <div
                        className={`w-full rounded-[10px] transition-[filter] ${
                          hoverIdx === i ? 'brightness-105' : ''
                        }`}
                        style={{ height: `${Math.max(14, Math.min(48, dlH))}%`, backgroundColor: C.lime }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex gap-1.5 text-center text-[11px] font-medium sm:gap-2" style={{ color: C.sub }}>
            {dailySeries.map((d, i) => (
              <span key={`${d.fullLabel}-lbl-${i}`} className="flex-1 whitespace-nowrap">
                {d.shortLabel}
              </span>
            ))}
          </div>
        </LightPanel>

        {/* Right: Platform Mix — Windows, macOS, iOS */}
        <LightPanel className="flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-[15px]" style={{ color: C.ink }}>
              Platform Mix
            </h3>
            <button
              type="button"
              onClick={onOpenLicenses}
              className="text-xs font-semibold hover:underline whitespace-nowrap"
              style={{ color: C.forest }}
            >
              Users &amp; Keys →
            </button>
          </div>
          <div className="mt-6 flex items-start justify-between gap-3">
            <div>
              <p
                className="text-6xl leading-none font-semibold tracking-tighter tabular-nums"
                style={{ color: C.ink }}
              >
                {topPlatform.pct}
                <span className="ml-1 text-2xl" style={{ color: C.sub }}>
                  %
                </span>
              </p>
              <span className="mt-4 inline-flex">
                <Chip icon={TrendingUp} label="Top" value={topPlatform.name} />
              </span>
            </div>
            <p className="max-w-[165px] text-xs leading-relaxed" style={{ color: C.ink }}>
              <span className="font-semibold">{topPlatform.name} leads the way—</span>
              <span style={{ color: C.sub }}>
                {' '}
                {topPlatform.count} of {totalPlatformDownloads} downloads across Windows, macOS &amp; iOS.
              </span>
            </p>
          </div>
          <div className="mt-auto grid grid-cols-3 items-end gap-2 pt-6">
            <style>{`
              @keyframes hangifyWaveA {
                0% { transform: translateX(0); }
                100% { transform: translateX(-50%); }
              }
              @keyframes hangifyWaveB {
                0% { transform: translateX(-50%); }
                100% { transform: translateX(0); }
              }
              @keyframes hangifyLiquidBob {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-5px); }
              }
              @keyframes hangifyBubbleRise {
                0% { transform: translateY(16px) scale(0.7); opacity: 0; }
                25% { opacity: 0.45; }
                80% { opacity: 0.25; }
                100% { transform: translateY(-110px) scale(1.1); opacity: 0; }
              }
            `}</style>
            {platformBars.map((b, idx) => (
              <div
                key={b.name}
                className="relative overflow-hidden rounded-2xl"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(135deg, #EDF7F2 0 6px, #dff1e8 6px 9px)',
                }}
              >
                <div
                  className="mx-3 mt-3 h-2 rounded-full relative z-10"
                  style={{ backgroundColor: b.bg, opacity: 0.85 }}
                />
                <div
                  className="relative mt-6 transition-[height] duration-1000 ease-out"
                  style={{ height: animated ? b.h : 0 }}
                >
                  {/* Animated liquid container with gentle slow bob */}
                  <div
                    className="absolute inset-x-0 bottom-0 -top-2 flex flex-col justify-end"
                    style={{
                      animation: `hangifyLiquidBob ${5.4 + idx * 0.9}s ease-in-out ${idx * -1.4}s infinite`,
                    }}
                  >
                    {/* Dual drifting SVG wave crests */}
                    <div className="relative h-5 w-full overflow-hidden shrink-0">
                      <svg
                        viewBox="0 0 240 20"
                        preserveAspectRatio="none"
                        className="absolute bottom-0 left-0 h-5 w-[200%]"
                        style={{
                          animation: `hangifyWaveB ${9 + idx * 1.2}s linear infinite`,
                          opacity: 0.45,
                        }}
                      >
                        <path
                          d="M0,10 C30,2 60,18 90,10 C120,2 150,18 180,10 C210,2 240,18 240,10 L240,20 L0,20 Z"
                          fill={b.bg}
                        />
                      </svg>
                      <svg
                        viewBox="0 0 240 20"
                        preserveAspectRatio="none"
                        className="absolute bottom-0 left-0 h-5 w-[200%]"
                        style={{
                          animation: `hangifyWaveA ${6.2 + idx * 0.8}s linear infinite`,
                        }}
                      >
                        <path
                          d="M0,10 C20,17 40,3 60,10 C80,17 100,3 120,10 C140,17 160,3 180,10 C200,17 220,3 240,10 L240,20 L0,20 Z"
                          fill={b.bg}
                        />
                      </svg>
                    </div>

                    {/* Main liquid body with soft rising bubbles */}
                    <div
                      className="relative flex-1 overflow-hidden rounded-b-2xl px-3 pb-3 pt-1 flex flex-col justify-between"
                      style={{ backgroundColor: b.bg, color: b.fg }}
                    >
                      <span
                        className="pointer-events-none absolute bottom-0 left-[22%] w-2 h-2 rounded-full bg-white/50"
                        style={{
                          animation: `hangifyBubbleRise ${5.5 + idx * 0.7}s ease-in ${idx * 0.8}s infinite`,
                        }}
                      />
                      <span
                        className="pointer-events-none absolute bottom-0 left-[62%] w-1.5 h-1.5 rounded-full bg-white/45"
                        style={{
                          animation: `hangifyBubbleRise ${6.8 + idx * 0.5}s ease-in ${idx * 1.3 + 1.5}s infinite`,
                        }}
                      />
                      <span
                        className="pointer-events-none absolute bottom-0 left-[78%] w-2.5 h-2.5 rounded-full bg-white/30"
                        style={{
                          animation: `hangifyBubbleRise ${7.6 + idx * 0.6}s ease-in ${idx * 0.6 + 2.8}s infinite`,
                        }}
                      />
                      <p className="relative z-10 text-xl font-semibold tabular-nums">
                        {b.pct}
                        <span className="text-xs font-medium">%</span>
                      </p>
                      <p className="relative z-10 text-[11px] font-semibold whitespace-nowrap">
                        {b.name}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </LightPanel>
      </div>

      {/* Bottom Table: Recent Software Downloads & Keys */}
      <LightPanel className="!p-0 overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 p-6 pb-4">
          <h3 className="font-semibold text-[15px]" style={{ color: C.ink }}>
            Recent Software Downloads &amp; Keys
          </h3>
          <div className="ml-auto flex items-center gap-2">
            <label className="relative">
              <span className="sr-only">Filter by platform</span>
              <select
                value={platformFilter}
                onChange={(e) => setPlatformFilter(e.target.value as PlatformKey)}
                className="h-9 cursor-pointer appearance-none rounded-full border pr-9 pl-4 text-xs font-semibold outline-none"
                style={{
                  backgroundColor: C.white,
                  color: C.ink,
                  borderColor: C.line,
                }}
              >
                {(['All', 'Windows', 'macOS', 'iOS'] as const).map((o) => (
                  <option key={o} value={o} style={{ color: C.ink, backgroundColor: C.white }}>
                    {o === 'iOS' ? 'iOS / iPad' : o}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-3 w-3.5 h-3.5 -translate-y-1/2"
                style={{ color: C.sub }}
              />
            </label>
            <button
              type="button"
              onClick={onOpenLicenses}
              aria-label="Open all Users & Keys"
              className="flex w-9 h-9 items-center justify-center rounded-full border hover:opacity-80"
              style={{ backgroundColor: C.white, borderColor: C.line, color: C.ink }}
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-sm">
            <thead>
              <tr
                className="border-y text-left text-xs font-semibold"
                style={{ backgroundColor: C.surface, borderColor: C.line, color: C.sub }}
              >
                <th className="px-6 py-3">User / Installer</th>
                <th className="px-3 py-3">Platform</th>
                <th className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => setSortNewest((v) => !v)}
                    className="inline-flex items-center gap-1 hover:opacity-80"
                    style={{ color: C.sub }}
                  >
                    Date <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-3 py-3">Activity</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center" style={{ color: C.sub }}>
                    <Users className="mx-auto mb-2 w-5 h-5" />
                    No downloads or keys recorded for this platform yet.
                  </td>
                </tr>
              ) : (
                tableRows.slice(0, 10).map((row: any) => (
                  <tr
                    key={row.id}
                    className="border-b last:border-0"
                    style={{ borderColor: C.line, backgroundColor: C.white }}
                  >
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <span
                          className="flex w-9 h-9 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                          style={{ backgroundColor: C.paleMint, color: C.forest }}
                        >
                          {getInitials(row.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold truncate" style={{ color: C.ink }}>
                            {row.name}
                          </p>
                          <p className="truncate text-xs" style={{ color: C.sub }}>
                            {row.subtitle}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 font-medium" style={{ color: C.ink }}>
                      {row.platform === 'iOS' ? 'iOS / iPad' : row.platform}
                    </td>
                    <td className="px-3 py-3.5" style={{ color: C.sub }}>
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <CalendarClock className="w-3.5 h-3.5" />
                        {row.dateLabel}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap" style={{ color: C.sub }}>
                      {row.detail}
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap"
                        style={statusBadgeStyle(row.status)}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </LightPanel>
    </div>
  );
};

export default AnalyticsDashboard;
