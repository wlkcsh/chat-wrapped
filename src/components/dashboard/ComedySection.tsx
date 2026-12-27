import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { formatShortDate } from '../../analytics/format';
import { useI18n } from '../../i18n/I18nContext';
import type { ComedySummary, LaughterSummary } from '../../types/chat';

interface ComedySectionProps {
  comedy: ComedySummary;
  laughter: LaughterSummary;
}

export function ComedySection({ comedy, laughter }: ComedySectionProps) {
  const { locale, t } = useI18n();
  const d = t.dashboard.comedy;
  const [hideQuotes, setHideQuotes] = useState(false);
  const maxJokes = Math.max(1, comedy.bySender[0]?.jokesLanded ?? 1);
  const maxLaughs = Math.max(1, laughter.bySender[0]?.laughMessages ?? 1);

  return (
    <section className="border-b border-[var(--color-border)] py-10">
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--color-ink)]">
            {d.heading}
          </h2>
          <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">{d.subtitle}</p>
          <ul className="mt-6 space-y-4">
            {comedy.bySender.map((row) => (
              <li key={row.sender}>
                <div className="flex items-baseline justify-between gap-4 text-sm">
                  <span className="font-semibold text-[var(--color-ink)]">{row.sender}</span>
                  <span className="tabular-nums text-[var(--color-ink-muted)]">
                    {d.landedStat(row.jokesLanded, row.comedyRatePer100)}
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-subtle)]">
                  <div
                    className="h-full rounded-full bg-[#D94226]"
                    style={{ width: `${Math.max(2, (row.jokesLanded / maxJokes) * 100)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--color-ink)]">
            {d.laughterHeading}
          </h2>
          <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">{d.laughterSubtitle}</p>
          <ul className="mt-6 space-y-4">
            {laughter.bySender.map((row) => (
              <li key={row.sender}>
                <div className="flex items-baseline justify-between gap-4 text-sm">
                  <span className="font-semibold text-[var(--color-ink)]">{row.sender}</span>
                  <span className="tabular-nums text-[var(--color-ink-muted)]">
                    <strong className="text-[var(--color-ink)]">{row.laughMessages}</strong> ({row.laughRatePct}%)
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-subtle)]">
                  <div
                    className="h-full rounded-full bg-[#0F6E52]"
                    style={{ width: `${Math.max(2, (row.laughMessages / maxLaughs) * 100)}%` }}
                  />
                </div>
                <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                  {d.styleMeta(row.favoriteStyle, row.longestLaugh ? row.longestLaugh.slice(0, 26) : '')}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {comedy.topMoments.length > 0 && (
        <div className="mt-10 border-t border-[var(--color-border)] pt-7">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-base font-semibold text-[var(--color-ink)]">{d.momentsHeading}</h3>
            <button
              type="button"
              onClick={() => setHideQuotes((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
            >
              {hideQuotes ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              <span>{hideQuotes ? d.showQuotes : d.hideQuotes}</span>
            </button>
          </div>

          {!hideQuotes && (
            <ul className="mt-4 divide-y divide-[var(--color-border)]">
              {comedy.topMoments.map((m, idx) => (
                <li
                  key={`${m.sender}-${m.timestampMs}-${idx}`}
                  className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between"
                >
                  <p className="max-w-2xl text-sm text-[var(--color-ink)]">
                    <span className="font-semibold">{m.sender}:</span> &ldquo;{m.text}&rdquo;
                  </p>
                  <span className="tabular-nums shrink-0 text-xs text-[var(--color-ink-muted)]">
                    {d.laughsCount(m.laughRepliesCount)} · {formatShortDate(m.timestampMs, locale)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
