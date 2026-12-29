import { formatSharePct } from '../../analytics/format';
import { useI18n } from '../../i18n/I18nContext';
import type { StartersSummary } from '../../types/chat';
import { FALLBACK_COLOR, PersonAvatar, type ParticipantColor } from './participantPalette';

interface ClosersBentoCardProps {
  starters: StartersSummary;
  colorMap: Map<string, ParticipantColor>;
  spotlightSender: string | null;
}

export function ClosersBentoCard({
  starters,
  colorMap,
  spotlightSender,
}: ClosersBentoCardProps) {
  const { t } = useI18n();
  const d = t.dashboard.extras;

  if (starters.totalClosedSessions <= 0) return null;

  const ranked = [...starters.bySender]
    .filter((row) => row.sessionsEnded > 0)
    .sort((a, b) => b.sessionsEnded - a.sessionsEnded);

  if (ranked.length === 0) return null;

  const maxEnded = Math.max(1, ranked[0]?.sessionsEnded ?? 1);

  return (
    <div className="bento-card p-5 sm:p-6">
      <h2 className="font-display text-lg font-bold tracking-tight text-[var(--color-ink)]">
        {d.closersTitle}
      </h2>
      <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
        {d.closersSub(starters.gapHours)}
      </p>

      <ul className="mt-4 space-y-1.5">
        {ranked.slice(0, 5).map((row) => {
          const color = colorMap.get(row.sender) ?? FALLBACK_COLOR;
          const dimmed = spotlightSender !== null && spotlightSender !== row.sender;
          const pctWidth = Math.max(4, Math.min(100, (row.sessionsEnded / maxEnded) * 100));

          return (
            <li
              key={row.sender}
              className={`relative overflow-hidden rounded-lg px-2.5 py-2 transition-opacity duration-200 ${
                dimmed ? 'opacity-40' : 'opacity-100'
              }`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 rounded-lg"
                style={{
                  width: `${pctWidth}%`,
                  backgroundColor: color.tint,
                }}
              />
              <div className="relative z-10 flex items-center justify-between gap-2 text-sm">
                <span className="inline-flex min-w-0 items-center gap-2">
                  <PersonAvatar name={row.sender} color={color} />
                  <span className="truncate font-semibold text-[var(--color-ink)]">
                    {row.sender}
                  </span>
                </span>
                <span className="tabular-nums shrink-0 text-right">
                  <span className="font-semibold text-[var(--color-ink)]">
                    {d.closersCount(row.sessionsEnded)}
                  </span>
                  <span className="ml-1.5 text-xs text-[var(--color-ink-muted)]">
                    ({formatSharePct(row.sessionsEnded, row.endedSharePct)})
                  </span>
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
