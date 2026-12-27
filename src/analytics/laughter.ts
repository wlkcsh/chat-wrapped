import type { LaughterStat, LaughterSummary, NormalizedMessage } from '../types/chat';
import { normalizeApostrophes } from './karakalpak';

export interface LaughDetectionResult {
  isLaugh: boolean;
  style: string | null;
  longestRun: string;
}

const EMOJI_LAUGH_PATTERNS: Array<{ style: string; regex: RegExp }> = [
  { style: '😂 / 🤣', regex: /[😂🤣😹😆]/g },
  { style: '💀', regex: /[💀☠]/g },
];

const TEXT_LAUGH_PATTERNS: Array<{ style: string; regex: RegExp }> = [
  {
    style: 'haha / хаха',
    regex:
      /(?:^|[^\p{L}])((?:ba)?(?:ha){2,}h?|(?:he){2,}h?|(?:hi){2,}h?|(?:а+х+){2,}а*|(?:х+а+){2,}х*|(?:п+х+а+){1,}х*|(?:хе){2,}х*|(?:хи){2,}х*|(?:xa){2,}x*|(?:ax){2,}a*|(?:аз){2,}а*)(?=$|[^\p{L}])/giu,
  },
  {
    style: 'lmao / lol',
    regex: /(?:^|[^\p{L}])(lmf?ao+|lol+z?|rofl+|xd+|kekw?|лол+|кек|хд+)(?=$|[^\p{L}])/giu,
  },
  {
    style: 'ржу / ору',
    regex:
      /(?:^|[^\p{L}])(ржу+|угар\p{L}*|ору+|орал\p{L}*|кулдим|күлдим|кулдик|күлдик|кулди|күлди|кулип|күлип|кулким|күлким|күлкім|жарылдым|жарылды|каттым|қаттым|k[uú]'?ldim|k[uú]'?ldik|k[uú]'?ldi|k[uú]'?lip|k[uú]'?lkim|jarildim|jarildi|qattim)(?=$|[^\p{L}])/giu,
  },
];

const KEYSMASH_TOKEN_REGEX = /[а-яё]{5,}/giu;
const PAREN_LAUGH_REGEX = /\){3,}/g;

function hasNonAscii(text: string): boolean {
  for (let i = 0; i < text.length; i += 1) {
    if (text.charCodeAt(i) > 127) return true;
  }
  return false;
}

/**
 * Matches Runet keysmash laughs like "аххвхвхахах", "вхахахвх", "пхахвха",
 * where >= 80% of letters belong to [а, х, в, п, б] with at least two 'х' and two 'а'.
 */
export function isKeysmashLaughWord(word: string): boolean {
  if (word.length < 5) return false;
  let allowed = 0;
  let xCount = 0;
  let aCount = 0;
  for (let i = 0; i < word.length; i += 1) {
    const ch = word[i].toLowerCase();
    if (ch === 'а' || ch === 'х' || ch === 'в' || ch === 'п' || ch === 'б') {
      allowed += 1;
      if (ch === 'х') xCount += 1;
      else if (ch === 'а') aCount += 1;
    }
  }
  return xCount >= 2 && aCount >= 2 && allowed / word.length >= 0.85;
}

export function detectLaughter(text: string): LaughDetectionResult {
  if (!text) {
    return { isLaugh: false, style: null, longestRun: '' };
  }

  let matchedStyle: string | null = null;
  let longestRun = '';

  const normalizedText = normalizeApostrophes(text);
  const scanPattern = (style: string, regex: RegExp, source: string = text): void => {
    regex.lastIndex = 0;
    let match: RegExpExecArray | null = regex.exec(source);
    while (match !== null) {
      if (!matchedStyle) {
        matchedStyle = style;
      }
      const token = (match[1] ?? match[0]).trim();
      if (token.length > longestRun.length) {
        longestRun = token;
      }
      match = regex.exec(source);
    }
  };

  if (hasNonAscii(text)) {
    for (let i = 0; i < EMOJI_LAUGH_PATTERNS.length; i += 1) {
      const p = EMOJI_LAUGH_PATTERNS[i];
      scanPattern(p.style, p.regex);
    }
  }

  for (let i = 0; i < TEXT_LAUGH_PATTERNS.length; i += 1) {
    const p = TEXT_LAUGH_PATTERNS[i];
    scanPattern(p.style, p.regex, normalizedText);
  }

  if (hasNonAscii(text)) {
    KEYSMASH_TOKEN_REGEX.lastIndex = 0;
    let match: RegExpExecArray | null = KEYSMASH_TOKEN_REGEX.exec(text);
    while (match !== null) {
      const word = match[0];
      if (isKeysmashLaughWord(word)) {
        if (!matchedStyle) matchedStyle = 'haha / хаха';
        if (word.length > longestRun.length) longestRun = word;
      }
      match = KEYSMASH_TOKEN_REGEX.exec(text);
    }
  }

  if (text.includes(')))')) {
    scanPattern(')))', PAREN_LAUGH_REGEX);
  }

  return {
    isLaugh: matchedStyle !== null,
    style: matchedStyle,
    longestRun,
  };
}

/**
 * Distinguishes genuine laugh reactions from long casual statements that
 * merely end with a tone-softening emoji (e.g. "Скачал после того как надоели шахматы😂").
 */
export function isPureLaughReaction(text: string, det: LaughDetectionResult): boolean {
  if (!det.isLaugh) return false;
  const trimmed = text.trim();
  if (!trimmed) return false;
  if (trimmed.length <= 28) return true;
  const words = trimmed.split(/\s+/).length;
  if (words <= 4) return true;
  if (det.longestRun.length / trimmed.length >= 0.35) return true;
  return false;
}

export function analyzeLaughter(
  messages: NormalizedMessage[],
  detections: LaughDetectionResult[],
  messageCountsBySender: Map<string, number>,
): LaughterSummary {
  const laughCounts = new Map<string, number>();
  const longestBySender = new Map<string, string>();
  const styleCountsBySender = new Map<string, Map<string, number>>();
  let totalLaughMessages = 0;

  for (let i = 0; i < messages.length; i += 1) {
    const det = detections[i];
    if (!det.isLaugh) continue;

    const sender = messages[i].sender;
    totalLaughMessages += 1;
    laughCounts.set(sender, (laughCounts.get(sender) ?? 0) + 1);

    const prevLongest = longestBySender.get(sender) ?? '';
    if (det.longestRun.length > prevLongest.length) {
      longestBySender.set(sender, det.longestRun);
    }

    if (det.style) {
      let sMap = styleCountsBySender.get(sender);
      if (!sMap) {
        sMap = new Map<string, number>();
        styleCountsBySender.set(sender, sMap);
      }
      sMap.set(det.style, (sMap.get(det.style) ?? 0) + 1);
    }
  }

  const bySender: LaughterStat[] = [];
  for (const [sender, totalMsgs] of messageCountsBySender.entries()) {
    const count = laughCounts.get(sender) ?? 0;
    const sMap = styleCountsBySender.get(sender);
    let favoriteStyle = 'none';
    if (sMap && sMap.size > 0) {
      favoriteStyle = Array.from(sMap.entries()).sort((a, b) => b[1] - a[1])[0][0];
    }

    bySender.push({
      sender,
      laughMessages: count,
      laughRatePct: totalMsgs > 0 ? Number(((count / totalMsgs) * 100).toFixed(1)) : 0,
      longestLaugh: longestBySender.get(sender) ?? '',
      favoriteStyle,
    });
  }

  bySender.sort((a, b) => b.laughMessages - a.laughMessages || b.laughRatePct - a.laughRatePct);

  return {
    totalLaughMessages,
    bySender,
  };
}
