import { formatNumber, formatSharePct } from '../../analytics/format';
import { useI18n } from '../../i18n/I18nContext';
import type { StickersSummary } from '../../types/chat';
import { FALLBACK_COLOR, PersonAvatar, type ParticipantColor } from './participantPalette';

interface StickersBentoCardProps {
  stickers: StickersSummary;
  colorMap: Map<string, ParticipantColor>;
  spotlightSender: string | null;
}

export function StickersBentoCard({
  stickers,
  colorMap,
  spotlightSender,
}: StickersBentoCardProps) {
  const { locale, t } = useI18n();
  const d = t.dashboard.extras;

  if (stickers.totalStickers <= 0) return null;

  const maxCount = Math.max(1, stickers.bySender[0]?.count ?? 1);

  return (
    <div className="bento-card flex flex-col justify-between p-5 sm:p-6">
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-bold tracking-tight text-[var(--color-ink)]">
            {d.stickersTitle}
          </h2>
          <span className="tabular-nums text-xs font-semibold text-[var(--color-ink-muted)]">
            {d.stickersTotal(stickers.totalStickers)}
          </span>
        </div>

        <ul className="mt-4 space-y-1.5">
          {stickers.bySender.slice(0, 5).map((row) => {
            const color = colorMap.get(row.sender) ?? FALLBACK_COLOR;
            const dimmed = spotlightSender !== null && spotlightSender !== row.sender;
            const pctWidth = Math.max(4, Math.min(100, (row.count / maxCount) * 100));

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
                    {row.favoriteEmoji && (
                      <span className="shrink-0 text-sm" aria-hidden="true">
                        {row.favoriteEmoji}
                      </span>
                    )}
                  </span>
                  <span className="tabular-nums shrink-0 text-right">
                    <span className="font-semibold text-[var(--color-ink)]">
                      {formatNumber(row.count, locale)}
                    </span>
                    <span className="ml-1.5 text-xs text-[var(--color-ink-muted)]">
                      ({formatSharePct(row.count, row.sharePct)})
                    </span>
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {stickers.topEmojis.length > 0 && (
        <div className="mt-4 border-t border-[var(--color-border)] pt-3.5">
          <p className="text-[11px] font-medium text-[var(--color-ink-muted)]">
            {d.topStickerVibes}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {stickers.topEmojis.map((item) => (
              <span
                key={item.label}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 py-1 text-xs font-semibold text-[var(--color-ink)]"
              >
                <span>{item.label}</span>
                <span className="tabular-nums text-[var(--color-ink-muted)]">{item.count}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
