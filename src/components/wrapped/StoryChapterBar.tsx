import { useEffect, useId, useRef, useState } from 'react';
import { BarChart3, Check, ChevronLeft, ChevronRight, ChevronUp, Download } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { GlassActionButton, WipeCtaButton } from '../ui/TactileButtons';
import type { StorySlide } from './buildStorySlides';

interface StoryControlDockProps {
  slides: StorySlide[];
  activeIndex: number;
  isFirst: boolean;
  isLast: boolean;
  saving: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
  onDownload: () => void;
  onOpenDashboard: () => void;
}

export function StoryControlDock({
  slides,
  activeIndex,
  isFirst,
  isLast,
  saving,
  onPrev,
  onNext,
  onSelect,
  onDownload,
  onOpenDashboard,
}: StoryControlDockProps) {
  const { t } = useI18n();
  const listboxId = useId();
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const current = slides[activeIndex];

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent): void => {
      if (menuRef.current && event.target instanceof Node && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className="mx-auto mt-3 flex max-w-2xl flex-wrap items-center justify-center gap-3 px-4 sm:mt-4">
      <div
        ref={menuRef}
        className="apple-glass-pill relative inline-flex items-center gap-1 rounded-full p-1.5"
      >
        <button
          type="button"
          disabled={isFirst}
          onClick={onPrev}
          aria-label={t.wrapped.prevAria}
          className="spring-press inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={menuOpen}
          aria-controls={listboxId}
          aria-label={t.wrapped.chaptersAria}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="spring-press inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: current?.bg }}
          />
          <span className="tabular-nums text-[var(--color-ink-muted)]">
            {activeIndex + 1} / {slides.length}
          </span>
          <span>{current?.shortLabel}</span>
          <ChevronUp
            className={`h-3.5 w-3.5 text-[var(--color-ink-muted)] transition-transform duration-200 ${
              menuOpen ? 'rotate-180' : ''
            }`}
            style={{ transitionTimingFunction: 'var(--spring-snappy)' }}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          disabled={isLast}
          onClick={onNext}
          aria-label={t.wrapped.nextAria}
          className="spring-press inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        {menuOpen && (
          <div
            id={listboxId}
            role="listbox"
            aria-label={t.wrapped.chaptersAria}
            className="popover-materialize-up absolute bottom-full left-1/2 z-40 mb-2 max-h-[60dvh] w-[min(16rem,calc(100vw-2rem))] -translate-x-1/2 overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 shadow-xl"
          >
            {slides.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onSelect(idx);
                    setMenuOpen(false);
                  }}
                  className={`spring-press flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm hover:bg-[var(--color-surface-subtle)] ${
                    active ? 'bg-[var(--color-surface-subtle)] font-semibold text-[var(--color-ink)]' : 'font-medium text-[var(--color-ink)]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: slide.bg }}
                    />
                    <span className="tabular-nums text-xs text-[var(--color-ink-muted)]">{idx + 1}</span>
                    <span className="truncate">{slide.title}</span>
                  </span>
                  {active && (
                    <Check
                      className="animate-check-pop h-4 w-4 shrink-0 text-[var(--color-accent)]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <GlassActionButton disabled={saving} onClick={onDownload}>
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>{saving ? t.wrapped.saving : t.wrapped.savePng}</span>
      </GlassActionButton>

      {isLast && (
        <WipeCtaButton onClick={onOpenDashboard} className="px-5 py-2.5">
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          <span>{t.wrapped.exploreDashboard}</span>
        </WipeCtaButton>
      )}
    </div>
  );
}
