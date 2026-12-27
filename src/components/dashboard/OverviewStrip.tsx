import { formatNumber } from '../../analytics/format';
import { useI18n } from '../../i18n/I18nContext';
import type { ChatReport } from '../../types/chat';

interface OverviewStripProps {
  report: ChatReport;
}

export function OverviewStrip({ report }: OverviewStripProps) {
  const { locale, t } = useI18n();
  const { meta, timing } = report;
  const d = t.dashboard.overview;

  const items = [
    {
      label: d.totalMessages,
      value: formatNumber(meta.totalMessages, locale),
      detail: d.wordsTotal(formatNumber(meta.totalWords, locale)),
    },
    {
      label: d.activeDays,
      value: formatNumber(meta.activeDays, locale),
      detail: d.outOfSpan(formatNumber(meta.spanDays, locale)),
    },
    {
      label: d.busiestDay,
      value: timing.busiestDay ? formatNumber(timing.busiestDay.count, locale) : '0',
      detail: timing.busiestDay ? timing.busiestDay.dateKey : d.noActivity,
    },
    {
      label: d.longestStreak,
      value: d.daysUnit(timing.longestStreakDays),
      detail: d.consecutiveDays,
    },
  ];

  return (
    <section aria-label={d.ariaLabel} className="grid grid-cols-2 gap-6 border-b border-[var(--color-border)] pb-10 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label}>
          <p className="text-sm font-medium text-[var(--color-ink-muted)]">{item.label}</p>
          <p className="mt-1 font-display tabular-nums text-3xl font-extrabold tracking-tight text-[var(--color-ink)] sm:text-4xl">
            {item.value}
          </p>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">{item.detail}</p>
        </div>
      ))}
    </section>
  );
}
