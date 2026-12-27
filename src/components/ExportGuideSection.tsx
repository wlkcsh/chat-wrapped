import { useState } from 'react';
import { useI18n } from '../i18n/I18nContext';
import type { PlatformKey } from '../i18n/types';

const KEYS: PlatformKey[] = ['telegram', 'instagram', 'discord', 'whatsapp'];

export function ExportGuideSection() {
  const { t } = useI18n();
  const [active, setActive] = useState<PlatformKey>('telegram');
  const guide = t.exportGuide.platforms[active];

  return (
    <section id="export-guide" className="mx-auto max-w-4xl scroll-mt-20 px-5 py-16 sm:px-8 sm:py-20">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--color-ink)]">
          {t.exportGuide.heading}
        </h2>

        <div
          role="tablist"
          aria-label={t.exportGuide.tablistAria}
          className="no-scrollbar inline-flex max-w-full overflow-x-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-1"
        >
          {KEYS.map((key) => {
            const selected = key === active;
            return (
              <button
                key={key}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActive(key)}
                className={`shrink-0 cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 ${
                  selected
                    ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                    : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                {t.exportGuide.platforms[key].label}
              </button>
            );
          })}
        </div>
      </div>

      <div role="tabpanel" className="mt-8 border-t border-[var(--color-border)] pt-8">
        <p className="text-sm font-medium text-[var(--color-ink-muted)]">
          {t.exportGuide.expectedFile}{' '}
          <code className="font-semibold text-[var(--color-ink)]">{guide.fileHint}</code>
        </p>
        <ol className="mt-5 grid gap-5 sm:grid-cols-2">
          {guide.steps.map((step, idx) => (
            <li key={step} className="flex gap-4">
              <span className="font-display tabular-nums text-sm font-bold text-[var(--color-accent)]">
                {idx + 1}.
              </span>
              <p className="text-[15px] leading-relaxed text-[var(--color-ink)]">{step}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
