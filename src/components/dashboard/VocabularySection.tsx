import { useI18n } from '../../i18n/I18nContext';
import type { VocabularySummary } from '../../types/chat';
import { FluidSwitch } from '../ui/TactileButtons';

interface VocabularySectionProps {
  vocabulary: VocabularySummary;
  includeStopwords: boolean;
  onToggleStopwords: (value: boolean) => void;
  participants: string[];
  onSelectWord?: (word: string) => void;
}

export function VocabularySection({
  vocabulary,
  includeStopwords,
  onToggleStopwords,
  participants,
  onSelectWord,
}: VocabularySectionProps) {
  const { t } = useI18n();
  const d = t.dashboard.vocabulary;
  const maxWord = Math.max(1, vocabulary.topWords[0]?.count ?? 1);

  return (
    <section className="border-b border-[var(--color-border)] py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--color-ink)]">
            {d.heading}
          </h2>
          <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">{d.subtitle}</p>
        </div>

        <FluidSwitch
          checked={includeStopwords}
          onChange={onToggleStopwords}
          label={d.includeFillers}
        />
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold text-[var(--color-ink)]">{d.topWords}</h3>
          <ul className="mt-4 space-y-2.5">
            {vocabulary.topWords.slice(0, 12).map((item) => (
              <li key={item.label} className="flex items-center gap-3 text-sm">
                {onSelectWord ? (
                  <button
                    type="button"
                    onClick={() => onSelectWord(item.label)}
                    className="w-28 shrink-0 cursor-pointer truncate text-left font-medium text-[var(--color-ink)] underline-offset-4 hover:text-[var(--color-accent)] hover:underline"
                  >
                    {item.label}
                  </button>
                ) : (
                  <span className="w-28 shrink-0 truncate font-medium text-[var(--color-ink)]">
                    {item.label}
                  </span>
                )}
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--color-surface-subtle)]">
                  <div
                    className="h-full rounded-full bg-[#5B21B6]"
                    style={{ width: `${Math.max(3, (item.count / maxWord) * 100)}%` }}
                  />
                </div>
                <span className="tabular-nums w-10 shrink-0 text-right text-[var(--color-ink-muted)]">
                  {item.count}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-8">
          <div>
            <h3 className="text-sm font-semibold text-[var(--color-ink)]">{d.topEmojis}</h3>
            {vocabulary.topEmojis.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-5">
                {vocabulary.topEmojis.slice(0, 10).map((e) =>
                  onSelectWord ? (
                    <button
                      key={e.label}
                      type="button"
                      onClick={() => onSelectWord(e.label)}
                      className="spring-press flex cursor-pointer items-baseline gap-1.5 rounded-lg px-1.5 py-0.5 hover:bg-[var(--color-surface-subtle)]"
                    >
                      <span className="text-2xl leading-none">{e.label}</span>
                      <span className="tabular-nums text-sm font-medium text-[var(--color-ink-muted)]">
                        {e.count}
                      </span>
                    </button>
                  ) : (
                    <div key={e.label} className="flex items-baseline gap-1.5">
                      <span className="text-2xl leading-none">{e.label}</span>
                      <span className="tabular-nums text-sm font-medium text-[var(--color-ink-muted)]">
                        {e.count}
                      </span>
                    </div>
                  ),
                )}
              </div>
            ) : (
              <p className="mt-3 text-sm text-[var(--color-ink-muted)]">{d.noEmojis}</p>
            )}
          </div>

          {vocabulary.topBigrams.length > 0 && (
            <div className="border-t border-[var(--color-border)] pt-6">
              <h3 className="text-sm font-semibold text-[var(--color-ink)]">{d.topBigrams}</h3>
              <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {vocabulary.topBigrams.slice(0, 8).map((b) => (
                  <li key={b.label} className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="truncate text-[var(--color-ink)]">{b.label}</span>
                    <span className="tabular-nums text-[var(--color-ink-muted)]">{b.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="border-t border-[var(--color-border)] pt-6">
            <h3 className="text-sm font-semibold text-[var(--color-ink)]">{d.signatureWords}</h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              {participants.slice(0, 6).map((name) => {
                const sig = vocabulary.signatureWordsBySender[name] ?? [];
                return (
                  <li key={name} className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                    <span className="w-28 shrink-0 font-semibold text-[var(--color-ink)]">{name}</span>
                    <span className="text-[var(--color-ink-muted)]">
                      {sig.length > 0 ? sig.map((w) => w.word).join(', ') : d.notEnoughUnique}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
