import { Lock, Moon, Sun } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import type { Locale } from '../i18n/types';
import { useTheme } from '../theme/ThemeContext';

interface HeaderProps {
  onOpenPrivacy: () => void;
  showGuideLink: boolean;
}

const LOCALES: Locale[] = ['en', 'ru', 'kaa'];

export function Header({ onOpenPrivacy, showGuideLink }: HeaderProps) {
  const { locale, setLocale, t } = useI18n();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="apple-glass-chrome sticky top-0 z-30">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
        <a
          href="#top"
          className="font-display shrink-0 text-lg font-extrabold tracking-tight text-[var(--color-ink)] sm:text-xl"
        >
          ChatWrapped
        </a>

        <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-5">
          {showGuideLink && (
            <a
              href="#export-guide"
              className="hidden text-sm font-medium text-[var(--color-ink-muted)] transition-colors duration-150 hover:text-[var(--color-ink)] md:inline"
            >
              {t.header.howToExport}
            </a>
          )}
          <button
            type="button"
            aria-label={t.header.privacyProof}
            onClick={onOpenPrivacy}
            className="inline-flex min-h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-medium text-[var(--color-ink-muted)] transition-colors duration-150 hover:text-[var(--color-ink)] sm:min-h-0 sm:min-w-0 sm:px-0"
          >
            <Lock className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{t.header.privacyProof}</span>
          </button>
          <a
            href="https://github.com/wlkcsh/chat-wrapped"
            target="_blank"
            rel="noreferrer"
            className="hidden shrink-0 text-sm font-medium text-[var(--color-ink-muted)] transition-colors duration-150 hover:text-[var(--color-ink)] sm:inline"
          >
            GitHub
          </a>
          <button
            type="button"
            aria-label={t.header.toggleThemeAria}
            onClick={(e) => toggleTheme(e.currentTarget)}
            className="spring-press inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-ink)] hover:bg-[var(--color-surface)]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <div
            role="group"
            aria-label={t.header.languageAria}
            className="inline-flex shrink-0 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-0.5"
          >
            {LOCALES.map((code) => {
              const active = locale === code;
              return (
                <button
                  key={code}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setLocale(code)}
                  className={`spring-press cursor-pointer rounded px-1.5 py-1 text-xs font-semibold uppercase sm:px-2 ${
                    active
                      ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                      : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {code}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
}
