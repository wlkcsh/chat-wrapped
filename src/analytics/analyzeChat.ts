import type {
  AnalysisOptions,
  ChatReport,
  ComedySummary,
  LaughterSummary,
  ParsedChat,
  ParticipantSummary,
  SocialExtrasSummary,
  TimingSummary,
} from '../types/chat';
import { buildAwards } from './awards';
import { analyzeComedy } from './comedy';
import { analyzeExtras } from './extras';
import { analyzeLaughter, detectLaughter } from './laughter';
import { isQuestionMessage } from './questions';
import { analyzeStarters } from './starters';
import { analyzeTiming } from './timing';
import { computeVocabularyFromPrepared, countUrls, extractEmojis, tokenizeWords } from './tokenizer';

function isMostlyCaps(text: string): boolean {
  if (text.length < 5) return false;
  const lowered = text.toLowerCase();
  if (lowered === text) return false;

  let letterCount = 0;
  let upperCount = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const lo = lowered[i];
    if (ch !== lo) {
      letterCount += 1;
      upperCount += 1;
    } else if (ch !== ch.toUpperCase()) {
      letterCount += 1;
    }
  }
  return letterCount >= 5 && upperCount / letterCount >= 0.75;
}

export interface PreparedChatData {
  parsed: ParsedChat;
  participants: string[];
  tokensByMessage: string[][];
  emojisByMessage: string[][];
  msgCounts: Map<string, number>;
  wordCounts: Map<string, number>;
  questions: Map<string, number>;
  caps: Map<string, number>;
  media: Map<string, number>;
  voices: Map<string, number>;
  stickers: Map<string, number>;
  links: Map<string, number>;
  totalWords: number;
  totalCharacters: number;
  activeDays: number;
  spanDays: number;
  firstTimestampMs: number;
  lastTimestampMs: number;
  laughter: LaughterSummary;
  comedy: ComedySummary;
  timing: TimingSummary;
  extras: SocialExtrasSummary;
}

export function prepareChat(parsed: ParsedChat): PreparedChatData {
  const messages = parsed.messages;
  const participants = Array.from(
    new Set([...parsed.participants, ...messages.map((m) => m.sender)]),
  );

  const tokensByMessage: string[][] = new Array(messages.length);
  const emojisByMessage: string[][] = new Array(messages.length);
  const laughDetections = new Array(messages.length);
  const laughFlags = new Array<boolean>(messages.length);

  const msgCounts = new Map<string, number>();
  const wordCounts = new Map<string, number>();
  const questions = new Map<string, number>();
  const caps = new Map<string, number>();
  const media = new Map<string, number>();
  const voices = new Map<string, number>();
  const stickers = new Map<string, number>();
  const links = new Map<string, number>();
  const uniqueDays = new Set<number>();

  let totalWords = 0;
  let totalCharacters = 0;

  for (let i = 0; i < messages.length; i += 1) {
    const msg = messages[i];
    const s = msg.sender;
    msgCounts.set(s, (msgCounts.get(s) ?? 0) + 1);

    const text = msg.text;
    const det = detectLaughter(text);
    laughDetections[i] = det;
    laughFlags[i] = det.isLaugh;

    if (text) {
      totalCharacters += text.length;
      const tokens = tokenizeWords(text);
      tokensByMessage[i] = tokens;
      emojisByMessage[i] = extractEmojis(text);
      totalWords += tokens.length;
      wordCounts.set(s, (wordCounts.get(s) ?? 0) + tokens.length);

      if (isQuestionMessage(text)) {
        questions.set(s, (questions.get(s) ?? 0) + 1);
      }
      if (isMostlyCaps(text)) {
        caps.set(s, (caps.get(s) ?? 0) + 1);
      }
      const u = countUrls(text);
      if (u > 0) {
        links.set(s, (links.get(s) ?? 0) + u);
      }
    } else {
      tokensByMessage[i] = [];
      emojisByMessage[i] = [];
    }

    if (msg.hasMedia) {
      media.set(s, (media.get(s) ?? 0) + 1);
      if (msg.mediaType === 'voice') voices.set(s, (voices.get(s) ?? 0) + 1);
      if (msg.mediaType === 'sticker') stickers.set(s, (stickers.get(s) ?? 0) + 1);
    }

    const dt = new Date(msg.timestampMs);
    uniqueDays.add(dt.getFullYear() * 10000 + dt.getMonth() * 100 + dt.getDate());
  }

  const laughter = analyzeLaughter(messages, laughDetections, msgCounts);
  const comedy = analyzeComedy(messages, laughFlags, msgCounts, laughDetections);
  const timing = analyzeTiming(messages);
  const extras = analyzeExtras(messages, parsed.groupLore, tokensByMessage);

  const firstTimestampMs = messages[0]?.timestampMs ?? 0;
  const lastTimestampMs = messages[messages.length - 1]?.timestampMs ?? 0;
  const spanDays =
    firstTimestampMs && lastTimestampMs
      ? Math.max(1, Math.round((lastTimestampMs - firstTimestampMs) / 86_400_000) + 1)
      : 0;

  return {
    parsed,
    participants,
    tokensByMessage,
    emojisByMessage,
    msgCounts,
    wordCounts,
    questions,
    caps,
    media,
    voices,
    stickers,
    links,
    totalWords,
    totalCharacters,
    activeDays: uniqueDays.size,
    spanDays,
    firstTimestampMs,
    lastTimestampMs,
    laughter,
    comedy,
    timing,
    extras,
  };
}

export function finalizeChatReport(
  prepared: PreparedChatData,
  options: AnalysisOptions,
): ChatReport {
  const { parsed, participants, laughter, comedy, timing, extras } = prepared;
  const messages = parsed.messages;

  const starters = analyzeStarters(messages, options.gapHours, participants);
  const vocabulary = computeVocabularyFromPrepared(
    messages,
    prepared.tokensByMessage,
    prepared.emojisByMessage,
    options.includeStopwords,
  );

  const starterMap = new Map(starters.bySender.map((s) => [s.sender, s.count]));
  const laughMap = new Map(laughter.bySender.map((l) => [l.sender, l.laughMessages]));
  const comedyMap = new Map(comedy.bySender.map((c) => [c.sender, c.jokesLanded]));
  const replyMap = new Map(timing.responseBySender.map((r) => [r.sender, r.medianReplyMs]));
  const meanReplyMap = new Map(timing.responseBySender.map((r) => [r.sender, r.meanReplyMs]));

  const totalMessages = messages.length;
  const participantSummaries: ParticipantSummary[] = participants
    .map((sender) => {
      const mCount = prepared.msgCounts.get(sender) ?? 0;
      const wCount = prepared.wordCounts.get(sender) ?? 0;
      return {
        sender,
        messages: mCount,
        sharePct: totalMessages > 0 ? Number(((mCount / totalMessages) * 100).toFixed(1)) : 0,
        words: wCount,
        avgWordsPerMsg: mCount > 0 ? Number((wCount / mCount).toFixed(1)) : 0,
        questions: prepared.questions.get(sender) ?? 0,
        capsMessages: prepared.caps.get(sender) ?? 0,
        mediaCount: prepared.media.get(sender) ?? 0,
        voiceCount: prepared.voices.get(sender) ?? 0,
        stickerCount: prepared.stickers.get(sender) ?? 0,
        linksCount: prepared.links.get(sender) ?? 0,
        laughMessages: laughMap.get(sender) ?? 0,
        jokesLanded: comedyMap.get(sender) ?? 0,
        sessionsStarted: starterMap.get(sender) ?? 0,
        medianReplyMs: replyMap.get(sender) ?? null,
        meanReplyMs: meanReplyMap.get(sender) ?? null,
      };
    })
    .sort((a, b) => b.messages - a.messages);

  const awards = buildAwards(participantSummaries, starters, laughter, comedy, timing, 'en', extras);

  return {
    meta: {
      chatName: parsed.chatName,
      sourceFormat: parsed.sourceFormat,
      totalMessages,
      totalWords: prepared.totalWords,
      totalCharacters: prepared.totalCharacters,
      activeDays: prepared.activeDays,
      spanDays: prepared.spanDays,
      firstTimestampMs: prepared.firstTimestampMs,
      lastTimestampMs: prepared.lastTimestampMs,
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
    extras,
  };
}

export function analyzeChat(parsed: ParsedChat, options: AnalysisOptions): ChatReport {
  return finalizeChatReport(prepareChat(parsed), options);
}
