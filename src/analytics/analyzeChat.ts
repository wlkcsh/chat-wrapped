import type {
  AnalysisOptions,
  ChatReport,
  ParsedChat,
  ParticipantSummary,
} from '../types/chat';
import { buildAwards } from './awards';
import { analyzeComedy } from './comedy';
import { analyzeLaughter, detectLaughter } from './laughter';
import { analyzeStarters } from './starters';
import { analyzeTiming } from './timing';
import { computeVocabulary, countUrls, tokenizeWords } from './tokenizer';

function isMostlyCaps(text: string): boolean {
  const letters = text.match(/\p{L}/gu);
  if (!letters || letters.length < 5) return false;
  let upper = 0;
  for (const ch of letters) {
    if (ch === ch.toUpperCase() && ch !== ch.toLowerCase()) {
      upper += 1;
    }
  }
  return upper / letters.length >= 0.75;
}

export function analyzeChat(parsed: ParsedChat, options: AnalysisOptions): ChatReport {
  const messages = parsed.messages;
  const participants = Array.from(
    new Set([...parsed.participants, ...messages.map((m) => m.sender)]),
  );

  const msgCounts = new Map<string, number>();
  const wordCounts = new Map<string, number>();
  const questions = new Map<string, number>();
  const caps = new Map<string, number>();
  const media = new Map<string, number>();
  const voices = new Map<string, number>();
  const stickers = new Map<string, number>();
  const links = new Map<string, number>();
  const uniqueDays = new Set<string>();

  let totalWords = 0;
  let totalCharacters = 0;

  const laughDetections = messages.map((m) => detectLaughter(m.text));
  const laughFlags = laughDetections.map((d) => d.isLaugh);

  for (const msg of messages) {
    const s = msg.sender;
    msgCounts.set(s, (msgCounts.get(s) ?? 0) + 1);

    if (msg.text) {
      totalCharacters += msg.text.length;
      const w = tokenizeWords(msg.text).length;
      totalWords += w;
      wordCounts.set(s, (wordCounts.get(s) ?? 0) + w);

      if (msg.text.includes('?')) {
        questions.set(s, (questions.get(s) ?? 0) + 1);
      }
      if (isMostlyCaps(msg.text)) {
        caps.set(s, (caps.get(s) ?? 0) + 1);
      }
      const u = countUrls(msg.text);
      if (u > 0) {
        links.set(s, (links.get(s) ?? 0) + u);
      }
    }

    if (msg.hasMedia) {
      media.set(s, (media.get(s) ?? 0) + 1);
      if (msg.mediaType === 'voice') voices.set(s, (voices.get(s) ?? 0) + 1);
      if (msg.mediaType === 'sticker') stickers.set(s, (stickers.get(s) ?? 0) + 1);
    }

    const dt = new Date(msg.timestampMs);
    uniqueDays.add(`${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()}`);
  }

  const starters = analyzeStarters(messages, options.gapHours, participants);
  const laughter = analyzeLaughter(messages, laughDetections, msgCounts);
  const comedy = analyzeComedy(messages, laughFlags, msgCounts);
  const vocabulary = computeVocabulary(messages, options.includeStopwords);
  const timing = analyzeTiming(messages);

  const starterMap = new Map(starters.bySender.map((s) => [s.sender, s.count]));
  const laughMap = new Map(laughter.bySender.map((l) => [l.sender, l.laughMessages]));
  const comedyMap = new Map(comedy.bySender.map((c) => [c.sender, c.jokesLanded]));
  const replyMap = new Map(timing.responseBySender.map((r) => [r.sender, r.medianReplyMs]));

  const totalMessages = messages.length;
  const participantSummaries: ParticipantSummary[] = participants
    .map((sender) => {
      const mCount = msgCounts.get(sender) ?? 0;
      const wCount = wordCounts.get(sender) ?? 0;
      return {
        sender,
        messages: mCount,
        sharePct: totalMessages > 0 ? Number(((mCount / totalMessages) * 100).toFixed(1)) : 0,
        words: wCount,
        avgWordsPerMsg: mCount > 0 ? Number((wCount / mCount).toFixed(1)) : 0,
        questions: questions.get(sender) ?? 0,
        capsMessages: caps.get(sender) ?? 0,
        mediaCount: media.get(sender) ?? 0,
        voiceCount: voices.get(sender) ?? 0,
        stickerCount: stickers.get(sender) ?? 0,
        linksCount: links.get(sender) ?? 0,
        laughMessages: laughMap.get(sender) ?? 0,
        jokesLanded: comedyMap.get(sender) ?? 0,
        sessionsStarted: starterMap.get(sender) ?? 0,
        medianReplyMs: replyMap.get(sender) ?? null,
      };
    })
    .sort((a, b) => b.messages - a.messages);

  const firstTimestampMs = messages[0]?.timestampMs ?? 0;
  const lastTimestampMs = messages[messages.length - 1]?.timestampMs ?? 0;
  const spanDays =
    firstTimestampMs && lastTimestampMs
      ? Math.max(1, Math.round((lastTimestampMs - firstTimestampMs) / 86_400_000) + 1)
      : 0;

  const awards = buildAwards(participantSummaries, starters, laughter, comedy, timing);

  return {
    meta: {
      chatName: parsed.chatName,
      sourceFormat: parsed.sourceFormat,
      totalMessages,
      totalWords,
      totalCharacters,
      activeDays: uniqueDays.size,
      spanDays,
      firstTimestampMs,
      lastTimestampMs,
      participants,
      skippedCount: parsed.skippedCount,
      warnings: parsed.warnings,
      gapHours: options.gapHours,
      includeStopwords: options.includeStopwords,
    },
    starters,
    laughter,
    comedy,
    vocabulary,
    timing,
    participants: participantSummaries,
    awards,
  };
}
