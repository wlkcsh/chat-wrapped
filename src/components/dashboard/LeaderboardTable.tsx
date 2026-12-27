import { useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { formatDurationShort, formatNumber } from '../../analytics/format';
import { useI18n } from '../../i18n/I18nContext';
import type { ParticipantSummary } from '../../types/chat';

interface LeaderboardTableProps {
  participants: ParticipantSummary[];
}

type SortKey =
  | 'messages'
  | 'avgWordsPerMsg'
  | 'sessionsStarted'
  | 'laughMessages'
  | 'jokesLanded'
  | 'medianReplyMs'
  | 'mediaCount';

export function LeaderboardTable({ participants }: LeaderboardTableProps) {
  const { locale, t } = useI18n();
  const d = t.dashboard.leaderboard;
  const [sortKey, setSortKey] = useState<SortKey>('messages');
  const [asc, setAsc] = useState(false);

  const columns: Array<{ key: SortKey; label: string }> = [
    { key: 'messages', label: d.messages },
    { key: 'avgWordsPerMsg', label: d.avgWords },
    { key: 'sessionsStarted', label: d.started },
    { key: 'laughMessages', label: d.laughs },
    { key: 'jokesLanded', label: d.jokesLanded },
    { key: 'medianReplyMs', label: d.medianReply },
    { key: 'mediaCount', label: d.media },
  ];

  const handleSort = (key: SortKey): void => {
    if (key === sortKey) {
      setAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setAsc(key === 'medianReplyMs');
    }
  };

  const sorted = [...participants].sort((a, b) => {
    const valA = a[sortKey] ?? (asc ? Number.POSITIVE_INFINITY : -1);
    const valB = b[sortKey] ?? (asc ? Number.POSITIVE_INFINITY : -1);
    return asc ? valA - valB : valB - valA;
  });

  return (
    <section className="border-b border-[var(--color-border)] py-10">
      <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--color-ink)]">
        {d.heading}
      </h2>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)]">
              <th className="py-3 pr-4 font-semibold text-[var(--color-ink-muted)]">{d.person}</th>
              {columns.map((col) => {
                const active = sortKey === col.key;
                return (
                  <th key={col.key} className="py-3 px-2 text-right font-semibold text-[var(--color-ink-muted)]">
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className="inline-flex cursor-pointer items-center gap-1 hover:text-[var(--color-ink)]"
                    >
                      <span>{col.label}</span>
                      {active &&
                        (asc ? (
                          <ArrowUp className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                        ) : (
                          <ArrowDown className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                        ))}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {sorted.map((p) => (
              <tr key={p.sender} className="hover:bg-[var(--color-surface-subtle)]/60">
                <td className="py-3.5 pr-4 font-semibold text-[var(--color-ink)]">{p.sender}</td>
                <td className="tabular-nums py-3.5 px-2 text-right text-[var(--color-ink)]">
                  {formatNumber(p.messages, locale)} ({p.sharePct}%)
                </td>
                <td className="tabular-nums py-3.5 px-2 text-right text-[var(--color-ink-muted)]">
                  {p.avgWordsPerMsg}
                </td>
                <td className="tabular-nums py-3.5 px-2 text-right text-[var(--color-ink-muted)]">
                  {p.sessionsStarted}
                </td>
                <td className="tabular-nums py-3.5 px-2 text-right text-[var(--color-ink-muted)]">
                  {p.laughMessages}
                </td>
                <td className="tabular-nums py-3.5 px-2 text-right text-[var(--color-ink-muted)]">
                  {p.jokesLanded}
                </td>
                <td className="tabular-nums py-3.5 px-2 text-right text-[var(--color-ink-muted)]">
                  {p.medianReplyMs !== null ? formatDurationShort(p.medianReplyMs, locale) : d.na}
                </td>
                <td className="tabular-nums py-3.5 px-2 text-right text-[var(--color-ink-muted)]">
                  {p.mediaCount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
