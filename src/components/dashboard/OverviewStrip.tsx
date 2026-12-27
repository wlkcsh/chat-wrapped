import { useState } from 'react';
import {
  formatDurationShort,
  formatHourLabel,
  formatMonthLabel,
  formatNumber,
  formatSharePct,
  formatShortDate,
} from '../../analytics/format';
import { useI18n } from '../../i18n/I18nContext';
import type { ChatReport } from '../../types/chat';
import { FALLBACK_COLOR, type ParticipantColor } from './participantPalette';

interface OverviewStripProps {
  report: ChatReport;
  colorMap: Map<string, ParticipantColor>;
  spotlightSender: string | null;
  onSpotlightChange: (sender: string | null) => void;
}

export function OverviewStrip({
  report,
  colorMap,
  spotlightSender,
  onSpotlightChange,
}: OverviewStripProps) {
  const { locale, t } = useI18n();
  const d = t.dashboard.overview;
  const n = t.dashboard.nav;
  const { meta, timing, participants } = report;

  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);

  const months = timing.monthlyTotals;
  const maxMonth = Math.max(1, ...months.map((m) => m.count));
  const chartW = 600;
  const chartH = 112;
  const padY = 10;

  const points = months.map((m, idx) => {
    const x = months.length > 1 ? (idx / (months.length - 1)) * chartW : chartW / 2;
    const y = chartH - padY - (m.count / maxMonth) * (chartH - padY * 2);
    return { x, y, month: m };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${chartH} L ${points[0].x.toFixed(1)} ${chartH} Z`
      : '';

  const activePoint = hoveredMonthIdx !== null ? points[hoveredMonthIdx] : null;
  const maxHour = Math.max(1, ...timing.hourlyTotals);

  return (
    <section
      id="dash-overview"
      aria-label={d.ariaLabel}
      className="grid scroll-mt-20 gap-4 lg:grid-cols-12"
    >
      <div className="bento-card flex flex-col justify-between p-5 sm:p-6 lg:col-span-8">
        <div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <p className="text-xs font-medium text-[var(--color-ink-muted)]">{d.totalMessages}</p>
              <p className="mt-1 font-display tabular-nums text-2xl font-extrabold tracking-tight text-[var(--color-ink)] sm:text-3xl">
                {formatNumber(meta.totalMessages, locale)}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                {d.wordsTotal(formatNumber(meta.totalWords, locale))}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[var(--color-ink-muted)]">{d.activeDays}</p>
              <p className="mt-1 font-display tabular-nums text-2xl font-extrabold tracking-tight text-[var(--color-ink)] sm:text-3xl">
                {formatNumber(meta.activeDays, locale)}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                {d.outOfSpan(formatNumber(meta.spanDays, locale))}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[var(--color-ink-muted)]">{d.longestStreak}</p>
              <p className="mt-1 font-display tabular-nums text-2xl font-extrabold tracking-tight text-[var(--color-ink)] sm:text-3xl">
                {d.daysUnit(timing.longestStreakDays)}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">{d.consecutiveDays}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-[var(--color-ink-muted)]">{n.peakLabel}</p>
              <p className="mt-1 font-display tabular-nums text-2xl font-extrabold tracking-tight text-[var(--color-accent)] sm:text-3xl">
                {formatHourLabel(timing.peakHour, locale)}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                {activePoint
                  ? `${formatMonthLabel(activePoint.month.monthKey, locale)} · ${formatNumber(activePoint.month.count, locale)}`
                  : t.dashboard.rhythm.monthlyHeading}
              </p>
            </div>
          </div>

          {points.length > 0 && (
            <div className="mt-6">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="h-28 w-full overflow-visible"
                preserveAspectRatio="none"
                role="img"
                aria-label={t.dashboard.rhythm.monthlyHeading}
                onMouseLeave={() => setHoveredMonthIdx(null)}
              >
                <defs>
                  <linearGradient id="cw-area-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" style={{ stopColor: 'var(--color-accent)', stopOpacity: 0.22 }} />
                    <stop offset="100%" style={{ stopColor: 'var(--color-accent)', stopOpacity: 0 }} />
                  </linearGradient>
                </defs>
                <path d={areaPath} fill="url(#cw-area-fill)" />
                <path
                  d={linePath}
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
                {points.map((p, idx) => (
                  <rect
                    key={p.month.monthKey}
                    x={p.x - chartW / Math.max(2, points.length * 2)}
                    y={0}
                    width={chartW / Math.max(1, points.length)}
                    height={chartH}
                    fill="transparent"
                    onMouseEnter={() => setHoveredMonthIdx(idx)}
                  />
                ))}
                {activePoint && (
                  <circle
                    cx={activePoint.x}
                    cy={activePoint.y}
                    r="5"
                    fill="var(--color-accent)"
                    stroke="var(--color-surface)"
                    strokeWidth="2"
                  />
                )}
              </svg>
              <div className="mt-1 flex justify-between text-[11px] text-[var(--color-ink-muted)]">
                <span>{formatMonthLabel(months[0].monthKey, locale)}</span>
                <span>{formatMonthLabel(months[months.length - 1].monthKey, locale)}</span>
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 border-t border-[var(--color-border)] pt-4">
          <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-[var(--color-surface-subtle)]">
            {participants.map((p) => {
              const color = colorMap.get(p.sender) ?? FALLBACK_COLOR;
              const dimmed = spotlightSender !== null && spotlightSender !== p.sender;
              return (
                <button
                  key={p.sender}
                  type="button"
                  title={`${p.sender}: ${formatSharePct(p.messages, p.sharePct)}`}
                  onClick={() => onSpotlightChange(spotlightSender === p.sender ? null : p.sender)}
                  className="h-full cursor-pointer transition-opacity duration-200"
                  style={{
                    width: `${Math.max(2, p.sharePct)}%`,
                    backgroundColor: color.solid,
                    opacity: dimmed ? 0.25 : 1,
                  }}
                />
              );
            })}
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <span className="font-medium text-[var(--color-ink-muted)]">{n.chatShare}:</span>
            {participants.slice(0, 6).map((p) => {
              const color = colorMap.get(p.sender) ?? FALLBACK_COLOR;
              const dimmed = spotlightSender !== null && spotlightSender !== p.sender;
              return (
                <button
                  key={p.sender}
                  type="button"
                  onClick={() => onSpotlightChange(spotlightSender === p.sender ? null : p.sender)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 transition-opacity duration-150 ${
                    dimmed ? 'opacity-40' : 'opacity-100'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: color.solid }}
                    aria-hidden="true"
                  />
                  <span className="font-semibold text-[var(--color-ink)]">{p.sender}</span>
                  <span className="tabular-nums text-[var(--color-ink-muted)]">
                    {formatSharePct(p.messages, p.sharePct)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
        <div className="bento-card flex flex-col justify-between p-5 sm:p-6">
          <div>
            <p className="text-xs font-medium text-[var(--color-ink-muted)]">{d.busiestDay}</p>
            <p className="mt-1 font-display tabular-nums text-3xl font-extrabold tracking-tight text-[var(--color-ink)]">
              {timing.busiestDay ? formatNumber(timing.busiestDay.count, locale) : '0'}
            </p>
            <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
              {timing.busiestDay ? timing.busiestDay.dateKey : d.noActivity}
            </p>
          </div>
          <div className="mt-4 border-t border-[var(--color-border)] pt-3.5">
            <p className="text-xs font-medium text-[var(--color-ink-muted)]">
              {t.dashboard.rhythm.longestSilence}
            </p>
            <p className="mt-0.5 font-display text-lg font-bold text-[var(--color-ink)]">
              {timing.longestDrought
                ? `${formatDurationShort(timing.longestDrought.durationMs, locale)} (${t.dashboard.rhythm.brokenBy(timing.longestDrought.brokenBy)})`
                : t.dashboard.rhythm.none}
            </p>
            {timing.longestDrought && (
              <p className="text-xs text-[var(--color-ink-muted)]">
                {formatShortDate(timing.longestDrought.startMs, locale)}
                {t.dashboard.rhythm.dateRangeConnector}
                {formatShortDate(timing.longestDrought.endMs, locale)}
              </p>
            )}
          </div>
        </div>

        <div className="bento-card flex flex-col justify-between p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-xs font-medium text-[var(--color-ink-muted)]">{n.hourlyCurve}</p>
            <span className="tabular-nums text-xs font-semibold text-[var(--color-accent)]">
              {formatHourLabel(timing.peakHour, locale)}
            </span>
          </div>
          <div className="mt-3 flex h-16 items-end gap-[3px]">
            {timing.hourlyTotals.map((val, hour) => {
              const pct = val > 0 ? Math.max(10, (val / maxHour) * 100) : 4;
              const isPeak = hour === timing.peakHour;
              return (
                <div
                  key={hour}
                  title={`${formatHourLabel(hour, locale)}: ${val}`}
                  className="flex-1 rounded-t-sm"
                  style={{
                    height: `${pct}%`,
                    backgroundColor: isPeak ? 'var(--color-accent)' : 'var(--color-bar-muted)',
                  }}
                />
              );
            })}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[var(--color-border)] pt-3 text-xs">
            <div>
              <p className="text-[var(--color-ink-muted)]">{t.dashboard.rhythm.nightOwl.split(' (')[0]}</p>
              <p className="mt-0.5 truncate font-semibold text-[var(--color-ink)]">
                {timing.nightOwlBySender[0]?.label ?? t.dashboard.rhythm.nobodyYet}
              </p>
            </div>
            <div>
              <p className="text-[var(--color-ink-muted)]">{t.dashboard.rhythm.earlyBird.split(' (')[0]}</p>
              <p className="mt-0.5 truncate font-semibold text-[var(--color-ink)]">
                {timing.earlyBirdBySender[0]?.label ?? t.dashboard.rhythm.nobodyYet}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
