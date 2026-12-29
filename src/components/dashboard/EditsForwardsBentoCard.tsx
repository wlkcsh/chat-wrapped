import { useI18n } from '../../i18n/I18nContext';
import { FALLBACK_COLOR, PersonAvatar, type ParticipantColor } from './participantPalette';

interface EditsForwardsBentoCardProps {
  editedBySender: Array<{ sender: string; count: number }>;
  forwardedBySender: Array<{ sender: string; count: number }>;
  colorMap: Map<string, ParticipantColor>;
  spotlightSender: string | null;
}

export function EditsForwardsBentoCard({
  editedBySender,
  forwardedBySender,
  colorMap,
  spotlightSender,
}: EditsForwardsBentoCardProps) {
  const { t } = useI18n();
  const d = t.dashboard.extras;

  const hasEdits = editedBySender.length > 0;
  const hasForwards = forwardedBySender.length > 0;
  if (!hasEdits && !hasForwards) return null;

  return (
    <div className="bento-card p-5 sm:p-6">
      <h2 className="font-display text-lg font-bold tracking-tight text-[var(--color-ink)]">
        {d.editsForwardsTitle}
      </h2>

      <div className={`mt-4 grid gap-5 ${hasEdits && hasForwards ? 'sm:grid-cols-2' : ''}`}>
        {hasEdits && (
          <div>
            <p className="text-[11px] font-medium text-[var(--color-ink-muted)]">{d.editsLabel}</p>
            <ul className="mt-2 divide-y divide-[var(--color-border)]">
              {editedBySender.slice(0, 4).map((row) => {
                const color = colorMap.get(row.sender) ?? FALLBACK_COLOR;
                const dimmed = spotlightSender !== null && spotlightSender !== row.sender;
                return (
                  <li
                    key={row.sender}
                    className={`flex items-center justify-between gap-2 py-2 text-sm transition-opacity duration-200 ${
                      dimmed ? 'opacity-40' : 'opacity-100'
                    }`}
                  >
                    <span className="inline-flex min-w-0 items-center gap-2">
                      <PersonAvatar name={row.sender} color={color} />
                      <span className="truncate font-semibold text-[var(--color-ink)]">
                        {row.sender}
                      </span>
                    </span>
                    <span className="tabular-nums shrink-0 text-xs font-semibold text-[var(--color-ink-muted)]">
                      {d.editsCount(row.count)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {hasForwards && (
          <div>
            <p className="text-[11px] font-medium text-[var(--color-ink-muted)]">
              {d.forwardsLabel}
            </p>
            <ul className="mt-2 divide-y divide-[var(--color-border)]">
              {forwardedBySender.slice(0, 4).map((row) => {
                const color = colorMap.get(row.sender) ?? FALLBACK_COLOR;
                const dimmed = spotlightSender !== null && spotlightSender !== row.sender;
                return (
                  <li
                    key={row.sender}
                    className={`flex items-center justify-between gap-2 py-2 text-sm transition-opacity duration-200 ${
                      dimmed ? 'opacity-40' : 'opacity-100'
                    }`}
                  >
                    <span className="inline-flex min-w-0 items-center gap-2">
                      <PersonAvatar name={row.sender} color={color} />
                      <span className="truncate font-semibold text-[var(--color-ink)]">
                        {row.sender}
                      </span>
                    </span>
                    <span className="tabular-nums shrink-0 text-xs font-semibold text-[var(--color-ink-muted)]">
                      {d.forwardsCount(row.count)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
