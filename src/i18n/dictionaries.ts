import { en } from './en';
import { kaa } from './kaa';
import { ru } from './ru';
import type { Locale, TranslationDictionary } from './types';

export const DICTIONARIES: Record<Locale, TranslationDictionary> = { en, ru, kaa };

export function getDictionary(locale: Locale): TranslationDictionary {
  return DICTIONARIES[locale] ?? en;
}
