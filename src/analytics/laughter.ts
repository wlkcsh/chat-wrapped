import type { LaughterStat, LaughterSummary, NormalizedMessage } from '../types/chat';

export interface LaughDetectionResult {
  isLaugh: boolean;
  style: string | null;
  longestRun: string;
}

const LAUGH_PATTERNS: Array<{ style: string; regex: RegExp }> = [
  { style: '😂 / 🤣', regex: /[😂🤣😹😆]/g },
  { style: '💀', regex: /[💀☠]/g },
  {
    style: 'haha / хаха',
    regex:
      /(?:^|[^\p{L}])((?:ba)?(?:ha){2,}h?|(?:he){2,}h?|(?:hi){2,}h?|(?:ах){2,}а*|(?:ха){2,}х*|(?:хе){2,}х*|(?:хи){2,}х*|(?:xa){2,}x*|(?:ax){2,}a*|(?:аз){2,}а*)(?=$|[^\p{L}])/giu,
  },
  {
    style: 'lmao / lol',
    regex: /(?:^|[^\p{L}])(lmf?ao+|lol+z?|rofl+|xd+|kekw?|лол+|кек|хд+)(?=$|[^\p{L}])/giu,
  },
  {
    style: 'ржу / ору',
    regex:
      /(?:^|[^\p{L}])(ржу+|угар\p{L}*|ору+|орал\p{L}*|кулдим|күлдим|кулип|күлип|жарылдым|kuldim|kulip|jarildim)(?=$|[^\p{L}])/giu,
  },
  { style: ')))', regex: /\){3,}/g },
];

export function detectLaughter(text: string): LaughDetectionResult {
  if (!text) {
    return { isLaugh: false, style: null, longestRun: '' };
  }

  let matchedStyle: string | null = null;
  let longestRun = '';

  for (const { style, regex } of LAUGH_PATTERNS) {
    regex.lastIndex = 0;
    let match: RegExpExecArray | null = regex.exec(text);
    while (match !== null) {
      if (!matchedStyle) {
        matchedStyle = style;
      }
      const token = (match[1] ?? match[0]).trim();
      if (token.length > longestRun.length) {
        longestRun = token;
      }
      match = regex.exec(text);
    }
  }

  return {
    isLaugh: matchedStyle !== null,
    style: matchedStyle,
    longestRun,
  };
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
