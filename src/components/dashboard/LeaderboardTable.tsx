import { useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { formatDurationShort, formatNumber, formatSharePct } from '../../analytics/format';
import { useI18n } from '../../i18n/I18nContext';
import type { ParticipantSummary } from '../../types/chat';
import { FALLBACK_COLOR, PersonAvatar, type ParticipantColor } from './participantPalette';

interface LeaderboardTableProps {
  participants: ParticipantSummary[];
  colorMap: Map<string, ParticipantColor>;
  spotlightSender: string | null;
}

type SortKey =
  | 'messages'
  | 'avgWordsPerMsg'
  | 'sessionsStarted'
  | 'laughMessages'
  | 'jokesLanded'
  | 'medianReplyMs'
  | 'stickerCount'
  | 'mediaCount';

export function LeaderboardTable({
  participants,
  colorMap,
  spotlightSender,
}: LeaderboardTableProps) {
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
    { key: 'stickerCount', label: d.stickers },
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
    <section id="dash-scoreboard" className="bento-card scroll-mt-20 p-5 sm:p-6">
      <h2 className="font-display text-lg font-bold tracking-tight text-[var(--color-ink)]">
        {d.heading}
      </h2>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[740px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)]">
              <th className="py-2.5 pr-4 text-xs font-semibold text-[var(--color-ink-muted)]">
                {d.person}
              </th>
              {columns.map((col) => {
                const active = sortKey === col.key;
                return (
                  <th
                    key={col.key}
                    className="py-2.5 px-2 text-right text-xs font-semibold text-[var(--color-ink-muted)]"
                  >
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
            {sorted.map((p) => {
              const color = colorMap.get(p.sender) ?? FALLBACK_COLOR;
              const dimmed = spotlightSender !== null && spotlightSender !== p.sender;
              return (
                <tr
                  key={p.sender}
                  className={`transition-opacity duration-200 hover:bg-[var(--color-canvas)] ${
                    dimmed ? 'opacity-40' : 'opacity-100'
                  }`}
                >
                  <td className="py-3 pr-4">
                    <span className="inline-flex items-center gap-2.5 font-semibold text-[var(--color-ink)]">
                      <PersonAvatar name={p.sender} color={color} />
                      <span>{p.sender}</span>
                    </span>
                  </td>
                  <td className="tabular-nums py-3 px-2 text-right font-medium text-[var(--color-ink)]">
                    {formatNumber(p.messages, locale)}{' '}
                    <span className="text-xs text-[var(--color-ink-muted)]">
                      ({formatSharePct(p.messages, p.sharePct)})
                    </span>
                  </td>
                  <td className="tabular-nums py-3 px-2 text-right text-[var(--color-ink-muted)]">
                    {p.avgWordsPerMsg}
                  </td>
                  <td className="tabular-nums py-3 px-2 text-right text-[var(--color-ink-muted)]">
                    {p.sessionsStarted}
                  </td>
                  <td className="tabular-nums py-3 px-2 text-right text-[var(--color-ink-muted)]">
                    {p.laughMessages}
                  </td>
                  <td className="tabular-nums py-3 px-2 text-right text-[var(--color-ink-muted)]">
                    {p.jokesLanded}
                  </td>
                  <td className="tabular-nums py-3 px-2 text-right text-[var(--color-ink-muted)]">
                    {p.medianReplyMs !== null ? (
                      <>
                        <span>{formatDurationShort(p.medianReplyMs, locale)}</span>
                        {p.meanReplyMs !== null && (
                          <span className="ml-1 text-[11px] opacity-75">
                            ({d.avgShort(formatDurationShort(p.meanReplyMs, locale))})
                          </span>
                        )}
                      </>
                    ) : (
                      d.na
                    )}
                  </td>
                  <td className="tabular-nums py-3 px-2 text-right text-[var(--color-ink-muted)]">
                    {formatNumber(p.stickerCount, locale)}
                  </td>
                  <td className="tabular-nums py-3 px-2 text-right text-[var(--color-ink-muted)]">
                    {p.mediaCount}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
