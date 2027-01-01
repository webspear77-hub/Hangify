import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Calendar,
  CalendarClock,
  ChevronDown,
  Download,
  Eye,
  Laptop,
  Monitor,
  RefreshCw,
  SlidersHorizontal,
  Smartphone,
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
  sub: '#7C8188',
  line: '#E9EDEA',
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

function Panel({ className = '', children }: { className?: string; children: React.ReactNode }) {
  return (
    <section className={`rounded-[22px] border border-[#E9EDEA] bg-white p-6 ${className}`}>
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
      className={`inline-flex h-8 items-center gap-2 rounded-full px-3 text-[13px] font-medium ${
        dark ? 'bg-white/10 text-white' : 'bg-[#F6F7F5] text-[#111714]'
      }`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
      <span className={dark ? 'text-[#AFE32C] font-semibold' : 'text-[#22C99B] font-semibold'}>
        {value}
      </span>
    </span>
  );
}

function DotHistogram() {
  const cols = [1, 1, 1, 2, 3, 5, 4, 2, 1, 1, 1];
  return (
    <div className="flex items-end gap-1 shrink-0" aria-hidden="true">
      {cols.map((h, i) => (
        <div key={i} className="flex flex-col-reverse gap-1">
          {Array.from({ length: h }).map((_, j) => (
            <span
              key={j}
              className="w-2.5 h-2.5 rounded-[3px]"
              style={{
                background:
                  j === 0
                    ? i > 2 && i < 8
                      ? C.mint
                      : '#cfd6d1'
                    : i > 3 && i < 7
                    ? '#9ee7cf'
                    : '#d9f3e9',
                opacity: j === 0 && (i < 3 || i > 7) ? 0.6 : 1,
              }}
            />
          ))}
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

  useEffect(() => {
    const id = window.setTimeout(() => setAnimated(true), 80);
    return () => window.clearTimeout(id);
  }, []);

  // Build real platform counts from BOTH analytics.php stats.platforms AND license keys
  const platformCounts = useMemo(() => {
    const counts = { Windows: 0, macOS: 0, iOS: 0 };

    if (stats?.platforms && typeof stats.platforms === 'object') {
      Object.entries(stats.platforms).forEach(([k, v]) => {
        const n = Number(v) || 0;
        counts[normalizePlatform(k)] += n;
      });
    }

    const fromLicenses = { Windows: 0, macOS: 0, iOS: 0 };
    licenses.forEach((lic) => {
      fromLicenses[normalizePlatform(lic.platform)] += 1;
    });

    // Use whichever source has higher real coverage per platform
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
        label: String(d.label || d.date || '').replace(/\s+\d{4}$/, ''),
        views: Math.max(0, Number(d.views) || 0),
        downloads: Math.max(0, Number(d.downloads) || 0),
      }));
    }
    const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return labels.map((label) => ({ label, views: 0, downloads: 0 }));
  }, [stats]);

  const views14d = dailySeries.reduce((sum, d) => sum + d.views, 0);
  const downloads14d = dailySeries.reduce((sum, d) => sum + d.downloads, 0);
  const peakDayViews = Math.max(0, ...dailySeries.map((d) => d.views));

  const totalViews =
    period === 'all' ? Number(stats?.summary?.totalViews) || views14d : views14d;
  const uniqueVisitors = Number(stats?.summary?.uniqueVisitors) || Math.round(totalViews * 0.7);
  const viewsPerVisitor =
    uniqueVisitors > 0 ? (totalViews / uniqueVisitors).toFixed(1) : '0.0';

  const totalDownloads =
    period === 'all'
      ? Math.max(
          Number(stats?.summary?.totalDownloads) || 0,
          totalPlatformDownloads,
          licenseSummary.total || 0
        )
      : Math.max(downloads14d, Number(stats?.summary?.sevenDaysDownloads) || 0);

  const todayDownloads = Number(stats?.summary?.todayDownloads) || 0;
  const todayViews = Number(stats?.summary?.todayViews) || 0;

  // Activation / license stats
  const totalKeys = Math.max(licenseSummary.total || 0, licenses.length);
  const activatedCount = licenseSummary.activated || 0;
  const pendingCount = licenseSummary.pending || 0;
  const uninstalledCount =
    licenseSummary.uninstalled ?? licenses.filter((l) => Boolean(l.uninstalled)).length;
  const activationRate = totalKeys > 0 ? Math.round((activatedCount / totalKeys) * 100) : 0;

  // Bar chart scaling
  const chartTargets = dailySeries.map((d) => {
    const scaledDl = d.downloads * 4;
    const base = d.views + scaledDl;
    return Math.max(base, 12);
  });
  const chartMax = Math.max(...chartTargets, 24);

  // Platform percentages (Windows, macOS, iOS)
  const winPct =
    totalPlatformDownloads > 0
      ? Math.round((platformCounts.Windows / totalPlatformDownloads) * 100)
      : 0;
  const macPct =
    totalPlatformDownloads > 0
      ? Math.round((platformCounts.macOS / totalPlatformDownloads) * 100)
      : 0;
  const iosPct =
    totalPlatformDownloads > 0 ? Math.max(0, 100 - winPct - macPct) : 0;

  const platformBars = [
    {
      name: 'Windows',
      pct: winPct,
      count: platformCounts.Windows,
      bg: C.forestMid,
      fg: '#ffffff',
      h: Math.max(82, Math.round(70 + (winPct / 100) * 80)),
      icon: Monitor,
    },
    {
      name: 'macOS',
      pct: macPct,
      count: platformCounts.macOS,
      bg: C.lime,
      fg: C.ink,
      h: Math.max(82, Math.round(70 + (macPct / 100) * 80)),
      icon: Laptop,
    },
    {
      name: 'iOS / iPad',
      pct: iosPct,
      count: platformCounts.iOS,
      bg: C.mint,
      fg: '#ffffff',
      h: Math.max(82, Math.round(70 + (iosPct / 100) * 80)),
      icon: Smartphone,
    },
  ];

  const topPlatform = [...platformBars].sort((a, b) => b.count - a.count)[0];

  // Unified recent rows (prefer real licenses, fall back to recentDownloads)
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
        : (Array.isArray(stats?.recentDownloads) ? stats.recentDownloads : []).map(
            (dl: any, idx: number) => {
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
            }
          );

    const filtered = source.filter(
      (r: { platform: Exclude<PlatformKey, 'All'> }) =>
        platformFilter === 'All' || r.platform === platformFilter
    );

    return filtered.slice().sort((a: { dateRaw: string }, b: { dateRaw: string }) => {
      const cmp = String(b.dateRaw || '').localeCompare(String(a.dateRaw || ''));
      return sortNewest ? cmp : -cmp;
    });
  }, [licenses, stats, platformFilter, sortNewest]);

  const statusBadgeClass = (st: string) => {
    if (st === 'Activated') return 'bg-[#EDF7F2] text-[#075E4B]';
    if (st === 'Pending') return 'bg-amber-50 text-amber-700';
    if (st === 'Uninstalled') return 'bg-rose-50 text-rose-700';
    return 'bg-[#F0F7D9] text-[#4d6b00]';
  };

  return (
    <div className="rounded-[24px] bg-[#F6F7F5] text-[#111714] p-4 sm:p-6 space-y-5">
      {/* Header row */}
      <div className="flex flex-wrap items-start gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#111714]">Dashboard</h2>
          <p className="mt-0.5 text-sm text-[#7C8188]">
            Track website traffic, software downloads, and Windows · macOS · iOS performance.
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#EDF7F2] px-3 text-sm font-medium text-[#075E4B]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#22C99B] animate-pulse" />
            Live
          </span>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E9EDEA] bg-white px-3.5 text-sm font-medium text-[#111714] hover:bg-[#EDF7F2] transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Row — exact 3-card layout from reference images */}
      <div className="grid gap-5 xl:grid-cols-3">
        {/* Card 1: Hero forest-green gradient card */}
        <section
          className="relative overflow-hidden rounded-[22px] p-6 text-white"
          style={{
            background: `linear-gradient(135deg, ${C.forest} 0%, #0a7a60 55%, ${C.forest} 100%)`,
          }}
        >
          <div className="flex items-start justify-between">
            <p className="font-semibold">Total Downloads</p>
            <label className="relative">
              <span className="sr-only">Period</span>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as Period)}
                className="cursor-pointer appearance-none bg-transparent pr-6 text-sm font-medium outline-none [&>option]:text-black"
              >
                <option value="all">All time</option>
                <option value="14d">Last 14 days</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-0 w-4 h-4 -translate-y-1/2" />
            </label>
          </div>
          <p className="mt-5 text-sm text-[#AFE32C]">Confirmed downloads in this period</p>
          <p className="mt-1 text-6xl font-semibold tracking-tight tabular-nums">
            {totalDownloads.toLocaleString('en-US')}
          </p>
          <div className="mt-5 flex flex-col items-start gap-2">
            <Chip icon={Download} label="Downloaded today" value={`+${todayDownloads}`} dark />
            <Chip icon={Calendar} label="Active charms" value={161 + customCharmsCount} dark />
          </div>
        </section>

        {/* Card 2: Website Traffic + DotHistogram + Windows/macOS/iOS breakdown */}
        <Panel>
          <div className="flex justify-between">
            <p className="font-medium">Website Traffic</p>
            <span className="text-sm font-medium">{new Date().getFullYear()}</span>
          </div>
          <div className="mt-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-sm text-[#7C8188]">Total views in period</p>
              <p className="text-[42px] leading-tight font-semibold tracking-tight tabular-nums">
                {totalViews.toLocaleString('en-US')}
              </p>
            </div>
            <DotHistogram />
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <Chip icon={Eye} label="Today" value={`+${todayViews}`} />
            <Chip icon={Zap} label="Peak day" value={peakDayViews} />
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {[
              { name: 'Windows', val: platformCounts.Windows },
              { name: 'macOS', val: platformCounts.macOS },
              { name: 'iOS / iPad', val: platformCounts.iOS },
            ].map((item) => (
              <div key={item.name} className="border-l-2 border-[#075E4B] pl-3">
                <p className="truncate text-xs text-[#7C8188]">{item.name}</p>
                <p className="text-lg font-semibold tabular-nums">{item.val}</p>
              </div>
            ))}
          </div>
        </Panel>

        {/* Card 3: Active Installs & 40-bar lime progress meter */}
        <Panel>
          <p className="text-[42px] leading-none font-semibold tracking-tight tabular-nums">
            {activatedCount}
          </p>
          <p className="mt-1 text-sm text-[#7C8188]">Activated PCs with verified free keys</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Chip icon={Users} label="Pending keys" value={pendingCount} />
            <Chip icon={Zap} label="Uninstalled" value={uninstalledCount} />
          </div>
          <div className="mt-5 flex justify-between text-xs text-[#7C8188]">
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
                  background:
                    animated && i < Math.round((activationRate / 100) * 40)
                      ? C.lime
                      : '#EEF3DD',
                  transitionDelay: `${i * 14}ms`,
                }}
              />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs">
            <span className="text-[#7C8188]">
              {viewsPerVisitor} views/visitor
            </span>
            <span className="font-medium">
              Activation rate: {activationRate}%{' '}
              <Zap className="inline w-3 h-3 text-[#22C99B]" />
            </span>
          </div>
        </Panel>
      </div>

      {/* Chart Row — exact 1.75fr / 1fr layout from reference image 2 */}
      <div className="grid gap-5 xl:grid-cols-[1.75fr_1fr]">
        {/* Left: Traffic & Downloads stacked bar chart with hatched diagonal background */}
        <Panel>
          <div className="flex flex-wrap items-center gap-4">
            <h3 className="font-medium">Traffic &amp; Downloads</h3>
            <div className="ml-auto flex flex-wrap items-center gap-4 text-sm text-[#7C8188]">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-[3px]" style={{ background: C.forestMid }} />
                Website views
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-[3px]" style={{ background: C.lime }} />
                Downloads
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-[3px] border border-[#E9EDEA] bg-[#EDF7F2]" />
                Space
              </span>
              <span className="flex items-center gap-1 font-medium text-[#111714]">
                Daily <ChevronDown className="w-4 h-4" />
              </span>
            </div>
          </div>

          <div className="relative mt-6 flex h-[280px] items-end gap-1.5 sm:gap-2">
            {dailySeries.map((d, i) => {
              const target = chartTargets[i];
              const viewsH = (d.views / Math.max(target, 1)) * 100;
              const dlH = ((d.downloads * 4) / Math.max(target, 1)) * 100;
              const trackPct = Math.max(14, (target / chartMax) * 100);

              return (
                <div
                  key={`${d.label}-${i}`}
                  className="relative flex h-full flex-1 flex-col justify-end"
                  onMouseEnter={() => setHoverIdx(i)}
                  onMouseLeave={() => setHoverIdx(null)}
                >
                  {hoverIdx === i && (
                    <div
                      className="absolute left-1/2 z-10 -translate-x-1/2 -translate-y-full rounded-xl px-3 py-2 text-xs whitespace-nowrap text-white shadow-xl mb-1.5"
                      style={{ background: C.forestDark, bottom: `${trackPct}%` }}
                    >
                      <p className="font-semibold">{d.label}</p>
                      <p className="mt-0.5 text-white/80">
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
                        style={{ height: `${Math.min(72, viewsH)}%`, background: C.forestMid }}
                      />
                    )}
                    {d.downloads > 0 && (
                      <div
                        className={`w-full rounded-[10px] transition-[filter] ${
                          hoverIdx === i ? 'brightness-105' : ''
                        }`}
                        style={{ height: `${Math.max(12, Math.min(48, dlH))}%`, background: C.lime }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex gap-1.5 text-center text-xs text-[#7C8188] sm:gap-2">
            {dailySeries.map((d, i) => (
              <span key={`${d.label}-lbl-${i}`} className="flex-1 truncate">
                {d.label}
              </span>
            ))}
          </div>
        </Panel>

        {/* Right: Platform Mix — Windows, macOS, iOS / iPad */}
        <Panel className="flex flex-col">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">Platform Mix</h3>
            <button
              type="button"
              onClick={onOpenLicenses}
              className="text-sm font-medium text-[#111714] hover:underline"
            >
              Users &amp; Keys →
            </button>
          </div>
          <div className="mt-6 flex items-start justify-between gap-4">
            <div>
              <p className="text-7xl leading-none font-medium tracking-tighter tabular-nums">
                {topPlatform.pct}
                <span className="ml-1 text-3xl text-[#7C8188]">%</span>
              </p>
              <span className="mt-4 inline-flex">
                <Chip icon={TrendingUp} label="Top platform" value={topPlatform.name} />
              </span>
            </div>
            <p className="max-w-[180px] text-sm leading-relaxed">
              {topPlatform.name} leads the way—
              <span className="text-[#7C8188]">
                {' '}
                {topPlatform.count} of {totalPlatformDownloads} downloads across Windows, macOS &amp; iOS.
              </span>
            </p>
          </div>
          <div className="mt-auto grid grid-cols-3 items-end gap-2 pt-6">
            {platformBars.map((b) => (
              <div
                key={b.name}
                className="overflow-hidden rounded-2xl"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(135deg, #EDF7F2 0 6px, #dff1e8 6px 9px)',
                }}
              >
                <div
                  className="mx-3 mt-3 h-2 rounded-full"
                  style={{ background: b.bg, opacity: 0.85 }}
                />
                <div
                  className="mt-5 rounded-2xl p-3.5 transition-[height] duration-700 flex flex-col justify-between"
                  style={{
                    background: b.bg,
                    color: b.fg,
                    height: animated ? b.h : 0,
                  }}
                >
                  <p className="text-2xl font-medium tabular-nums">
                    {b.pct}
                    <span className="text-sm">%</span>
                  </p>
                  <p className="text-xs font-medium opacity-90 truncate">{b.name}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Bottom Table: Recent Downloads & Activations */}
      <Panel className="p-0 overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 p-6 pb-4">
          <h3 className="font-medium">Recent Software Downloads &amp; Keys</h3>
          <div className="ml-auto flex items-center gap-2">
            <label className="relative">
              <span className="sr-only">Filter by platform</span>
              <select
                value={platformFilter}
                onChange={(e) => setPlatformFilter(e.target.value as PlatformKey)}
                className="h-9 cursor-pointer appearance-none rounded-full border border-[#E9EDEA] bg-white pr-9 pl-4 text-sm outline-none"
              >
                {(['All', 'Windows', 'macOS', 'iOS'] as const).map((o) => (
                  <option key={o} value={o}>
                    {o === 'iOS' ? 'iOS / iPad' : o}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 w-4 h-4 -translate-y-1/2 text-[#7C8188]" />
            </label>
            <button
              type="button"
              onClick={onOpenLicenses}
              aria-label="Open all Users & Keys"
              className="flex w-9 h-9 items-center justify-center rounded-full border border-[#E9EDEA] hover:bg-[#F6F7F5]"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-sm">
            <thead>
              <tr className="border-y border-[#E9EDEA] bg-[#F6F7F5] text-left text-xs text-[#7C8188]">
                <th className="px-6 py-3 font-medium">User / Installer</th>
                <th className="px-3 py-3 font-medium">Platform</th>
                <th className="px-3 py-3 font-medium">
                  <button
                    type="button"
                    onClick={() => setSortNewest((v) => !v)}
                    className="inline-flex items-center gap-1 hover:text-[#111714]"
                  >
                    Date <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-3 py-3 font-medium">Activity</th>
                <th className="px-6 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-[#7C8188]">
                    <Users className="mx-auto mb-2 w-5 h-5" />
                    No downloads or keys recorded for this platform yet.
                  </td>
                </tr>
              ) : (
                tableRows.slice(0, 10).map((row: any) => (
                  <tr
                    key={row.id}
                    className="border-b border-[#E9EDEA] last:border-0 hover:bg-[#F6F7F5]/60"
                  >
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex w-9 h-9 shrink-0 items-center justify-center rounded-full bg-[#EDF7F2] text-xs font-bold text-[#075E4B]">
                          {getInitials(row.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="font-medium truncate">{row.name}</p>
                          <p className="truncate text-xs text-[#7C8188]">{row.subtitle}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 font-medium">{row.platform === 'iOS' ? 'iOS / iPad' : row.platform}</td>
                    <td className="px-3 py-3.5 text-[#7C8188]">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <CalendarClock className="w-3.5 h-3.5" />
                        {row.dateLabel}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-[#7C8188] whitespace-nowrap">{row.detail}</td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${statusBadgeClass(
                          row.status
                        )}`}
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
      </Panel>
    </div>
  );
};

export default AnalyticsDashboard;
