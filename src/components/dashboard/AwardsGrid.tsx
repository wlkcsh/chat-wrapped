import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { getLocalizedAwards } from '../../analytics/awards';
import { renderStoryCardPng } from '../../export/renderStoryCardPng';
import { useI18n } from '../../i18n/I18nContext';
import type { ChatReport } from '../../types/chat';
import { WipeCtaButton } from '../ui/TactileButtons';
import { buildStorySlides } from '../wrapped/buildStorySlides';
import { FALLBACK_COLOR, PersonAvatar, type ParticipantColor } from './participantPalette';

interface AwardsGridProps {
  report: ChatReport;
  colorMap: Map<string, ParticipantColor>;
  spotlightSender: string | null;
}

export function AwardsGrid({ report, colorMap, spotlightSender }: AwardsGridProps) {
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
          .replace(/[^a-z0-9а-яёәғқңөүўҳ]+/gi, '-')
          .replace(/^-|-$/g, '') || 'chat';
      if (poster) {
        await renderStoryCardPng(poster, slug, locale);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <section id="dash-awards" className="scroll-mt-20">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-[var(--color-ink)]">
            {d.heading}
          </h2>
          <p className="mt-0.5 text-sm text-[var(--color-ink-muted)]">{d.subtitle}</p>
        </div>

        <WipeCtaButton disabled={saving} onClick={() => void handleSavePoster()} className="w-fit px-5 py-2.5">
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{saving ? d.exporting : d.downloadPoster}</span>
        </WipeCtaButton>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {awards.map((award) => {
          const dimmed = spotlightSender !== null && spotlightSender !== award.winner;
          const color = colorMap.get(award.winner) ?? FALLBACK_COLOR;
          return (
            <div
              key={award.id}
              className={`bento-card bento-card-interactive overflow-hidden transition-opacity duration-200 ${
                dimmed ? 'opacity-40' : 'opacity-100'
              }`}
            >
              <div className="h-1 w-full" style={{ backgroundColor: award.accent }} aria-hidden="true" />
              <div className="p-5">
                <p className="text-xs font-semibold text-[var(--color-ink-muted)]">{award.title}</p>
                <div className="mt-2.5 flex items-center gap-2.5">
                  <PersonAvatar name={award.winner} color={color} />
                  <p className="truncate font-display text-base font-bold text-[var(--color-ink)]">
                    {award.winner}
                  </p>
                </div>
                <p
                  className="mt-3 font-display tabular-nums text-lg font-extrabold"
                  style={{ color: award.accent }}
                >
                  {award.headlineStat}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  {award.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
