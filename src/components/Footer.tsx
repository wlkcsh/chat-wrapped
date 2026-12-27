import { GitBranch, Send } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

const LINK_CLASSES =
  'spring-press inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] transition-colors duration-150 hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]';

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="mt-auto border-t border-[var(--color-border)] bg-[var(--color-canvas)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-6 text-sm text-[var(--color-ink-muted)] sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <p>{t.footer.privacyNote}</p>
          <p className="text-xs opacity-80">{t.footer.languagesNote}</p>
        </div>

        <div
          role="group"
          aria-label={t.footer.feedbackAria}
          className="flex flex-wrap items-center gap-2"
        >
          <span className="mr-1 text-xs font-medium text-[var(--color-ink-muted)]">
            {t.footer.feedbackLabel}
          </span>
          <a
            href="https://t.me/wlkcsh"
            target="_blank"
            rel="noreferrer"
            className={LINK_CLASSES}
          >
            <Send className="h-3.5 w-3.5 text-[var(--color-accent)]" aria-hidden="true" />
            <span>Telegram</span>
            <span className="text-[var(--color-ink-muted)]">@wlkcsh</span>
          </a>
          <a
            href="https://github.com/wlkcsh"
            target="_blank"
            rel="noreferrer"
            className={LINK_CLASSES}
          >
            <GitBranch
              className="h-3.5 w-3.5 text-[var(--color-ink-muted)]"
              aria-hidden="true"
            />
            <span>GitHub</span>
            <span className="text-[var(--color-ink-muted)]">@wlkcsh</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
