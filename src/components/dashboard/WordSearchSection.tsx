import { useEffect, useState } from 'react';
import { Eye, EyeOff, Search, X } from 'lucide-react';
import { formatMonthLabel, formatNumber, formatShortDate } from '../../analytics/format';
import { useI18n } from '../../i18n/I18nContext';
import type { VocabularySummary, WordSearchResult } from '../../types/chat';

interface WordSearchSectionProps {
  vocabulary: VocabularySummary;
  searchResult: WordSearchResult | null;
  query: string;
  onQueryChange: (query: string) => void;
  onSearch: (query: string) => void;
}

export function WordSearchSection({
  vocabulary,
  searchResult,
  query,
  onQueryChange,
  onSearch,
}: WordSearchSectionProps) {
  const { locale, t } = useI18n();
  const d = t.dashboard.wordSearch;
  const [hideQuotes, setHideQuotes] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onSearch(query);
    }, 90);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const suggestions = [
    ...vocabulary.topWords.slice(0, 5).map((w) => w.label),
    ...vocabulary.topEmojis.slice(0, 2).map((e) => e.label),
  ];

  const hasQuery = query.trim().length > 0;
  const matches = searchResult && searchResult.totalOccurrences > 0;
  const maxSender = Math.max(1, searchResult?.bySender[0]?.count ?? 1);
  const maxMonth = Math.max(1, ...(searchResult?.monthlySeries.map((m) => m.count) ?? [1]));

  return (
    <section id="word-search" className="scroll-mt-20 border-b border-[var(--color-border)] py-10">
      <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--color-ink)]">
        {d.heading}
      </h2>
      <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">{d.subtitle}</p>

      <div className="mt-6 flex flex-col gap-3">
        <div className="relative max-w-xl">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={d.placeholder}
            aria-label={d.heading}
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 pl-10 pr-10 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
          />
          {hasQuery && (
            <button
              type="button"
              aria-label={d.clearAria}
              onClick={() => onQueryChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {suggestions.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-[var(--color-ink-muted)]">{d.tryLabel}</span>
            {suggestions.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => onQueryChange(term)}
                className="spring-press cursor-pointer rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]"
              >
                {term}
              </button>
            ))}
          </div>
        )}
      </div>

      {!hasQuery && (
        <p className="mt-6 text-sm text-[var(--color-ink-muted)]">{d.idleHint}</p>
      )}

      {hasQuery && searchResult && !matches && (
        <p className="mt-6 text-sm font-medium text-[var(--color-ink-muted)]">
          {d.noMatches(query.trim())}
        </p>
      )}

      {hasQuery && searchResult && matches && (
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div>
              <p className="text-sm font-medium text-[var(--color-ink-muted)]">{d.totalMentions}</p>
              <p className="mt-1 font-display tabular-nums text-3xl font-extrabold text-[var(--color-ink)]">
                {formatNumber(searchResult.totalOccurrences, locale)}
              </p>
              <p className="text-sm text-[var(--color-ink-muted)]">
                {d.inMessages(searchResult.matchingMessages)}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-[var(--color-ink-muted)]">{d.coinedBy}</p>
              <p className="mt-1 font-display text-2xl font-bold text-[var(--color-ink)]">
                {searchResult.firstMention?.sender ?? '—'}
              </p>
              {searchResult.firstMention && (
                <p className="text-sm text-[var(--color-ink-muted)]">
                  {formatShortDate(searchResult.firstMention.timestampMs, locale)}
                </p>
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-[var(--color-ink-muted)]">{d.peakMonth}</p>
              <p className="mt-1 font-display text-2xl font-bold text-[var(--color-accent)]">
                {searchResult.peakMonth
                  ? formatMonthLabel(searchResult.peakMonth.monthKey, locale)
                  : '—'}
              </p>
              {searchResult.peakMonth && (
                <p className="tabular-nums text-sm text-[var(--color-ink-muted)]">
                  {formatNumber(searchResult.peakMonth.count, locale)}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--color-ink)]">{d.whoSaysMost}</h3>
              <ul className="mt-4 space-y-3">
                {searchResult.bySender.map((row) => (
                  <li key={row.sender}>
                    <div className="flex items-baseline justify-between gap-4 text-sm">
                      <span className="font-semibold text-[var(--color-ink)]">{row.sender}</span>
                      <span className="tabular-nums text-[var(--color-ink-muted)]">
                        <strong className="text-[var(--color-ink)]">{row.count}</strong> ({row.sharePct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-subtle)]">
                      <div
                        className="h-full rounded-full bg-[var(--color-accent)]"
                        style={{ width: `${row.count > 0 ? Math.max(3, (row.count / maxSender) * 100) : 0}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[var(--color-ink)]">{d.trendHeading}</h3>
              <div className="mt-4 flex h-36 items-end gap-2 border-b border-[var(--color-border)] pb-2">
                {searchResult.monthlySeries.map((m) => {
                  const label = formatMonthLabel(m.monthKey, locale);
                  const pct = m.count > 0 ? Math.max(8, (m.count / maxMonth) * 100) : 2;
                  return (
                    <div
                      key={m.monthKey}
                      title={`${label}: ${m.count}`}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                    >
                      {m.count > 0 && (
                        <span className="tabular-nums text-xs text-[var(--color-ink-muted)]">
                          {m.count}
                        </span>
                      )}
                      <div
                        className={`w-full max-w-[36px] rounded-t-md ${
                          m.count > 0 ? 'bg-[#5B21B6]' : 'bg-[var(--color-surface-subtle)]'
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 flex gap-2 text-center text-xs text-[var(--color-ink-muted)]">
                {searchResult.monthlySeries.map((m) => (
                  <span key={m.monthKey} className="flex-1 truncate">
                    {formatMonthLabel(m.monthKey, locale)}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {searchResult.sampleMatches.length > 0 && (
            <div className="border-t border-[var(--color-border)] pt-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-sm font-semibold text-[var(--color-ink)]">{d.matchesHeading}</h3>
                <button
                  type="button"
                  onClick={() => setHideQuotes((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                >
                  {hideQuotes ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  <span>
                    {hideQuotes ? t.dashboard.comedy.showQuotes : t.dashboard.comedy.hideQuotes}
                  </span>
                </button>
              </div>
              {!hideQuotes && (
                <ul className="mt-4 divide-y divide-[var(--color-border)]">
                  {searchResult.sampleMatches.map((m, idx) => (
                    <li
                      key={`${m.sender}-${m.timestampMs}-${idx}`}
                      className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between"
                    >
                      <p className="max-w-2xl text-sm text-[var(--color-ink)]">
                        <span className="font-semibold">{m.sender}:</span> &ldquo;{m.text}&rdquo;
                      </p>
                      <span className="tabular-nums shrink-0 text-xs text-[var(--color-ink-muted)]">
                        {idx === 0 ? `${d.firstTag} · ` : ''}
                        {formatShortDate(m.timestampMs, locale)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
