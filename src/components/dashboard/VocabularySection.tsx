import { useI18n } from '../../i18n/I18nContext';
import type { VocabularySummary } from '../../types/chat';
import { FluidSwitch } from '../ui/TactileButtons';
import { FALLBACK_COLOR, PersonAvatar, type ParticipantColor } from './participantPalette';

interface VocabularySectionProps {
  vocabulary: VocabularySummary;
  includeStopwords: boolean;
  onToggleStopwords: (value: boolean) => void;
  onSelectWord: (word: string) => void;
}

export function VocabularySection({
  vocabulary,
  includeStopwords,
  onToggleStopwords,
  onSelectWord,
}: VocabularySectionProps) {
  const { t } = useI18n();
  const d = t.dashboard.vocabulary;
  const maxWord = Math.max(1, vocabulary.topWords[0]?.count ?? 1);

  return (
    <div className="bento-card flex flex-col justify-between p-5 sm:p-6 lg:col-span-5">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight text-[var(--color-ink)]">
              {d.topWords}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">{d.subtitle}</p>
          </div>
          <FluidSwitch
            checked={includeStopwords}
            onChange={onToggleStopwords}
            label={d.includeFillers}
          />
        </div>

        <ul className="mt-4 space-y-1.5">
          {vocabulary.topWords.slice(0, 10).map((item) => {
            const pct = Math.max(6, (item.count / maxWord) * 100);
            return (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => onSelectWord(item.label)}
                  className="group relative flex w-full cursor-pointer items-center justify-between overflow-hidden rounded-lg px-2.5 py-1.5 text-left text-sm"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 rounded-lg bg-[#6D28D9]/[0.10] transition-[background-color] duration-150 group-hover:bg-[#6D28D9]/[0.17]"
                    style={{ width: `${pct}%` }}
                  />
                  <span className="relative z-10 truncate font-medium text-[var(--color-ink)]">
                    {item.label}
                  </span>
                  <span className="tabular-nums relative z-10 shrink-0 text-xs font-semibold text-[var(--color-ink-muted)]">
                    {item.count}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {vocabulary.topEmojis.length > 0 && (
        <div className="mt-5 border-t border-[var(--color-border)] pt-4">
          <p className="text-xs font-semibold text-[var(--color-ink-muted)]">{d.topEmojis}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {vocabulary.topEmojis.slice(0, 10).map((e) => (
              <button
                key={e.label}
                type="button"
                onClick={() => onSelectWord(e.label)}
                className="spring-press inline-flex cursor-pointer items-baseline gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 py-1 hover:bg-[var(--color-surface-subtle)]"
              >
                <span className="text-base leading-none">{e.label}</span>
                <span className="tabular-nums text-xs font-semibold text-[var(--color-ink-muted)]">
                  {e.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface PhrasesAndSignaturesProps {
  vocabulary: VocabularySummary;
  participants: string[];
  colorMap: Map<string, ParticipantColor>;
  spotlightSender: string | null;
  onSelectWord: (word: string) => void;
}

export function PhrasesAndSignatures({
  vocabulary,
  participants,
  colorMap,
  spotlightSender,
  onSelectWord,
}: PhrasesAndSignaturesProps) {
  const { t } = useI18n();
  const d = t.dashboard.vocabulary;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="bento-card p-5 sm:p-6">
        <h3 className="font-display text-base font-bold text-[var(--color-ink)]">
          {d.signatureWords}
        </h3>
        <ul className="mt-4 divide-y divide-[var(--color-border)]">
          {participants.slice(0, 6).map((name) => {
            const sig = vocabulary.signatureWordsBySender[name] ?? [];
            const dimmed = spotlightSender !== null && spotlightSender !== name;
            return (
              <li
                key={name}
                className={`flex items-center justify-between gap-3 py-2.5 transition-opacity duration-200 ${
                  dimmed ? 'opacity-40' : 'opacity-100'
                }`}
              >
                <span className="inline-flex min-w-0 items-center gap-2.5">
                  <PersonAvatar name={name} color={colorMap.get(name) ?? FALLBACK_COLOR} />
                  <span className="truncate text-sm font-semibold text-[var(--color-ink)]">{name}</span>
                </span>
                <div className="flex flex-wrap justify-end gap-1.5">
                  {sig.length > 0 ? (
                    sig.slice(0, 4).map((w) => (
                      <button
                        key={w.word}
                        type="button"
                        onClick={() => onSelectWord(w.word)}
                        className="cursor-pointer rounded-md bg-[var(--color-surface-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-border)]"
                      >
                        {w.word}
                      </button>
                    ))
                  ) : (
                    <span className="text-xs text-[var(--color-ink-muted)]">{d.notEnoughUnique}</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="bento-card p-5 sm:p-6">
        <h3 className="font-display text-base font-bold text-[var(--color-ink)]">
          {d.topBigrams}
        </h3>
        {vocabulary.topBigrams.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {vocabulary.topBigrams.slice(0, 12).map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={() => onSelectWord(b.label)}
                className="spring-press inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 py-1.5 text-sm hover:bg-[var(--color-surface-subtle)]"
              >
                <span className="font-medium text-[var(--color-ink)]">{b.label}</span>
                <span className="tabular-nums text-xs font-semibold text-[var(--color-ink-muted)]">
                  {b.count}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-[var(--color-ink-muted)]">{d.notEnoughUnique}</p>
        )}
      </div>
    </div>
  );
}
