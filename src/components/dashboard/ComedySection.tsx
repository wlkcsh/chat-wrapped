import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { formatShortDate } from '../../analytics/format';
import { useI18n } from '../../i18n/I18nContext';
import type { ComedySummary } from '../../types/chat';
import { FALLBACK_COLOR, PersonAvatar, type ParticipantColor } from './participantPalette';

interface ComedySectionProps {
  comedy: ComedySummary;
  colorMap: Map<string, ParticipantColor>;
  spotlightSender: string | null;
}

export function ComedySection({ comedy, colorMap, spotlightSender }: ComedySectionProps) {
  const { locale, t } = useI18n();
  const d = t.dashboard.comedy;
  const [hideQuotes, setHideQuotes] = useState(false);

  if (comedy.topMoments.length === 0) return null;

  return (
    <section className="bento-card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-lg font-bold tracking-tight text-[var(--color-ink)]">
          {d.momentsHeading}
        </h2>
        <button
          type="button"
          onClick={() => setHideQuotes((prev) => !prev)}
          className="spring-press inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
        >
          {hideQuotes ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          <span>{hideQuotes ? d.showQuotes : d.hideQuotes}</span>
        </button>
      </div>

      {!hideQuotes && (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {comedy.topMoments.map((m, idx) => {
            const dimmed = spotlightSender !== null && spotlightSender !== m.sender;
            const color = colorMap.get(m.sender) ?? FALLBACK_COLOR;
            return (
              <blockquote
                key={`${m.sender}-${m.timestampMs}-${idx}`}
                className={`flex flex-col justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-4 transition-opacity duration-200 ${
                  dimmed ? 'opacity-40' : 'opacity-100'
                }`}
              >
                <p className="text-sm leading-relaxed text-[var(--color-ink)]">
                  &ldquo;{m.text}&rdquo;
                </p>
                <footer className="flex items-center justify-between gap-3">
                  <span className="inline-flex min-w-0 items-center gap-2">
                    <PersonAvatar name={m.sender} color={color} />
                    <span className="truncate text-xs font-semibold text-[var(--color-ink)]">
                      {m.sender}
                    </span>
                  </span>
                  <span className="tabular-nums shrink-0 text-xs text-[var(--color-ink-muted)]">
                    {d.laughsCount(m.laughRepliesCount)} · {formatShortDate(m.timestampMs, locale)}
                  </span>
                </footer>
              </blockquote>
            );
          })}
        </div>
      )}
    </section>
  );
}
