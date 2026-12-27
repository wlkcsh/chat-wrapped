const APOSTROPHE_VARIANTS = /[’‘ʻʼ`]/g;
const KAA_LATIN_APOSTROPHE = /([agnoui])'/gi;

const DIACRITIC_MAP: Record<string, string> = {
  // Karakalpak Cyrillic -> everyday Russian-keyboard Cyrillic
  ә: 'а',
  ғ: 'г',
  қ: 'к',
  ң: 'н',
  ө: 'о',
  ү: 'у',
  ў: 'у',
  ҳ: 'х',
  // Russian
  ё: 'е',
  // Karakalpak Latin diacritics -> plain ASCII
  á: 'a',
  ǵ: 'g',
  ń: 'n',
  ó: 'o',
  ú: 'u',
  ı: 'i',
};

const DIACRITIC_REGEX = /[әғқңөүўҳёáǵńóúı]/g;

export function normalizeApostrophes(text: string): string {
  if (!text) return text;
  APOSTROPHE_VARIANTS.lastIndex = 0;
  if (!APOSTROPHE_VARIANTS.test(text)) return text;
  APOSTROPHE_VARIANTS.lastIndex = 0;
  return text.replace(APOSTROPHE_VARIANTS, "'");
}

export function foldDiacritics(text: string): string {
  if (!text) return text;
  const lowered = text.toLowerCase();
  let hasNonAscii = false;
  for (let i = 0; i < lowered.length; i += 1) {
    if (lowered.charCodeAt(i) > 127) {
      hasNonAscii = true;
      break;
    }
  }
  if (!hasNonAscii) return lowered;
  return lowered.replace(DIACRITIC_REGEX, (ch) => DIACRITIC_MAP[ch] ?? ch);
}

/**
 * Strips Karakalpak Latin digraph apostrophes (g' -> g, o' -> o, a' -> a, etc.)
 * while leaving English contractions ('s, 't, 'm, 'll, 've) intact.
 */
export function stripKarakalpakLatinApostrophes(text: string): string {
  if (!text || !text.includes("'")) return text;
  return text.replace(KAA_LATIN_APOSTROPHE, '$1');
}

export function foldForSearch(text: string): string {
  if (!text) return text;
  return stripKarakalpakLatinApostrophes(foldDiacritics(normalizeApostrophes(text)));
}
