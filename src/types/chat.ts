export type ChatFormat =
  | 'telegram'
  | 'instagram'
  | 'discord'
  | 'whatsapp'
  | 'generic-json';

export type MediaKind =
  | 'photo'
  | 'video'
  | 'voice'
  | 'sticker'
  | 'gif'
  | 'audio'
  | 'file'
  | 'other';

export interface NormalizedMessage {
  id: string;
  sender: string;
  timestampMs: number;
  text: string;
  replyToId?: string;
  hasMedia: boolean;
  mediaType?: MediaKind;
  reactionsCount: number;
  isForwarded: boolean;
  isEdited: boolean;
}

export interface ParsedChat {
  sourceFormat: ChatFormat;
  chatName: string;
  messages: NormalizedMessage[];
  participants: string[];
  skippedCount: number;
  warnings: string[];
}

export interface ChatCandidate {
  id: string;
  name: string;
  messageCount: number;
  type?: string;
}

export interface RawUploadFile {
  name: string;
  content: string;
}

export type ParseResult =
  | { kind: 'parsed'; chat: ParsedChat }
  | { kind: 'select-chat'; sourceFormat: 'telegram'; candidates: ChatCandidate[] };

export interface AnalysisOptions {
  gapHours: number;
  includeStopwords: boolean;
}

export interface CountItem {
  label: string;
  count: number;
}

export interface StarterStat {
  sender: string;
  count: number;
  sharePct: number;
  avgBurstLength: number;
  maxBurstLength: number;
  doubleTextCount: number;
}

export interface StartersSummary {
  totalSessions: number;
  gapHours: number;
  bySender: StarterStat[];
}

export interface LaughterStat {
  sender: string;
  laughMessages: number;
  laughRatePct: number;
  longestLaugh: string;
  favoriteStyle: string;
}

export interface LaughterSummary {
  totalLaughMessages: number;
  bySender: LaughterStat[];
}

export interface ComedyStat {
  sender: string;
  jokesLanded: number;
  comedyRatePer100: number;
  replyLaughs: number;
  sequentialLaughs: number;
}

export interface ComedyMoment {
  sender: string;
  text: string;
  timestampMs: number;
  laughRepliesCount: number;
  laughedBy: string[];
}

export interface ComedySummary {
  totalJokesLanded: number;
  bySender: ComedyStat[];
  topMoments: ComedyMoment[];
}

export interface SignatureWord {
  word: string;
  count: number;
  lift: number;
}

export interface VocabularySummary {
  topWords: CountItem[];
  topBigrams: CountItem[];
  topEmojis: CountItem[];
  signatureWordsBySender: Record<string, SignatureWord[]>;
  topEmojisBySender: Record<string, CountItem[]>;
}

export interface MonthlyTotal {
  monthKey: string;
  label: string;
  count: number;
}

export interface DroughtInfo {
  durationMs: number;
  startMs: number;
  endMs: number;
  brokenBy: string;
}

export interface ResponseStat {
  sender: string;
  medianReplyMs: number;
  replyCount: number;
}

export interface TimingSummary {
  hourlyTotals: number[];
  heatmap: number[][];
  monthlyTotals: MonthlyTotal[];
  busiestDay: { dateKey: string; count: number } | null;
  peakHour: number;
  peakWeekday: number;
  longestStreakDays: number;
  longestDrought: DroughtInfo | null;
  nightOwlBySender: CountItem[];
  earlyBirdBySender: CountItem[];
  responseBySender: ResponseStat[];
}

export interface ParticipantSummary {
  sender: string;
  messages: number;
  sharePct: number;
  words: number;
  avgWordsPerMsg: number;
  questions: number;
  capsMessages: number;
  mediaCount: number;
  voiceCount: number;
  stickerCount: number;
  linksCount: number;
  laughMessages: number;
  jokesLanded: number;
  sessionsStarted: number;
  medianReplyMs: number | null;
}

export interface AwardItem {
  id: string;
  title: string;
  winner: string;
  headlineStat: string;
  detail: string;
  accent: string;
}

export interface ChatMeta {
  chatName: string;
  sourceFormat: ChatFormat;
  totalMessages: number;
  totalWords: number;
  totalCharacters: number;
  activeDays: number;
  spanDays: number;
  firstTimestampMs: number;
  lastTimestampMs: number;
  participants: string[];
  skippedCount: number;
  warnings: string[];
  gapHours: number;
  includeStopwords: boolean;
}

export interface ChatReport {
  meta: ChatMeta;
  starters: StartersSummary;
  laughter: LaughterSummary;
  comedy: ComedySummary;
  vocabulary: VocabularySummary;
  timing: TimingSummary;
  participants: ParticipantSummary[];
  awards: AwardItem[];
}

export interface WordSearchMatch {
  sender: string;
  timestampMs: number;
  text: string;
}

export interface WordSearchSenderStat {
  sender: string;
  count: number;
  sharePct: number;
}

export interface WordSearchResult {
  query: string;
  totalOccurrences: number;
  matchingMessages: number;
  firstMention: WordSearchMatch | null;
  peakMonth: { monthKey: string; count: number } | null;
  bySender: WordSearchSenderStat[];
  monthlySeries: Array<{ monthKey: string; count: number }>;
  sampleMatches: WordSearchMatch[];
}

export const FORMAT_LABELS: Record<ChatFormat, string> = {
  telegram: 'Telegram JSON',
  instagram: 'Instagram / Messenger',
  discord: 'Discord JSON',
  whatsapp: 'WhatsApp TXT',
  'generic-json': 'Generic JSON',
};
