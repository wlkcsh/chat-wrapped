import { formatNumber, formatSharePct } from '../../analytics/format';
import { useI18n } from '../../i18n/I18nContext';
import type { MediaBreakdownSummary } from '../../types/chat';
import { FALLBACK_COLOR, PersonAvatar, type ParticipantColor } from './participantPalette';

interface MediaBentoCardProps {
  media: MediaBreakdownSummary;
  colorMap: Map<string, ParticipantColor>;
  spotlightSender: string | null;
}

export function MediaBentoCard({
  media,
  colorMap,
  spotlightSender,
}: MediaBentoCardProps) {
  const { locale, t } = useI18n();
  const d = t.dashboard.extras;

  if (media.totalMedia <= 0) return null;

  const maxCount = Math.max(1, media.bySender[0]?.total ?? 1);
  const pills = [
    media.totalPhotos > 0 ? d.mediaPhotos(media.totalPhotos) : '',
    media.totalVideos > 0 ? d.mediaVideos(media.totalVideos) : '',
    media.totalGifs > 0 ? d.mediaGifs(media.totalGifs) : '',
    media.totalVoice > 0 ? d.mediaVoice(media.totalVoice) : '',
  ].filter(Boolean);

  return (
    <div className="bento-card flex flex-col justify-between p-5 sm:p-6">
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-bold tracking-tight text-[var(--color-ink)]">
            {d.mediaTitle}
          </h2>
          <span className="tabular-nums text-xs font-semibold text-[var(--color-ink-muted)]">
            {d.mediaTotal(media.totalMedia)}
          </span>
        </div>

        <ul className="mt-4 space-y-1.5">
          {media.bySender.slice(0, 5).map((row) => {
            const color = colorMap.get(row.sender) ?? FALLBACK_COLOR;
            const dimmed = spotlightSender !== null && spotlightSender !== row.sender;
            const pctWidth = Math.max(4, Math.min(100, (row.total / maxCount) * 100));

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
                      {formatNumber(row.total, locale)}
                    </span>
                    <span className="ml-1.5 text-xs text-[var(--color-ink-muted)]">
                      ({formatSharePct(row.total, row.sharePct)})
                    </span>
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {pills.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--color-border)] pt-3.5">
          {pills.map((label) => (
            <span
              key={label}
              className="inline-flex items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 py-1 text-xs font-semibold text-[var(--color-ink)]"
            >
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
