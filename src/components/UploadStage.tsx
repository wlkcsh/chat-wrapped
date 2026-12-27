import { useRef, useState } from 'react';
import { FileJson2, Loader2, Sparkles, Upload } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { ExportGuideSection } from './ExportGuideSection';
import { WipeCtaButton } from './ui/TactileButtons';

interface UploadStageProps {
  isProcessing: boolean;
  error: string | null;
  onFilesSelected: (files: FileList | File[]) => void;
  onLoadDemo: () => void;
}

export function UploadStage({
  isProcessing,
  error,
  onFilesSelected,
  onLoadDemo,
}: UploadStageProps) {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (event: React.DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setDragging(false);
    if (isProcessing) return;
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      onFilesSelected(event.dataTransfer.files);
    }
  };

  return (
    <main id="top">
      <section className="mx-auto max-w-5xl px-5 pb-12 pt-14 text-center sm:px-8 sm:pt-20">
        <h1 className="mx-auto max-w-4xl font-display text-[clamp(2.25rem,5.6vw,4.5rem)] font-extrabold leading-[1.04] tracking-[-0.035em] text-[var(--color-ink)]">
          {t.upload.headline}
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-[var(--color-ink-muted)]">
          {t.upload.subtitle}
        </p>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`mx-auto mt-10 max-w-3xl rounded-2xl border-2 border-dashed px-6 py-12 transition-[transform,background-color,border-color] duration-300 sm:px-12 sm:py-14 ${
            dragging
              ? 'scale-[1.01] border-[var(--color-accent)] bg-[var(--color-accent)]/10'
              : 'border-[var(--color-border)] bg-[var(--color-surface)]'
          }`}
          style={{ transitionTimingFunction: 'var(--spring-gentle)' }}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".json,.txt,application/json,text/plain"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onFilesSelected(e.target.files);
              }
              e.target.value = '';
            }}
          />

          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-surface-subtle)] text-[var(--color-ink)]">
            {isProcessing ? (
              <Loader2 className="h-6 w-6 animate-spin text-[var(--color-accent)]" />
            ) : (
              <FileJson2 className="h-6 w-6" />
            )}
          </div>

          <p className="mt-5 font-display text-lg font-bold text-[var(--color-ink)]">
            {isProcessing ? t.upload.processing : t.upload.dropPrompt}
          </p>
          <p className="mt-2 text-sm text-[var(--color-ink-muted)]">{t.upload.dropHint}</p>

          <div className="mt-7 flex flex-col items-center justify-center gap-4">
            <WipeCtaButton
              disabled={isProcessing}
              onClick={() => inputRef.current?.click()}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{t.upload.chooseFile}</span>
            </WipeCtaButton>

            <button
              type="button"
              disabled={isProcessing}
              onClick={onLoadDemo}
              className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[var(--color-ink-muted)] underline decoration-[var(--color-border)] underline-offset-4 transition-colors duration-150 hover:text-[var(--color-ink)]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.upload.loadDemo}</span>
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mx-auto mt-6 max-w-xl rounded-lg border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-4 py-3 text-left text-sm text-[var(--color-danger-text)]"
            >
              {error}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        <div className="grid gap-8 border-t border-[var(--color-border)] pt-10 sm:grid-cols-3">
          <div>
            <h3 className="font-display text-base font-bold text-[var(--color-ink)]">
              {t.upload.pillar1Title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
              {t.upload.pillar1Body}
            </p>
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-[var(--color-ink)]">
              {t.upload.pillar2Title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
              {t.upload.pillar2Body}
            </p>
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-[var(--color-ink)]">
              {t.upload.pillar3Title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
              {t.upload.pillar3Body}
            </p>
          </div>
        </div>
      </section>

      <ExportGuideSection />
    </main>
  );
}
