import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { en } from './en';
import { ru } from './ru';
import type { Locale, TranslationDictionary } from './types';

const STORAGE_KEY = 'chatwrapped.locale';

const DICTIONARIES: Record<Locale, TranslationDictionary> = { en, ru };

function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'ru') return saved;
  } catch {
    // Ignore storage access errors in restricted modes
  }
  const navLang = window.navigator.language?.toLowerCase() ?? '';
  return navLang.startsWith('ru') ? 'ru' : 'en';
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TranslationDictionary;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(detectInitialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = DICTIONARIES[locale].pageTitle;
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Ignore storage access errors
    }
  }, [locale]);

  const setLocale = (next: Locale): void => {
    setLocaleState(next);
  };

  return (
    <I18nContext.Provider value={{ locale, setLocale, t: DICTIONARIES[locale] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}
