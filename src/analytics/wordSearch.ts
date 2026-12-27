import type { PreparedChatData } from './analyzeChat';
import type { WordSearchMatch, WordSearchResult, WordSearchSenderStat } from '../types/chat';

const SINGLE_WORD_REGEX = /^[\p{L}\p{N}]+(?:['][\p{L}]+)*$/u;

function formatMonthKey(tsMs: number): string {
  const dt = new Date(tsMs);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

function countNonOverlapping(haystack: string, needle: string): number {
  let count = 0;
  let pos = 0;
  while (pos <= haystack.length - needle.length) {
    const found = haystack.indexOf(needle, pos);
    if (found === -1) break;
    count += 1;
    pos = found + needle.length;
  }
  return count;
}

export function searchChatTerm(
  prepared: PreparedChatData,
  rawQuery: string,
): WordSearchResult {
  const query = rawQuery.trim().toLowerCase().replace(/’/g, "'");
  const baseMonths = prepared.timing.monthlyTotals.map((m) => m.monthKey);

  if (!query) {
    return {
      query: '',
      totalOccurrences: 0,
      matchingMessages: 0,
      firstMention: null,
      peakMonth: null,
      bySender: [],
      monthlySeries: baseMonths.map((monthKey) => ({ monthKey, count: 0 })),
      sampleMatches: [],
    };
  }

  const isSingleWord = SINGLE_WORD_REGEX.test(query);
  const useExact = query.length <= 2;
  const senderCounts = new Map<string, number>();
  const monthCounts = new Map<string, number>();

  for (const p of prepared.participants) {
    senderCounts.set(p, 0);
  }
  for (const mKey of baseMonths) {
    monthCounts.set(mKey, 0);
  }

  let totalOccurrences = 0;
  let matchingMessages = 0;
  let firstMention: WordSearchMatch | null = null;
  const recentMatches: WordSearchMatch[] = [];

  const messages = prepared.parsed.messages;
  const tokensByMessage = prepared.tokensByMessage;

  for (let i = 0; i < messages.length; i += 1) {
    const msg = messages[i];
    if (!msg.text) continue;

    let hits = 0;
    if (isSingleWord) {
      const tokens = tokensByMessage[i];
      for (let t = 0; t < tokens.length; t += 1) {
        const tok = tokens[t];
        if (useExact ? tok === query : tok.startsWith(query)) {
          hits += 1;
        }
      }
      if (hits === 0 && !useExact) {
        const loweredText = msg.text.toLowerCase();
        hits = countNonOverlapping(loweredText, query);
      }
    } else {
      const loweredText = msg.text.toLowerCase();
      hits = countNonOverlapping(loweredText, query);
    }

    if (hits === 0) continue;

    totalOccurrences += hits;
    matchingMessages += 1;
    senderCounts.set(msg.sender, (senderCounts.get(msg.sender) ?? 0) + hits);

    const monthKey = formatMonthKey(msg.timestampMs);
    monthCounts.set(monthKey, (monthCounts.get(monthKey) ?? 0) + hits);

    const matchItem: WordSearchMatch = {
      sender: msg.sender,
      timestampMs: msg.timestampMs,
      text: msg.text.trim(),
    };

    if (!firstMention) {
      firstMention = matchItem;
    } else {
      recentMatches.push(matchItem);
      if (recentMatches.length > 3) {
        recentMatches.shift();
      }
    }
  }

  const bySender: WordSearchSenderStat[] = prepared.participants
    .map((sender) => {
      const count = senderCounts.get(sender) ?? 0;
      return {
        sender,
        count,
        sharePct: totalOccurrences > 0 ? Number(((count / totalOccurrences) * 100).toFixed(1)) : 0,
      };
    })
    .sort((a, b) => b.count - a.count || a.sender.localeCompare(b.sender));

  const monthlySeries = baseMonths.map((monthKey) => ({
    monthKey,
    count: monthCounts.get(monthKey) ?? 0,
  }));

  let peakMonth: { monthKey: string; count: number } | null = null;
  for (const item of monthlySeries) {
    if (item.count > 0 && (!peakMonth || item.count > peakMonth.count)) {
      peakMonth = { monthKey: item.monthKey, count: item.count };
    }
  }

  const sampleMatches: WordSearchMatch[] = firstMention
    ? [firstMention, ...recentMatches.reverse()]
    : [];

  return {
    query: rawQuery.trim(),
    totalOccurrences,
    matchingMessages,
    firstMention,
    peakMonth,
    bySender,
    monthlySeries,
    sampleMatches,
  };
}
