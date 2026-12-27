import { useEffect, useState } from 'react';
import { Eye, EyeOff, Search, X } from 'lucide-react';
import { formatMonthLabel, formatNumber, formatSharePct, formatShortDate } from '../../analytics/format';
import { useI18n } from '../../i18n/I18nContext';
import type { VocabularySummary, WordSearchResult } from '../../types/chat';
import { FALLBACK_COLOR, type ParticipantColor } from './participantPalette';

interface WordSearchSectionProps {
  vocabulary: VocabularySummary;
  searchResult: WordSearchResult | null;
  query: string;
  onQueryChange: (query: string) => void;
  onSearch: (query: string) => void;
  colorMap: Map<string, ParticipantColor>;
  spotlightSender: string | null;
}

export function WordSearchSection({
  vocabulary,
  searchResult,
  query,
  onQueryChange,
  onSearch,
  colorMap,
  spotlightSender,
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

  const suggestions = vocabulary.topWords.slice(0, 5).map((w) => w.label);
  const hasQuery = query.trim().length > 0;
  const matches = searchResult && searchResult.totalOccurrences > 0;
  const maxSender = Math.max(1, searchResult?.bySender[0]?.count ?? 1);
  const maxMonth = Math.max(1, ...(searchResult?.monthlySeries.map((m) => m.count) ?? [1]));

  return (
    <div id="word-search" className="bento-card flex scroll-mt-20 flex-col p-5 sm:p-6 lg:col-span-7">
      <h2 className="font-display text-lg font-bold tracking-tight text-[var(--color-ink)]">
        {d.heading}
      </h2>
      <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">{d.subtitle}</p>

      <div className="relative mt-4">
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
          className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] py-2.5 pl-10 pr-10 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
        />
        {hasQuery && (
          <button
            type="button"
            aria-label={d.clearAria}
            onClick={() => onQueryChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-subtle)]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {suggestions.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="font-medium text-[var(--color-ink-muted)]">{d.tryLabel}</span>
          {suggestions.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => onQueryChange(term)}
              className="spring-press cursor-pointer rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-0.5 font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]"
            >
              {term}
            </button>
          ))}
        </div>
      )}

      {!hasQuery && (
        <div className="mt-6 flex flex-1 items-center justify-center rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-canvas)] px-6 py-10 text-center text-sm text-[var(--color-ink-muted)]">
          {d.idleHint}
        </div>
      )}

      {hasQuery && searchResult && !matches && (
        <p className="mt-6 text-sm font-medium text-[var(--color-ink-muted)]">
          {d.noMatches(query.trim())}
        </p>
      )}

      {hasQuery && searchResult && matches && (
        <div className="mt-5 flex flex-1 flex-col gap-5">
          <div className="grid grid-cols-3 gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-3.5">
            <div>
              <p className="text-[11px] font-medium text-[var(--color-ink-muted)]">{d.totalMentions}</p>
              <p className="font-display tabular-nums text-xl font-extrabold text-[var(--color-ink)]">
                {formatNumber(searchResult.totalOccurrences, locale)}
              </p>
              <p className="text-[11px] text-[var(--color-ink-muted)]">
                {d.inMessages(searchResult.matchingMessages)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[var(--color-ink-muted)]">{d.coinedBy}</p>
              <p className="truncate font-display text-lg font-bold text-[var(--color-ink)]">
                {searchResult.firstMention?.sender ?? '—'}
              </p>
              {searchResult.firstMention && (
                <p className="text-[11px] text-[var(--color-ink-muted)]">
                  {formatShortDate(searchResult.firstMention.timestampMs, locale)}
                </p>
              )}
            </div>
            <div>
              <p className="text-[11px] font-medium text-[var(--color-ink-muted)]">{d.peakMonth}</p>
              <p className="truncate font-display text-lg font-bold text-[var(--color-accent)]">
                {searchResult.peakMonth
                  ? formatMonthLabel(searchResult.peakMonth.monthKey, locale)
                  : '—'}
              </p>
              {searchResult.peakMonth && (
                <p className="tabular-nums text-[11px] text-[var(--color-ink-muted)]">
                  {formatNumber(searchResult.peakMonth.count, locale)}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold text-[var(--color-ink-muted)]">{d.whoSaysMost}</h3>
              <ul className="mt-2.5 space-y-1.5">
                {searchResult.bySender.map((row) => {
                  const color = colorMap.get(row.sender) ?? FALLBACK_COLOR;
                  const dimmed = spotlightSender !== null && spotlightSender !== row.sender;
                  return (
                    <li
                      key={row.sender}
                      className={`relative overflow-hidden rounded-lg px-2.5 py-1.5 text-sm transition-opacity duration-200 ${
                        dimmed ? 'opacity-40' : 'opacity-100'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-0 rounded-lg"
                        style={{
                          width: `${row.count > 0 ? Math.max(5, (row.count / maxSender) * 100) : 0}%`,
                          backgroundColor: color.tint,
                        }}
                      />
                      <span className="relative z-10 flex items-center justify-between gap-2">
                        <span className="truncate font-semibold text-[var(--color-ink)]">{row.sender}</span>
                        <span className="tabular-nums shrink-0 text-xs text-[var(--color-ink-muted)]">
                          <strong className="text-[var(--color-ink)]">{row.count}</strong> ({formatSharePct(row.count, row.sharePct)})
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--color-ink-muted)]">{d.trendHeading}</h3>
              <div className="mt-2.5 flex h-28 items-end gap-1.5 border-b border-[var(--color-border)] pb-1.5">
                {searchResult.monthlySeries.map((m) => {
                  const label = formatMonthLabel(m.monthKey, locale);
                  const pct = m.count > 0 ? Math.max(10, (m.count / maxMonth) * 100) : 3;
                  return (
                    <div
                      key={m.monthKey}
                      title={`${label}: ${m.count}`}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-0.5"
                    >
                      {m.count > 0 && (
                        <span className="tabular-nums text-[10px] text-[var(--color-ink-muted)]">
                          {m.count}
                        </span>
                      )}
                      <div
                        className={`w-full max-w-[28px] rounded-t-sm ${
                          m.count > 0 ? 'bg-[#6D28D9]' : 'bg-[var(--color-surface-subtle)]'
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="mt-1 flex justify-between text-[10px] text-[var(--color-ink-muted)]">
                <span>
                  {searchResult.monthlySeries[0]
                    ? formatMonthLabel(searchResult.monthlySeries[0].monthKey, locale)
                    : ''}
                </span>
                <span>
                  {searchResult.monthlySeries.length > 1
                    ? formatMonthLabel(
                        searchResult.monthlySeries[searchResult.monthlySeries.length - 1].monthKey,
                        locale,
                      )
                    : ''}
                </span>
              </div>
            </div>
          </div>

          {searchResult.sampleMatches.length > 0 && (
            <div className="border-t border-[var(--color-border)] pt-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-xs font-semibold text-[var(--color-ink-muted)]">{d.matchesHeading}</h3>
                <button
                  type="button"
                  onClick={() => setHideQuotes((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                >
                  {hideQuotes ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  <span>
                    {hideQuotes ? t.dashboard.comedy.showQuotes : t.dashboard.comedy.hideQuotes}
                  </span>
                </button>
              </div>
              {!hideQuotes && (
                <ul className="mt-2 divide-y divide-[var(--color-border)]">
                  {searchResult.sampleMatches.slice(0, 3).map((m, idx) => (
                    <li
                      key={`${m.sender}-${m.timestampMs}-${idx}`}
                      className="flex flex-col gap-0.5 py-2 text-xs sm:flex-row sm:items-baseline sm:justify-between"
                    >
                      <p className="max-w-lg text-[var(--color-ink)]">
                        <span className="font-semibold">{m.sender}:</span> &ldquo;{m.text}&rdquo;
                      </p>
                      <span className="tabular-nums shrink-0 text-[var(--color-ink-muted)]">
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
    </div>
  );
}
