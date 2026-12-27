import { useState } from 'react';
import { formatHourLabel, formatNumber, getWeekdayLabels } from '../../analytics/format';
import { useI18n } from '../../i18n/I18nContext';
import type { Locale } from '../../i18n/types';
import type { TimingSummary } from '../../types/chat';

interface RhythmSectionProps {
  timing: TimingSummary;
}

interface ActiveCell {
  dayIdx: number;
  hourIdx: number;
  count: number;
}

const HEAT_COLORS = [
  'var(--heat-0)',
  'var(--heat-1)',
  'var(--heat-2)',
  'var(--heat-3)',
  'var(--heat-4)',
];

const PERIODS = [
  { key: 'night', start: 0, end: 5, range: '00–06' },
  { key: 'morning', start: 6, end: 11, range: '06–12' },
  { key: 'afternoon', start: 12, end: 17, range: '12–18' },
  { key: 'evening', start: 18, end: 23, range: '18–24' },
] as const;

function cellColor(value: number, maxVal: number): string {
  if (value <= 0 || maxVal <= 0) return HEAT_COLORS[0];
  const norm = Math.sqrt(value / maxVal);
  if (norm < 0.3) return HEAT_COLORS[1];
  if (norm < 0.55) return HEAT_COLORS[2];
  if (norm < 0.78) return HEAT_COLORS[3];
  return HEAT_COLORS[4];
}

function formatAxisHour(hour: number, locale: Locale): string {
  if (locale === 'ru') return String(hour).padStart(2, '0');
  if (hour === 0) return '12a';
  if (hour < 12) return `${hour}a`;
  if (hour === 12) return '12p';
  return `${hour - 12}p`;
}

function formatHourRange(hour: number, locale: Locale): string {
  const next = (hour + 1) % 24;
  if (locale === 'ru') {
    return `${String(hour).padStart(2, '0')}:00–${String(next).padStart(2, '0')}:00`;
  }
  return `${formatHourLabel(hour, 'en')}–${formatHourLabel(next, 'en')}`;
}

export function RhythmSection({ timing }: RhythmSectionProps) {
  const { locale, t } = useI18n();
  const d = t.dashboard.rhythm;
  const n = t.dashboard.nav;
  const weekdays = getWeekdayLabels(locale);

  let maxHeat = 0;
  let peakDayIdx = timing.peakWeekday;
  let peakHourIdx = timing.peakHour;
  let peakCount = 0;

  const dayTotals = timing.heatmap.map((row, dayIdx) => {
    let sum = 0;
    for (let hourIdx = 0; hourIdx < row.length; hourIdx += 1) {
      const val = row[hourIdx] ?? 0;
      sum += val;
      if (val > maxHeat) {
        maxHeat = val;
        peakCount = val;
        peakDayIdx = dayIdx;
        peakHourIdx = hourIdx;
      }
    }
    return sum;
  });

  const safeMaxHeat = Math.max(1, maxHeat);
  const maxDayTotal = Math.max(1, ...dayTotals);
  const totalAll = dayTotals.reduce((sum, v) => sum + v, 0);

  const periodStats = PERIODS.map((p) => {
    let count = 0;
    for (const row of timing.heatmap) {
      for (let h = p.start; h <= p.end; h += 1) {
        count += row[h] ?? 0;
      }
    }
    return {
      ...p,
      count,
      sharePct: totalAll > 0 ? Math.round((count / totalAll) * 100) : 0,
    };
  });
  const maxPeriodCount = Math.max(1, ...periodStats.map((p) => p.count));

  const [hovered, setHovered] = useState<ActiveCell | null>(null);
  const [pinned, setPinned] = useState<ActiveCell | null>(null);
  const active = hovered ?? pinned;

  const handleTogglePin = (cell: ActiveCell): void => {
    setPinned((prev) =>
      prev && prev.dayIdx === cell.dayIdx && prev.hourIdx === cell.hourIdx ? null : cell,
    );
  };

  return (
    <section id="dash-rhythm" className="bento-card scroll-mt-20 p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-[var(--color-ink)]">
            {d.heatmapHeading}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
            {d.subtitle(weekdays[timing.peakWeekday], formatHourLabel(timing.peakHour, locale))}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {peakCount > 0 && (
            <span className="tabular-nums inline-flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-3 py-1 text-xs font-semibold text-[var(--color-ink)]">
              {d.peakBadge(
                weekdays[peakDayIdx],
                formatHourLabel(peakHourIdx, locale),
                peakCount,
              )}
            </span>
          )}
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--color-ink-muted)]">
            <span>{n.less}</span>
            {HEAT_COLORS.map((hex) => (
              <span
                key={hex}
                className="h-3 w-3 rounded-[3px]"
                style={{ backgroundColor: hex }}
                aria-hidden="true"
              />
            ))}
            <span>{n.more}</span>
          </div>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto pb-1">
        <div className="min-w-[540px]" onMouseLeave={() => setHovered(null)}>
          {/* Time-of-day band headers */}
          <div className="flex items-end gap-2">
            <span className="w-8 shrink-0" aria-hidden="true" />
            <div className="grid flex-1 grid-cols-4 gap-2.5">
              {PERIODS.map((p) => {
                const inBand =
                  active !== null && active.hourIdx >= p.start && active.hourIdx <= p.end;
                return (
                  <div
                    key={p.key}
                    className={`text-center text-[11px] font-semibold transition-colors duration-150 ${
                      inBand ? 'text-[var(--color-ink)]' : 'text-[var(--color-ink-muted)]'
                    }`}
                  >
                    {d.periods[p.key]}
                  </div>
                );
              })}
            </div>
            <span className="w-14 shrink-0 text-right text-[11px] font-medium text-[var(--color-ink-muted)]">
              {d.dayTotalLabel}
            </span>
          </div>

          {/* Aligned 24-column hour axis */}
          <div className="mt-1 mb-1.5 flex items-center gap-2">
            <span className="w-8 shrink-0" aria-hidden="true" />
            <div className="grid flex-1 grid-cols-4 gap-2.5">
              {PERIODS.map((p) => (
                <div key={p.key} className="grid grid-cols-6 gap-1">
                  {Array.from({ length: 6 }, (_, offset) => {
                    const hour = p.start + offset;
                    const isActiveHour = active?.hourIdx === hour;
                    const showLabel = hour % 2 === 0 || isActiveHour;
                    return (
                      <span
                        key={hour}
                        className={`tabular-nums text-center leading-none ${
                          isActiveHour
                            ? 'text-[10px] font-bold text-[var(--color-accent)]'
                            : 'text-[10px] text-[var(--color-ink-muted)]'
                        }`}
                      >
                        {showLabel ? formatAxisHour(hour, locale) : ''}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
            <span className="w-14 shrink-0" aria-hidden="true" />
          </div>

          {/* 7 Weekday rows */}
          <div className="space-y-1.5">
            {timing.heatmap.map((row, dayIdx) => {
              const isActiveRow = active?.dayIdx === dayIdx;
              const isTopDay = dayTotals[dayIdx] === maxDayTotal && totalAll > 0;
              return (
                <div key={weekdays[dayIdx]} className="flex items-center gap-2">
                  <span
                    className={`w-8 shrink-0 text-xs transition-colors duration-150 ${
                      isActiveRow
                        ? 'font-bold text-[var(--color-ink)]'
                        : 'font-medium text-[var(--color-ink-muted)]'
                    }`}
                  >
                    {weekdays[dayIdx]}
                  </span>
                  <div className="grid flex-1 grid-cols-4 gap-2.5">
                    {PERIODS.map((p) => (
                      <div key={p.key} className="grid grid-cols-6 gap-1">
                        {Array.from({ length: 6 }, (_, offset) => {
                          const hourIdx = p.start + offset;
                          const val = row[hourIdx] ?? 0;
                          const isActive =
                            active?.dayIdx === dayIdx && active?.hourIdx === hourIdx;
                          const isPinned =
                            pinned?.dayIdx === dayIdx && pinned?.hourIdx === hourIdx;
                          const inCrosshair =
                            active !== null &&
                            (active.dayIdx === dayIdx || active.hourIdx === hourIdx);
                          const dimmed = active !== null && !inCrosshair;

                          const tipVertical =
                            dayIdx === 0 ? 'top-full mt-2' : 'bottom-full mb-2';
                          const tipHorizontal =
                            hourIdx <= 3
                              ? 'left-0'
                              : hourIdx >= 20
                                ? 'right-0'
                                : 'left-1/2 -translate-x-1/2';

                          return (
                            <button
                              key={hourIdx}
                              type="button"
                              aria-label={d.heatmapTitle(
                                weekdays[dayIdx],
                                formatHourLabel(hourIdx, locale),
                                val,
                              )}
                              aria-pressed={isPinned}
                              onMouseEnter={() => setHovered({ dayIdx, hourIdx, count: val })}
                              onFocus={() => setHovered({ dayIdx, hourIdx, count: val })}
                              onBlur={() => setHovered(null)}
                              onClick={() => handleTogglePin({ dayIdx, hourIdx, count: val })}
                              className={`relative h-6 w-full cursor-pointer rounded-[5px] transition-transform duration-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-accent)] sm:h-7 ${
                                isActive ? 'z-10 scale-110 ring-2 ring-[var(--color-ink)]' : ''
                              } ${dimmed ? 'opacity-70' : 'opacity-100'}`}
                              style={{ backgroundColor: cellColor(val, safeMaxHeat) }}
                            >
                              {isActive && (
                                <span
                                  role="tooltip"
                                  className={`pointer-events-none absolute z-20 whitespace-nowrap rounded-lg bg-[var(--color-ink)] px-2.5 py-1.5 text-left text-[11px] font-medium text-[var(--color-canvas)] shadow-lg ${tipVertical} ${tipHorizontal}`}
                                >
                                  <span className="block opacity-80">
                                    {weekdays[dayIdx]} · {formatHourRange(hourIdx, locale)}
                                  </span>
                                  <span className="tabular-nums block font-bold">
                                    {d.msgsShort(val)}
                                  </span>
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                  <span
                    className={`tabular-nums w-14 shrink-0 text-right text-xs transition-colors duration-150 ${
                      isActiveRow || isTopDay
                        ? 'font-bold text-[var(--color-ink)]'
                        : 'text-[var(--color-ink-muted)]'
                    }`}
                  >
                    {formatNumber(dayTotals[dayIdx], locale)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Time-of-day summary strip */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[var(--color-border)] pt-4 sm:grid-cols-4">
        {periodStats.map((p) => {
          const isTop = totalAll > 0 && p.count === maxPeriodCount;
          return (
            <div
              key={p.key}
              className={`rounded-xl border bg-[var(--color-canvas)] px-3 py-2.5 ${
                isTop ? 'border-[var(--color-accent)]' : 'border-[var(--color-border)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--color-ink-muted)]">
                <span className="font-semibold text-[var(--color-ink)]">
                  {d.periods[p.key]}
                </span>
                <span className="tabular-nums">{p.range}</span>
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="tabular-nums font-display text-lg font-bold text-[var(--color-ink)]">
                  {p.sharePct}%
                </span>
                <span className="tabular-nums text-[11px] text-[var(--color-ink-muted)]">
                  {formatNumber(p.count, locale)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
