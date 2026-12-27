import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { renderStoryCardPng } from '../../export/renderStoryCardPng';
import { useI18n } from '../../i18n/I18nContext';
import type { ChatReport } from '../../types/chat';
import { GlassActionButton } from '../ui/TactileButtons';
import { buildStorySlides } from './buildStorySlides';
import { StoryControlDock } from './StoryChapterBar';
import { StorySlideView } from './StorySlideView';
import { useFluidCarousel } from './useFluidCarousel';

interface WrappedDeckProps {
  report: ChatReport;
  onOpenDashboard: () => void;
}

export function WrappedDeck({ report, onOpenDashboard }: WrappedDeckProps) {
  const { locale, t } = useI18n();
  const slides = useMemo(() => buildStorySlides(report, locale), [report, locale]);
  const [index, setIndex] = useState(0);
  const [saving, setSaving] = useState(false);

  const carousel = useFluidCarousel(slides.length, setIndex);
  const safeIndex = Math.min(index, slides.length - 1);
  const current = slides[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === slides.length - 1;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;

      if (event.key === 'ArrowRight') {
        carousel.goToSlide(safeIndex + 1);
      } else if (event.key === 'ArrowLeft') {
        carousel.goToSlide(safeIndex - 1);
      } else if (/^[1-9]$/.test(event.key)) {
        const targetIdx = Number(event.key) - 1;
        if (targetIdx < slides.length) carousel.goToSlide(targetIdx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [carousel, safeIndex, slides.length]);

  const handleDownload = async (): Promise<void> => {
    if (saving || !current) return;
    setSaving(true);
    try {
      const slug =
        report.meta.chatName
          .toLowerCase()
          .replace(/[^a-z0-9а-яёәғқңөүўҳ]+/gi, '-')
          .replace(/^-|-$/g, '') || 'chat';
      await renderStoryCardPng(current, slug, locale);
    } finally {
      setSaving(false);
    }
  };

  if (!current) return null;

  return (
    <main className="w-full overflow-hidden py-3 sm:py-4">
      <div
        ref={carousel.stageRef}
        className="relative w-full select-none overflow-hidden py-2 touch-pan-y cursor-grab active:cursor-grabbing"
        {...carousel.handlers}
      >
        <div className="pointer-events-none absolute inset-y-0 left-[max(0.75rem,calc(50%-min(43vw,270px)-62px))] z-20 hidden items-center md:flex">
          <GlassActionButton
            round
            disabled={isFirst}
            ariaLabel={t.wrapped.prevAria}
            onClick={() => carousel.goToSlide(safeIndex - 1)}
            className="pointer-events-auto"
          >
            <ChevronLeft className="h-5 w-5" />
          </GlassActionButton>
        </div>

        <div
          ref={carousel.trackRef}
          className="flex items-stretch gap-4 px-[max(1.25rem,calc(50%-min(43vw,270px)))] will-change-transform sm:gap-14"
        >
          {slides.map((slide, idx) => {
            const active = idx === safeIndex;
            return (
              <div
                key={slide.id}
                ref={(el) => {
                  carousel.cardRefs.current[idx] = el;
                }}
                onClick={() => {
                  if (carousel.draggedRef.current) return;
                  if (!active) carousel.goToSlide(idx);
                }}
                className={`flex w-[min(86vw,540px)] shrink-0 flex-col will-change-[transform,opacity] ${
                  active ? '' : 'cursor-pointer'
                }`}
              >
                <StorySlideView
                  slide={slide}
                  slideIndex={idx}
                  totalSlides={slides.length}
                  isActive={active}
                />
              </div>
            );
          })}
        </div>

        <div className="pointer-events-none absolute inset-y-0 right-[max(0.75rem,calc(50%-min(43vw,270px)-62px))] z-20 hidden items-center md:flex">
          <GlassActionButton
            round
            disabled={isLast}
            ariaLabel={t.wrapped.nextAria}
            onClick={() => carousel.goToSlide(safeIndex + 1)}
            className="pointer-events-auto"
          >
            <ChevronRight className="h-5 w-5" />
          </GlassActionButton>
        </div>
      </div>

      <StoryControlDock
        slides={slides}
        activeIndex={safeIndex}
        isFirst={isFirst}
        isLast={isLast}
        saving={saving}
        onPrev={() => carousel.goToSlide(safeIndex - 1)}
        onNext={() => carousel.goToSlide(safeIndex + 1)}
        onSelect={(idx) => carousel.goToSlide(idx)}
        onDownload={() => void handleDownload()}
        onOpenDashboard={onOpenDashboard}
      />

      <p className="mt-2 hidden text-center text-xs text-[var(--color-ink-muted)] md:block">
        {t.wrapped.tapHint}
      </p>
    </main>
  );
}
