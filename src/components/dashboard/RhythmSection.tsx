import {
  formatDurationShort,
  formatHourLabel,
  formatMonthLabel,
  formatShortDate,
  getWeekdayLabels,
} from '../../analytics/format';
import { useI18n } from '../../i18n/I18nContext';
import type { TimingSummary } from '../../types/chat';

interface RhythmSectionProps {
  timing: TimingSummary;
}

const HEAT_COLORS = ['#F2F0EA', '#DBE3FE', '#9BB2FB', '#5478F4', '#204CE5'];

function cellColor(value: number, maxVal: number): string {
  if (value <= 0 || maxVal <= 0) return HEAT_COLORS[0];
  const ratio = value / maxVal;
  if (ratio < 0.25) return HEAT_COLORS[1];
  if (ratio < 0.5) return HEAT_COLORS[2];
  if (ratio < 0.78) return HEAT_COLORS[3];
  return HEAT_COLORS[4];
}

export function RhythmSection({ timing }: RhythmSectionProps) {
  const { locale, t } = useI18n();
  const d = t.dashboard.rhythm;
  const weekdays = getWeekdayLabels(locale);
  const maxMonth = Math.max(1, ...timing.monthlyTotals.map((m) => m.count));
  const maxHeat = Math.max(1, ...timing.heatmap.flatMap((row) => row));

  return (
    <section className="border-b border-[var(--color-border)] py-10">
      <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--color-ink)]">
        {d.heading}
      </h2>
      <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">
        {d.subtitle(weekdays[timing.peakWeekday], formatHourLabel(timing.peakHour, locale))}
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold text-[var(--color-ink)]">{d.monthlyHeading}</h3>
          <div className="mt-4 flex h-44 items-end gap-2 border-b border-[var(--color-border)] pb-2">
            {timing.monthlyTotals.map((m) => {
              const pct = Math.max(6, (m.count / maxMonth) * 100);
              const label = formatMonthLabel(m.monthKey, locale);
              return (
                <div
                  key={m.monthKey}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                  title={d.monthlyTitle(label, m.count)}
                >
                  <span className="tabular-nums text-xs text-[var(--color-ink-muted)]">{m.count}</span>
                  <div
                    className="w-full max-w-[44px] rounded-t-md bg-[var(--color-accent)]"
                    style={{ height: `${pct}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex gap-2 text-center text-xs text-[var(--color-ink-muted)]">
            {timing.monthlyTotals.map((m) => (
              <span key={m.monthKey} className="flex-1 truncate">
                {formatMonthLabel(m.monthKey, locale)}
              </span>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <h3 className="text-sm font-semibold text-[var(--color-ink)]">{d.heatmapHeading}</h3>
          <div className="mt-4 min-w-[360px]">
            <div className="space-y-1">
              {timing.heatmap.map((row, dayIdx) => (
                <div key={weekdays[dayIdx]} className="flex items-center gap-1">
                  <span className="w-9 shrink-0 text-xs text-[var(--color-ink-muted)]">
                    {weekdays[dayIdx]}
                  </span>
                  <div className="grid flex-1 grid-cols-24 gap-[2px]">
                    {row.map((val, hourIdx) => (
                      <div
                        key={hourIdx}
                        title={d.heatmapTitle(weekdays[dayIdx], formatHourLabel(hourIdx, locale), val)}
                        className="aspect-square rounded-[3px]"
                        style={{ backgroundColor: cellColor(val, maxHeat) }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between pl-10 text-xs text-[var(--color-ink-muted)]">
              <span>{formatHourLabel(0, locale)}</span>
              <span>{formatHourLabel(6, locale)}</span>
              <span>{formatHourLabel(12, locale)}</span>
              <span>{formatHourLabel(18, locale)}</span>
              <span>{formatHourLabel(23, locale)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-6 border-t border-[var(--color-border)] pt-6 sm:grid-cols-3">
        <div>
          <p className="text-sm font-medium text-[var(--color-ink-muted)]">{d.nightOwl}</p>
          <p className="mt-1 font-display text-lg font-bold text-[var(--color-ink)]">
            {timing.nightOwlBySender[0]
              ? `${timing.nightOwlBySender[0].label} (${timing.nightOwlBySender[0].count})`
              : d.nobodyYet}
          </p>
        </div>
        <div>
          <p className="text-sm font-medium text-[var(--color-ink-muted)]">{d.earlyBird}</p>
          <p className="mt-1 font-display text-lg font-bold text-[var(--color-ink)]">
            {timing.earlyBirdBySender[0]
              ? `${timing.earlyBirdBySender[0].label} (${timing.earlyBirdBySender[0].count})`
              : d.nobodyYet}
          </p>
        </div>
        <div>
          <p className="text-sm font-medium text-[var(--color-ink-muted)]">{d.longestSilence}</p>
          <p className="mt-1 font-display text-lg font-bold text-[var(--color-ink)]">
            {timing.longestDrought
              ? `${formatDurationShort(timing.longestDrought.durationMs, locale)} (${d.brokenBy(timing.longestDrought.brokenBy)})`
              : d.none}
          </p>
          {timing.longestDrought && (
            <p className="text-xs text-[var(--color-ink-muted)]">
              {formatShortDate(timing.longestDrought.startMs, locale)}
              {d.dateRangeConnector}
              {formatShortDate(timing.longestDrought.endMs, locale)}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
