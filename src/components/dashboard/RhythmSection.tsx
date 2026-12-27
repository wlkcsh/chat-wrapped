import { useState } from 'react';
import { formatHourLabel, getWeekdayLabels } from '../../analytics/format';
import { useI18n } from '../../i18n/I18nContext';
import type { TimingSummary } from '../../types/chat';

interface RhythmSectionProps {
  timing: TimingSummary;
}

const HEAT_COLORS = ['var(--heat-0)', 'var(--heat-1)', 'var(--heat-2)', 'var(--heat-3)', 'var(--heat-4)'];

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
  const n = t.dashboard.nav;
  const weekdays = getWeekdayLabels(locale);
  const maxHeat = Math.max(1, ...timing.heatmap.flatMap((row) => row));

  const [hovered, setHovered] = useState<{ dayIdx: number; hourIdx: number; count: number } | null>(
    null,
  );

  return (
    <section id="dash-rhythm" className="bento-card scroll-mt-20 p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-[var(--color-ink)]">
            {d.heatmapHeading}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
            {hovered
              ? d.heatmapTitle(weekdays[hovered.dayIdx], formatHourLabel(hovered.hourIdx, locale), hovered.count)
              : `${d.subtitle(weekdays[timing.peakWeekday], formatHourLabel(timing.peakHour, locale))} · ${n.heatmapHoverHint}`}
          </p>
        </div>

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

      <div className="mt-5 overflow-x-auto">
        <div className="min-w-[460px]" onMouseLeave={() => setHovered(null)}>
          <div className="space-y-1.5">
            {timing.heatmap.map((row, dayIdx) => (
              <div key={weekdays[dayIdx]} className="flex items-center gap-2">
                <span className="w-8 shrink-0 text-xs font-medium text-[var(--color-ink-muted)]">
                  {weekdays[dayIdx]}
                </span>
                <div className="grid flex-1 grid-cols-24 gap-1">
                  {row.map((val, hourIdx) => {
                    const isActive = hovered?.dayIdx === dayIdx && hovered?.hourIdx === hourIdx;
                    return (
                      <div
                        key={hourIdx}
                        onMouseEnter={() => setHovered({ dayIdx, hourIdx, count: val })}
                        className={`aspect-square rounded-[4px] transition-transform duration-100 ${
                          isActive ? 'scale-110 ring-2 ring-[var(--color-ink)]' : ''
                        }`}
                        style={{ backgroundColor: cellColor(val, maxHeat) }}
                      />
                    );
                  })}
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
    </section>
  );
}
