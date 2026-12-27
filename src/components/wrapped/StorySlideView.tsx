import type { StorySlide } from './buildStorySlides';

interface StorySlideViewProps {
  slide: StorySlide;
  slideIndex?: number;
  totalSlides?: number;
  isActive?: boolean;
}

export function StorySlideView({
  slide,
  slideIndex = 0,
  totalSlides = 0,
  isActive = true,
}: StorySlideViewProps) {
  return (
    <article
      className={`relative flex h-full min-h-[430px] flex-col justify-between overflow-hidden rounded-3xl px-6 py-6 ring-1 ring-white/12 sm:min-h-[455px] sm:px-9 sm:py-7 ${
        isActive ? 'shadow-xl' : 'shadow-sm'
      }`}
      style={{ backgroundColor: slide.bg, color: slide.fg }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/[0.06]"
      />

      <div className="relative z-10 flex flex-1 flex-col gap-4">
        {totalSlides > 1 && (
          <div aria-hidden="true" className="flex items-center gap-1.5">
            {Array.from({ length: totalSlides }).map((_, idx) => (
              <span
                key={idx}
                className="h-1 flex-1 rounded-full transition-opacity duration-200"
                style={{
                  backgroundColor:
                    idx <= slideIndex ? slide.fg : 'rgba(255,255,255,0.24)',
                  opacity: idx === slideIndex ? 1 : idx < slideIndex ? 0.85 : 1,
                }}
              />
            ))}
          </div>
        )}

        <div>
          <p className="text-sm font-semibold" style={{ color: slide.muted }}>
            {slide.title}
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            {slide.headline}
          </h2>
          <p className="mt-1.5 max-w-xl text-sm sm:text-base" style={{ color: slide.muted }}>
            {slide.subtitle}
          </p>
        </div>

        <div className="border-t pt-4" style={{ borderColor: slide.barTrack }}>
          <div className="font-display tabular-nums text-4xl font-extrabold tracking-tight sm:text-5xl">
            {slide.bigValue}
          </div>
          <p className="mt-1 text-sm" style={{ color: slide.muted }}>
            {slide.bigLabel}
          </p>
        </div>

        {slide.rows.length > 0 && (
          <ul className="space-y-3">
            {slide.rows.map((row) => (
              <li key={row.label}>
                <div className="flex items-baseline justify-between gap-4 text-sm sm:text-[15px]">
                  <span className="truncate font-semibold">{row.label}</span>
                  <span className="tabular-nums shrink-0 font-display font-bold">{row.value}</span>
                </div>
                <div
                  className="mt-1.5 h-2 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: slide.barTrack }}
                >
                  <div
                    className="h-full rounded-full transition-[width] duration-300"
                    style={{
                      width: `${Math.max(4, Math.min(100, row.pct))}%`,
                      backgroundColor: slide.barFill,
                    }}
                  />
                </div>
                {row.sublabel && (
                  <p className="mt-1 text-xs" style={{ color: slide.muted }}>
                    {row.sublabel}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}

        {slide.quote && (
          <blockquote
            className="rounded-xl px-4 py-3 text-sm"
            style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
          >
            <p className="font-medium leading-relaxed">&ldquo;{slide.quote.text}&rdquo;</p>
            <footer className="mt-1 text-xs" style={{ color: slide.muted }}>
              {slide.quote.author} · {slide.quote.note}
            </footer>
          </blockquote>
        )}
      </div>

      <p className="relative z-10 pt-4 text-xs sm:text-sm" style={{ color: slide.muted }}>
        {slide.footnote}
      </p>
    </article>
  );
}
