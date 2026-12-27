import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { getLocalizedAwards } from '../../analytics/awards';
import { renderStoryCardPng } from '../../export/renderStoryCardPng';
import { useI18n } from '../../i18n/I18nContext';
import type { ChatReport } from '../../types/chat';
import { buildStorySlides } from '../wrapped/buildStorySlides';

interface AwardsGridProps {
  report: ChatReport;
}

export function AwardsGrid({ report }: AwardsGridProps) {
  const { locale, t } = useI18n();
  const d = t.dashboard.awards;
  const [saving, setSaving] = useState(false);

  const awards = useMemo(() => getLocalizedAwards(report, locale), [report, locale]);

  const handleSavePoster = async (): Promise<void> => {
    if (saving) return;
    setSaving(true);
    try {
      const slides = buildStorySlides(report, locale);
      const poster = slides[slides.length - 1];
      const slug =
        report.meta.chatName
          .toLowerCase()
          .replace(/[^a-z0-9а-яё]+/gi, '-')
          .replace(/^-|-$/g, '') || 'chat';
      if (poster) {
        await renderStoryCardPng(poster, slug, locale);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--color-ink)]">
            {d.heading}
          </h2>
          <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">{d.subtitle}</p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={() => {
            void handleSavePoster();
          }}
          className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg bg-[var(--color-ink)] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#2A2C35] disabled:opacity-60"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{saving ? d.exporting : d.downloadPoster}</span>
        </button>
      </div>

      <div className="mt-7 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {awards.map((award) => (
          <div key={award.id} className="border-t-2 pt-4" style={{ borderColor: award.accent }}>
            <p className="text-sm font-semibold text-[var(--color-ink-muted)]">{award.title}</p>
            <p className="mt-1 font-display text-xl font-bold text-[var(--color-ink)]">
              {award.winner}
            </p>
            <p className="mt-1 font-display tabular-nums text-base font-bold" style={{ color: award.accent }}>
              {award.headlineStat}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-muted)]">
              {award.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
