import type { ChatFormat } from '../types/chat';

export type Locale = 'en' | 'ru' | 'kaa';

export function ruPlural(n: number, one: string, few: string, many: string): string {
  const abs = Math.abs(Math.trunc(n));
  const mod100 = abs % 100;
  if (mod100 >= 11 && mod100 <= 14) return many;
  const mod10 = abs % 10;
  if (mod10 === 1) return one;
  if (mod10 >= 2 && mod10 <= 4) return few;
  return many;
}

export type PlatformKey = 'telegram' | 'instagram' | 'discord' | 'whatsapp';

export interface GuideContent {
  label: string;
  fileHint: string;
  steps: string[];
}

export interface TranslationDictionary {
  pageTitle: string;
  header: {
    howToExport: string;
    privacyProof: string;
    languageAria: string;
    toggleThemeAria: string;
  };
  formats: Record<ChatFormat, string>;
  upload: {
    headline: string;
    subtitle: string;
    processing: string;
    dropPrompt: string;
    dropHint: string;
    chooseFile: string;
    loadDemo: string;
    pillar1Title: string;
    pillar1Body: string;
    pillar2Title: string;
    pillar2Body: string;
    pillar3Title: string;
    pillar3Body: string;
  };
  exportGuide: {
    heading: string;
    expectedFile: string;
    tablistAria: string;
    platforms: Record<PlatformKey, GuideContent>;
  };
  privacyModal: {
    title: string;
    closeAria: string;
    intro: string;
    step1Title: string;
    step1Body: string;
    step2Title: string;
    step2BodyPrefix: string;
    step2BodySuffix: string;
    step3Title: string;
    step3Body: string;
    confirm: string;
  };
  chatPicker: {
    title: string;
    subtitle: (count: number) => string;
    cancelAria: string;
    msgsShort: string;
  };
  reportHeader: {
    viewModeAria: string;
    wrappedStory: string;
    deepDive: string;
    silenceGap: string;
    hourOption: (h: number) => string;
    newFile: string;
    metaLine: (format: string, totalMsgs: string, participants: number, dateRange: string) => string;
  };
  wrapped: {
    progressAria: string;
    chaptersAria: string;
    slideAria: (idx: number, title: string) => string;
    prevAria: string;
    nextAria: string;
    prevLabel: string;
    nextLabel: string;
    tapHint: string;
    saving: string;
    savePng: string;
    exploreDashboard: string;
    shortLabels: {
      overview: string;
      starters: string;
      comedy: string;
      laughter: string;
      vocabulary: string;
      stickers: string;
      profanity: string;
      rhythm: string;
      speed: string;
      awards: string;
      poster: string;
    };
    slides: {
      overviewTitle: string;
      overviewBigLabel: (activeDays: string) => string;
      overviewFootnote: (totalWords: string) => string;
      startersTitle: string;
      startersSubtitle: (pct: number, gapHours: number) => string;
      startersBigLabel: (totalSessions: number) => string;
      startersMaxBurst: (len: number) => string;
      startersFootnote: string;
      comedyTitle: string;
      comedySubtitle: (rate: number) => string;
      comedyBigLabel: string;
      comedyDirectReplies: (count: number) => string;
      comedyMadeLaugh: (count: number) => string;
      comedyFootnote: string;
      laughterTitle: string;
      laughterSubtitle: (style: string) => string;
      laughterBigLabel: (pct: number) => string;
      laughterLongest: (run: string) => string;
      laughterFootnote: string;
      vocabTitle: string;
      vocabSubAll: string;
      vocabSubFiltered: string;
      vocabBigLabel: string;
      vocabTopEmojis: (emojis: string) => string;
      vocabFootnote: string;
      stickersTitle: string;
      stickersSubtitle: (pct: number, favoriteEmoji?: string) => string;
      stickersBigLabel: (count: number, total: number) => string;
      stickersFavEmoji: (emoji: string) => string;
      stickersTopVibes: (emojis: string) => string;
      stickersFootnote: string;
      profanityTitle: string;
      profanitySubtitle: (ratePct: number, topWord?: string) => string;
      profanityBigLabel: (count: number, total: number) => string;
      profanityRateMeta: (ratePct: number, topWord?: string) => string;
      profanityTopWords: (words: string) => string;
      profanityFootnote: string;
      rhythmTitle: string;
      rhythmPeakHeadline: (weekdayPlural: string, hour: string) => string;
      rhythmBusiestSub: (dateKey: string, count: number) => string;
      rhythmStreakSub: (days: number) => string;
      rhythmBigLabel: string;
      rhythmNightOwl: (name: string) => string;
      rhythmNightOwlSub: string;
      rhythmEarlyBird: (name: string) => string;
      rhythmEarlyBirdSub: string;
      rhythmDrought: (brokenBy: string) => string;
      rhythmMsgsUnit: (count: number) => string;
      rhythmFootnote: string;
      speedTitle: string;
      speedSubtitle: (count: number) => string;
      speedBigLabel: string;
      speedTurns: (count: number) => string;
      speedFootnote: string;
      awardsTitle: string;
      awardsHeadline: (count: number) => string;
      awardsSubtitle: string;
      awardsBigLabel: string;
      awardsFootnote: string;
      posterTitle: string;
      posterBigLabel: string;
      posterStarter: string;
      posterComedy: string;
      posterLaughter: string;
      posterWord: string;
      posterFootnote: string;
      duoAvgPerDay: string;
      duoStreak: string;
      duoSessions: string;
      duoMaxBurst: string;
      duoTotalLaughs: string;
      duoFavStyle: string;
      duoTotalStickers: string;
      duoTopMoods: string;
      duoTotalSwears: string;
      duoTopSwears: string;
    };
  };
  dashboard: {
    nav: {
      allPeople: string;
      spotlightAria: string;
      sections: {
        overview: string;
        social: string;
        words: string;
        rhythm: string;
        scoreboard: string;
        awards: string;
      };
      chatShare: string;
      hourlyCurve: string;
      peakLabel: string;
      heatmapHoverHint: string;
      less: string;
      more: string;
      burstMax: (max: number) => string;
    };
    overview: {
      ariaLabel: string;
      totalMessages: string;
      wordsTotal: (words: string) => string;
      activeDays: string;
      outOfSpan: (spanDays: string) => string;
      busiestDay: string;
      noActivity: string;
      longestStreak: string;
      daysUnit: (days: number) => string;
      consecutiveDays: string;
    };
    starters: {
      heading: string;
      subtitle: (gapHours: number, totalSessions: number) => string;
      burstsHeading: string;
      burstRow: (max: number, avg: number) => string;
    };
    comedy: {
      heading: string;
      subtitle: string;
      landedStat: (count: number, rate: number) => string;
      laughterHeading: string;
      laughterSubtitle: string;
      styleMeta: (style: string, longest: string) => string;
      momentsHeading: string;
      showQuotes: string;
      hideQuotes: string;
      laughsCount: (count: number) => string;
    };
    vocabulary: {
      heading: string;
      subtitle: string;
      includeFillers: string;
      topWords: string;
      topEmojis: string;
      noEmojis: string;
      topBigrams: string;
      signatureWords: string;
      notEnoughUnique: string;
    };
    wordSearch: {
      heading: string;
      subtitle: string;
      placeholder: string;
      clearAria: string;
      tryLabel: string;
      totalMentions: string;
      inMessages: (count: number) => string;
      coinedBy: string;
      peakMonth: string;
      whoSaysMost: string;
      trendHeading: string;
      matchesHeading: string;
      noMatches: (query: string) => string;
      idleHint: string;
      firstTag: string;
    };
    rhythm: {
      heading: string;
      subtitle: (weekday: string, hour: string) => string;
      monthlyHeading: string;
      monthlyTitle: (label: string, count: number) => string;
      heatmapHeading: string;
      heatmapTitle: (weekday: string, hour: string, count: number) => string;
      nightOwl: string;
      earlyBird: string;
      nobodyYet: string;
      longestSilence: string;
      brokenBy: (name: string) => string;
      none: string;
      dateRangeConnector: string;
      periods: {
        night: string;
        morning: string;
        afternoon: string;
        evening: string;
      };
      peakBadge: (weekday: string, hour: string, count: number) => string;
      msgsShort: (count: number) => string;
      dayTotalLabel: string;
    };
    leaderboard: {
      heading: string;
      person: string;
      messages: string;
      avgWords: string;
      started: string;
      laughs: string;
      jokesLanded: string;
      medianReply: string;
      stickers: string;
      media: string;
      na: string;
    };
    awards: {
      heading: string;
      subtitle: string;
      exporting: string;
      downloadPoster: string;
    };
    extras: {
      replyPairsTitle: string;
      replyPairsSub: string;
      repliesCount: (n: number) => string;
      reactionsTitle: string;
      mostReceived: string;
      mostGiven: string;
      topReactedQuote: string;
      linksTitle: string;
      linksSub: (total: number) => string;
      voiceTitle: string;
      voiceNotesCount: (n: number) => string;
      groupLoreTitle: string;
      photoChanges: (n: number) => string;
      pinEvents: (n: number) => string;
      stickersTitle: string;
      stickersTotal: (n: number) => string;
      topStickerVibes: string;
      profanityTitle: string;
      profanityTotal: (n: number) => string;
      profanityRate: (pct: number) => string;
      profanityTopWords: string;
    };
  };
  footer: {
    privacyNote: string;
    languagesNote: string;
    feedbackLabel: string;
    feedbackAria: string;
  };
  pngFooter: string;
}
