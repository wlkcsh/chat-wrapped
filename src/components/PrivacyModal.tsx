import { X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

interface PrivacyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyModal({ open, onClose }: PrivacyModalProps) {
  const { t } = useI18n();
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="modal-materialize w-full max-w-lg rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2
            id="privacy-modal-title"
            className="font-display text-2xl font-bold tracking-tight text-[var(--color-ink)]"
          >
            {t.privacyModal.title}
          </h2>
          <button
            type="button"
            aria-label={t.privacyModal.closeAria}
            onClick={onClose}
            className="cursor-pointer rounded-md p-1.5 text-[var(--color-ink-muted)] transition-colors duration-150 hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-muted)]">
          {t.privacyModal.intro}
        </p>

        <ol className="mt-5 space-y-4 border-t border-[var(--color-border)] pt-5 text-sm leading-relaxed text-[var(--color-ink)]">
          <li>
            <strong>{t.privacyModal.step1Title}</strong> {t.privacyModal.step1Body}
          </li>
          <li>
            <strong>{t.privacyModal.step2Title}</strong> {t.privacyModal.step2BodyPrefix}
            <code className="rounded bg-[var(--color-surface-subtle)] px-1.5 py-0.5 text-xs">
              connect-src &apos;none&apos;
            </code>
            {t.privacyModal.step2BodySuffix}
          </li>
          <li>
            <strong>{t.privacyModal.step3Title}</strong> {t.privacyModal.step3Body}
          </li>
        </ol>

        <div className="mt-7 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="spring-press cursor-pointer rounded-full bg-[var(--color-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--color-canvas)] hover:opacity-90"
          >
            {t.privacyModal.confirm}
          </button>
        </div>
      </div>
    </div>
  );
}
