import type { CountItem, NormalizedMessage, SignatureWord, VocabularySummary } from '../types/chat';
import { foldDiacritics, normalizeApostrophes } from './karakalpak';
import { isKeysmashLaughWord } from './laughter';
import { isStopword } from './stopwords';

const URL_REGEX = /(?:https?:\/\/|www\.)\S+/gi;
const WORD_REGEX = /[\p{L}\p{N}]+(?:['’‘ʻʼ`][\p{L}]+)*/gu;
const EMOJI_TEST = /\p{Extended_Pictographic}/u;
const PURE_NUMBER = /^\d+$/;
const REPEATED_LAUGH_WORD =
  /^(?:(?:ha){2,}h?|(?:he){2,}h?|(?:hi){2,}h?|(?:а+х+){2,}а*|(?:х+а+){2,}х*|(?:п+х+а+){1,}х*|(?:хе){2,}х*|(?:хи){2,}х*|(?:xa){2,}x*|(?:ax){2,}a*)$/iu;

/**
 * Collapses stretched chat spellings ("даааа" -> "да", "неее" -> "не", "щасс" -> "щас")
 * so elongated filler words don't pollute Top Words or Signature Words.
 */
export function collapseRepeatedChars(word: string): string {
  if (word.length < 3) return word;
  const collapsed3 = word.replace(/(.)\1{2,}/giu, '$1');
  return collapsed3.replace(/(.)\1$/giu, '$1');
}

const graphemeSegmenter =
  typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null;

function hasPotentialUrl(text: string): boolean {
  return (
    text.includes('http') ||
    text.includes('www.') ||
    text.includes('HTTP') ||
    text.includes('WWW.')
  );
}

export function stripUrls(text: string): string {
  if (!hasPotentialUrl(text)) return text;
  return text.replace(URL_REGEX, ' ');
}

export function countUrls(text: string): number {
  if (!hasPotentialUrl(text)) return 0;
  const matches = text.match(URL_REGEX);
  return matches ? matches.length : 0;
}

export function tokenizeWords(text: string): string[] {
  if (!text) return [];
  const cleaned = stripUrls(text);
  const rawMatches = cleaned.match(WORD_REGEX);
  if (!rawMatches) return [];

  const tokens: string[] = [];
  for (let i = 0; i < rawMatches.length; i += 1) {
    const raw = rawMatches[i];
    if (raw.length < 2) continue;
    const lowered = raw.toLowerCase();
    const normalized = normalizeApostrophes(lowered);
    const firstCode = normalized.charCodeAt(0);
    if (firstCode >= 48 && firstCode <= 57 && PURE_NUMBER.test(normalized)) continue;
    tokens.push(normalized);
  }
  return tokens;
}

export function extractEmojis(text: string): string[] {
  if (!text || !EMOJI_TEST.test(text)) return [];
  const emojis: string[] = [];
  if (graphemeSegmenter) {
    for (const seg of graphemeSegmenter.segment(text)) {
      if (EMOJI_TEST.test(seg.segment)) {
        emojis.push(seg.segment);
      }
    }
    return emojis;
  }

  for (const char of text) {
    if (EMOJI_TEST.test(char)) {
      emojis.push(char);
    }
  }
  return emojis;
}

function mapToSortedItems(map: Map<string, number>, limit: number): CountItem[] {
  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([label, count]) => ({ label, count }));
}

function isFilteredOut(token: string, includeStopwords: boolean): boolean {
  if (includeStopwords) return false;
  if (isStopword(token)) return true;
  const collapsed = collapseRepeatedChars(token);
  if (collapsed !== token && isStopword(collapsed)) return true;
  return REPEATED_LAUGH_WORD.test(token) || isKeysmashLaughWord(token);
}

function pickDisplayForm(
  key: string,
  surfaceForms: Map<string, Map<string, number>>,
): string {
  const forms = surfaceForms.get(key);
  if (!forms || forms.size === 0) return key;
  return Array.from(forms.entries()).sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
  )[0][0];
}

function recordSurfaceForm(
  surfaceForms: Map<string, Map<string, number>>,
  key: string,
  surface: string,
): void {
  let forms = surfaceForms.get(key);
  if (!forms) {
    forms = new Map<string, number>();
    surfaceForms.set(key, forms);
  }
  forms.set(surface, (forms.get(surface) ?? 0) + 1);
}

export function computeVocabularyFromPrepared(
  messages: NormalizedMessage[],
  tokensByMessage: string[][],
  emojisByMessage: string[][],
  includeStopwords: boolean,
): VocabularySummary {
  const globalWords = new Map<string, number>();
  const globalBigrams = new Map<string, number>();
  const globalEmojis = new Map<string, number>();
  const wordSurfaceForms = new Map<string, Map<string, number>>();
  const bigramSurfaceForms = new Map<string, Map<string, number>>();

  const senderWords = new Map<string, Map<string, number>>();
  const senderWordTotals = new Map<string, number>();
  const senderEmojis = new Map<string, Map<string, number>>();

  let totalFilteredWords = 0;

  for (let i = 0; i < messages.length; i += 1) {
    const sender = messages[i].sender;
    const emojis = emojisByMessage[i];
    if (emojis.length > 0) {
      let sEmojis = senderEmojis.get(sender);
      if (!sEmojis) {
        sEmojis = new Map<string, number>();
        senderEmojis.set(sender, sEmojis);
      }
      for (let e = 0; e < emojis.length; e += 1) {
        const emoji = emojis[e];
        globalEmojis.set(emoji, (globalEmojis.get(emoji) ?? 0) + 1);
        sEmojis.set(emoji, (sEmojis.get(emoji) ?? 0) + 1);
      }
    }

    const tokens = tokensByMessage[i];
    if (tokens.length === 0) continue;

    let sWords = senderWords.get(sender);
    if (!sWords) {
      sWords = new Map<string, number>();
      senderWords.set(sender, sWords);
    }

    for (let t = 0; t < tokens.length; t += 1) {
      const token = tokens[t];
      if (isFilteredOut(token, includeStopwords)) continue;
      const key = foldDiacritics(token);
      globalWords.set(key, (globalWords.get(key) ?? 0) + 1);
      recordSurfaceForm(wordSurfaceForms, key, token);
      sWords.set(key, (sWords.get(key) ?? 0) + 1);
      senderWordTotals.set(sender, (senderWordTotals.get(sender) ?? 0) + 1);
      totalFilteredWords += 1;
    }

    for (let t = 0; t < tokens.length - 1; t += 1) {
      const a = tokens[t];
      const b = tokens[t + 1];
      if (!includeStopwords && (isFilteredOut(a, false) || isFilteredOut(b, false))) {
        continue;
      }
      const phrase = `${a} ${b}`;
      const phraseKey = `${foldDiacritics(a)} ${foldDiacritics(b)}`;
      globalBigrams.set(phraseKey, (globalBigrams.get(phraseKey) ?? 0) + 1);
      recordSurfaceForm(bigramSurfaceForms, phraseKey, phrase);
    }
  }

  const signatureWordsBySender: Record<string, SignatureWord[]> = {};
  for (const [sender, counts] of senderWords.entries()) {
    const sTotal = senderWordTotals.get(sender) ?? 0;
    const otherTotal = Math.max(1, totalFilteredWords - sTotal);
    const minCount = sTotal >= 80 ? 3 : 2;
    const candidates: SignatureWord[] = [];

    for (const [wordKey, count] of counts.entries()) {
      if (count < minCount) continue;
      const gCount = globalWords.get(wordKey) ?? count;
      const otherCount = gCount - count;
      const senderRate = count / Math.max(1, sTotal);
      const otherRate = (otherCount + 1) / (otherTotal + 100);
      const lift = senderRate / otherRate;
      if (lift >= 1.4 || counts.size <= 5) {
        candidates.push({
          word: pickDisplayForm(wordKey, wordSurfaceForms),
          count,
          lift: Number(lift.toFixed(2)),
        });
      }
    }

    candidates.sort((a, b) => b.lift - a.lift || b.count - a.count);
    signatureWordsBySender[sender] = candidates.slice(0, 5);
  }

  const topEmojisBySender: Record<string, CountItem[]> = {};
  for (const [sender, eMap] of senderEmojis.entries()) {
    topEmojisBySender[sender] = mapToSortedItems(eMap, 5);
  }

  const filteredBigrams = new Map<string, number>();
  for (const [phraseKey, count] of globalBigrams.entries()) {
    if (count >= 2) {
      filteredBigrams.set(phraseKey, count);
    }
  }

  return {
    topWords: mapToSortedItems(globalWords, 20).map((item) => ({
      label: pickDisplayForm(item.label, wordSurfaceForms),
      count: item.count,
    })),
    topBigrams: mapToSortedItems(
      filteredBigrams.size > 0 ? filteredBigrams : globalBigrams,
      12,
    ).map((item) => ({
      label: pickDisplayForm(item.label, bigramSurfaceForms),
      count: item.count,
    })),
    topEmojis: mapToSortedItems(globalEmojis, 15),
    signatureWordsBySender,
    topEmojisBySender,
  };
}

export function computeVocabulary(
  messages: NormalizedMessage[],
  includeStopwords: boolean,
): VocabularySummary {
  const tokensByMessage = messages.map((m) => (m.text ? tokenizeWords(m.text) : []));
  const emojisByMessage = messages.map((m) => (m.text ? extractEmojis(m.text) : []));
  return computeVocabularyFromPrepared(messages, tokensByMessage, emojisByMessage, includeStopwords);
}
