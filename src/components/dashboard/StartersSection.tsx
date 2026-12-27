import { useI18n } from '../../i18n/I18nContext';
import type { StartersSummary } from '../../types/chat';

interface StartersSectionProps {
  starters: StartersSummary;
}

export function StartersSection({ starters }: StartersSectionProps) {
  const { t } = useI18n();
  const d = t.dashboard.starters;
  const maxCount = Math.max(1, starters.bySender[0]?.count ?? 1);

  return (
    <section className="border-b border-[var(--color-border)] py-10">
      <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--color-ink)]">
        {d.heading}
      </h2>
      <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">
        {d.subtitle(starters.gapHours, starters.totalSessions)}
      </p>

      <div className="mt-7 grid gap-8 lg:grid-cols-2">
        <ul className="space-y-4">
          {starters.bySender.map((row) => (
            <li key={row.sender}>
              <div className="flex items-baseline justify-between gap-4 text-sm">
                <span className="font-semibold text-[var(--color-ink)]">{row.sender}</span>
                <span className="tabular-nums text-[var(--color-ink-muted)]">
                  <strong className="text-[var(--color-ink)]">{row.count}</strong> ({row.sharePct}%)
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-subtle)]">
                <div
                  className="h-full rounded-full bg-[var(--color-accent)]"
                  style={{ width: `${Math.max(2, (row.count / maxCount) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>

        <div className="border-t border-[var(--color-border)] pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <h3 className="text-sm font-semibold text-[var(--color-ink)]">{d.burstsHeading}</h3>
          <ul className="mt-4 divide-y divide-[var(--color-border)]">
            {starters.bySender.map((row) => (
              <li
                key={row.sender}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <span className="font-medium text-[var(--color-ink)]">{row.sender}</span>
                <span className="tabular-nums text-[var(--color-ink-muted)]">
                  {d.burstRow(row.maxBurstLength, row.avgBurstLength)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
