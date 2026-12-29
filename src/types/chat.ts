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

export interface MessageReaction {
  emoji: string;
  count: number;
  reactors: string[];
}

export interface NormalizedMessage {
  id: string;
  sender: string;
  timestampMs: number;
  text: string;
  replyToId?: string;
  hasMedia: boolean;
  mediaType?: MediaKind;
  stickerEmoji?: string;
  durationSeconds?: number;
  reactionsCount: number;
  reactions?: MessageReaction[];
  isForwarded: boolean;
  isEdited: boolean;
}

export interface GroupTitleEvent {
  title: string;
  actor: string;
  timestampMs: number;
}

export interface GroupLoreSummary {
  titleHistory: GroupTitleEvent[];
  photoChanges: number;
  pinEvents: number;
  callsCount: number;
  totalCallSeconds: number;
}

export interface ParsedChat {
  sourceFormat: ChatFormat;
  chatName: string;
  messages: NormalizedMessage[];
  participants: string[];
  skippedCount: number;
  warnings: string[];
  groupLore?: GroupLoreSummary;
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
  sessionsEnded: number;
  endedSharePct: number;
  avgBurstLength: number;
  maxBurstLength: number;
  doubleTextCount: number;
}

export interface StartersSummary {
  totalSessions: number;
  totalClosedSessions: number;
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
  meanReplyMs: number;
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
  meanReplyMs: number | null;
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

export interface ReplyPairStat {
  pair: [string, string];
  total: number;
  aToB: number;
  bToA: number;
}

export interface TopReactedMessage {
  sender: string;
  text: string;
  timestampMs: number;
  totalReactions: number;
  emojis: string[];
}

export interface StickerSenderStat {
  sender: string;
  count: number;
  sharePct: number;
  favoriteEmoji?: string;
}

export interface StickersSummary {
  totalStickers: number;
  bySender: StickerSenderStat[];
  topEmojis: CountItem[];
}

export interface ProfanitySenderStat {
  sender: string;
  swearCount: number;
  swearMessages: number;
  swearRatePct: number;
  sharePct: number;
  topWord?: string;
}

export interface ProfanitySummary {
  totalSwears: number;
  totalSwearMessages: number;
  bySender: ProfanitySenderStat[];
  topWords: CountItem[];
}

export interface MediaSenderStat {
  sender: string;
  total: number;
  photos: number;
  videos: number;
  gifs: number;
  voice: number;
  sharePct: number;
}

export interface MediaBreakdownSummary {
  totalMedia: number;
  totalPhotos: number;
  totalVideos: number;
  totalGifs: number;
  totalVoice: number;
  bySender: MediaSenderStat[];
}

export interface SocialExtrasSummary {
  replyPairs: ReplyPairStat[];
  reactions: {
    totalReactions: number;
    receivedBySender: Array<{ sender: string; count: number }>;
    givenBySender: Array<{ sender: string; count: number; favoriteEmoji: string }>;
    topReactedMessage: TopReactedMessage | null;
  };
  links: {
    totalLinks: number;
    topPlatforms: Array<{ platform: string; count: number }>;
    bySender: Array<{ sender: string; count: number; topPlatform: string }>;
  };
  voiceDurationBySender: Array<{ sender: string; totalSeconds: number; count: number }>;
  editedBySender: Array<{ sender: string; count: number }>;
  forwardedBySender: Array<{ sender: string; count: number }>;
  totalForwarded: number;
  stickers: StickersSummary;
  profanity: ProfanitySummary;
  media: MediaBreakdownSummary;
  groupLore: GroupLoreSummary;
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
  extras: SocialExtrasSummary;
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
