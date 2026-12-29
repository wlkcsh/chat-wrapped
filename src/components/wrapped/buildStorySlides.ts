import { getLocalizedAwards } from '../../analytics/awards';
import {
  formatDateRange,
  formatDurationShort,
  formatHourLabel,
  formatNumber,
  formatSharePct,
  getWeekdayPluralLabel,
} from '../../analytics/format';
import { getDictionary } from '../../i18n/dictionaries';
import type { Locale } from '../../i18n/types';
import type { ChatReport } from '../../types/chat';

export interface StorySlideRow {
  label: string;
  value: string;
  pct: number;
  sublabel?: string;
}

export interface StorySlideDuoSide {
  name: string;
  value: string;
  shareLabel?: string;
  sublabel?: string;
  isLeader?: boolean;
}

export interface StorySlideDuo {
  left: StorySlideDuoSide;
  right: StorySlideDuoSide;
  leftPct: number;
  highlights?: Array<{ label: string; value: string }>;
}

export interface StorySlide {
  id: string;
  shortLabel: string;
  title: string;
  headline: string;
  subtitle: string;
  bigValue: string;
  bigLabel: string;
  bg: string;
  fg: string;
  muted: string;
  barTrack: string;
  barFill: string;
  rows: StorySlideRow[];
  duo?: StorySlideDuo;
  quote?: {
    text: string;
    author: string;
    note: string;
  };
  footnote: string;
}

export function buildStorySlides(report: ChatReport, locale: Locale = 'en'): StorySlide[] {
  const { meta, starters, comedy, laughter, vocabulary, timing } = report;
  const dict = getDictionary(locale);
  const s = dict.wrapped.slides;
  const labels = dict.wrapped.shortLabels;
  const awards = getLocalizedAwards(report, locale);
  const dateRange = formatDateRange(meta.firstTimestampMs, meta.lastTimestampMs, locale);

  const isDuo = report.participants.length === 2;
  const duoNames: [string, string] | null = isDuo
    ? [report.participants[0].sender, report.participants[1].sender]
    : null;
  const otherPerson = (first: string): string =>
    duoNames ? (duoNames[0] === first ? duoNames[1] : duoNames[0]) : '';
  const wordsUnit = locale === 'kaa' ? 'сөз/хаб.' : locale === 'ru' ? 'сл./сообщ.' : 'words/msg';

  const slides: StorySlide[] = [];

  if (isDuo) {
    const p1 = report.participants[0];
    const p2 = report.participants[1];
    slides.push({
      id: 'overview',
      shortLabel: labels.overview,
      title: s.overviewTitle,
      headline: `${p1.sender} & ${p2.sender}`,
      subtitle: dateRange || formatNumber(meta.activeDays, locale),
      bigValue: formatNumber(meta.totalMessages, locale),
      bigLabel: s.overviewBigLabel(formatNumber(meta.activeDays, locale)),
      bg: '#141519',
      fg: '#FAF9F6',
      muted: '#B6B9C5',
      barTrack: 'rgba(255,255,255,0.14)',
      barFill: '#FAF9F6',
      rows: [],
      duo: {
        left: {
          name: p1.sender,
          value: formatNumber(p1.messages, locale),
          shareLabel: formatSharePct(p1.messages, p1.sharePct),
          sublabel: `${p1.avgWordsPerMsg} ${wordsUnit}`,
          isLeader: p1.messages >= p2.messages,
        },
        right: {
          name: p2.sender,
          value: formatNumber(p2.messages, locale),
          shareLabel: formatSharePct(p2.messages, p2.sharePct),
          sublabel: `${p2.avgWordsPerMsg} ${wordsUnit}`,
          isLeader: p2.messages > p1.messages,
        },
        leftPct: p1.sharePct,
        highlights: [
          {
            label: s.duoAvgPerDay,
            value: formatNumber(
              Math.round(meta.totalMessages / Math.max(1, meta.activeDays)),
              locale,
            ),
          },
          {
            label: s.duoStreak,
            value: dict.dashboard.overview.daysUnit(timing.longestStreakDays),
          },
        ],
      },
      footnote: s.overviewFootnote(formatNumber(meta.totalWords, locale)),
    });
  } else {
    slides.push({
      id: 'overview',
      shortLabel: labels.overview,
      title: s.overviewTitle,
      headline: meta.chatName,
      subtitle: dateRange || formatNumber(meta.activeDays, locale),
      bigValue: formatNumber(meta.totalMessages, locale),
      bigLabel: s.overviewBigLabel(formatNumber(meta.activeDays, locale)),
      bg: '#141519',
      fg: '#FAF9F6',
      muted: '#B6B9C5',
      barTrack: 'rgba(255,255,255,0.14)',
      barFill: '#FAF9F6',
      rows: report.participants.slice(0, 4).map((p) => ({
        label: p.sender,
        value: `${formatNumber(p.messages, locale)} (${formatSharePct(p.messages, p.sharePct)})`,
        pct: p.sharePct,
      })),
      footnote: s.overviewFootnote(formatNumber(meta.totalWords, locale)),
    });
  }

  const topStarter = starters.bySender[0];
  if (topStarter) {
    const maxS = Math.max(1, topStarter.count);
    if (isDuo) {
      const second = starters.bySender[1] ?? {
        sender: otherPerson(topStarter.sender),
        count: 0,
        sharePct: 0,
        avgBurstLength: 0,
        maxBurstLength: 0,
        doubleTextCount: 0,
      };
      const bestBurst =
        second.maxBurstLength > topStarter.maxBurstLength ? second : topStarter;
      slides.push({
        id: 'starters',
        shortLabel: labels.starters,
        title: s.startersTitle,
        headline: topStarter.sender,
        subtitle: s.startersSubtitle(topStarter.sharePct, starters.gapHours),
        bigValue: `${topStarter.count}`,
        bigLabel: s.startersBigLabel(starters.totalSessions),
        bg: '#204CE5',
        fg: '#FFFFFF',
        muted: '#D7E0FF',
        barTrack: 'rgba(255,255,255,0.2)',
        barFill: '#FFFFFF',
        rows: [],
        duo: {
          left: {
            name: topStarter.sender,
            value: String(topStarter.count),
            shareLabel: formatSharePct(topStarter.count, topStarter.sharePct),
            sublabel: s.startersMaxBurst(topStarter.maxBurstLength),
            isLeader: topStarter.count >= second.count,
          },
          right: {
            name: second.sender,
            value: String(second.count),
            shareLabel: formatSharePct(second.count, second.sharePct),
            sublabel: s.startersMaxBurst(second.maxBurstLength),
            isLeader: second.count > topStarter.count,
          },
          leftPct: topStarter.sharePct,
          highlights: [
            {
              label: s.duoSessions,
              value: formatNumber(starters.totalSessions, locale),
            },
            {
              label: s.duoMaxBurst,
              value: `${bestBurst.maxBurstLength} · ${bestBurst.sender}`,
            },
          ],
        },
        footnote: s.startersFootnote,
      });
    } else {
      slides.push({
        id: 'starters',
        shortLabel: labels.starters,
        title: s.startersTitle,
        headline: topStarter.sender,
        subtitle: s.startersSubtitle(topStarter.sharePct, starters.gapHours),
        bigValue: `${topStarter.count}`,
        bigLabel: s.startersBigLabel(starters.totalSessions),
        bg: '#204CE5',
        fg: '#FFFFFF',
        muted: '#D7E0FF',
        barTrack: 'rgba(255,255,255,0.2)',
        barFill: '#FFFFFF',
        rows: starters.bySender.slice(0, 4).map((row) => ({
          label: row.sender,
          value: `${row.count} (${formatSharePct(row.count, row.sharePct)})`,
          pct: (row.count / maxS) * 100,
          sublabel: s.startersMaxBurst(row.maxBurstLength),
        })),
        footnote: s.startersFootnote,
      });
    }
  }

  const topComedian = comedy.bySender[0];
  if (topComedian && topComedian.jokesLanded > 0) {
    const maxC = Math.max(1, topComedian.jokesLanded);
    const bestMoment = comedy.topMoments[0];
    const quoteBlock = bestMoment
      ? {
          text: bestMoment.text.slice(0, 120),
          author: bestMoment.sender,
          note: s.comedyMadeLaugh(bestMoment.laughRepliesCount),
        }
      : undefined;

    if (isDuo) {
      const second = comedy.bySender[1] ?? {
        sender: otherPerson(topComedian.sender),
        jokesLanded: 0,
        comedyRatePer100: 0,
        replyLaughs: 0,
        sequentialLaughs: 0,
      };
      const totalJ = topComedian.jokesLanded + second.jokesLanded;
      const leftPct =
        totalJ > 0 ? Number(((topComedian.jokesLanded / totalJ) * 100).toFixed(1)) : 50;
      const rightPct = Number((100 - leftPct).toFixed(1));
      slides.push({
        id: 'comedy',
        shortLabel: labels.comedy,
        title: s.comedyTitle,
        headline: topComedian.sender,
        subtitle: s.comedySubtitle(topComedian.comedyRatePer100),
        bigValue: `${topComedian.jokesLanded}`,
        bigLabel: s.comedyBigLabel,
        bg: '#D94226',
        fg: '#FFFFFF',
        muted: '#FFE1D8',
        barTrack: 'rgba(255,255,255,0.2)',
        barFill: '#FFFFFF',
        rows: [],
        duo: {
          left: {
            name: topComedian.sender,
            value: formatNumber(topComedian.jokesLanded, locale),
            shareLabel: `${leftPct}%`,
            sublabel: s.comedyDirectReplies(topComedian.replyLaughs),
            isLeader: topComedian.jokesLanded >= second.jokesLanded,
          },
          right: {
            name: second.sender,
            value: formatNumber(second.jokesLanded, locale),
            shareLabel: `${rightPct}%`,
            sublabel: s.comedyDirectReplies(second.replyLaughs),
            isLeader: second.jokesLanded > topComedian.jokesLanded,
          },
          leftPct,
        },
        quote: quoteBlock,
        footnote: s.comedyFootnote,
      });
    } else {
      slides.push({
        id: 'comedy',
        shortLabel: labels.comedy,
        title: s.comedyTitle,
        headline: topComedian.sender,
        subtitle: s.comedySubtitle(topComedian.comedyRatePer100),
        bigValue: `${topComedian.jokesLanded}`,
        bigLabel: s.comedyBigLabel,
        bg: '#D94226',
        fg: '#FFFFFF',
        muted: '#FFE1D8',
        barTrack: 'rgba(255,255,255,0.2)',
        barFill: '#FFFFFF',
        rows: comedy.bySender.slice(0, 4).map((c) => ({
          label: c.sender,
          value: `${c.jokesLanded}`,
          pct: (c.jokesLanded / maxC) * 100,
          sublabel: s.comedyDirectReplies(c.replyLaughs),
        })),
        quote: quoteBlock,
        footnote: s.comedyFootnote,
      });
    }
  }

  const topLaugher = laughter.bySender[0];
  if (topLaugher && topLaugher.laughMessages > 0) {
    const maxL = Math.max(1, topLaugher.laughMessages);
    if (isDuo) {
      const second = laughter.bySender[1] ?? {
        sender: otherPerson(topLaugher.sender),
        laughMessages: 0,
        laughRatePct: 0,
        longestLaugh: '',
        favoriteStyle: 'none',
      };
      const totalL = topLaugher.laughMessages + second.laughMessages;
      const leftPct =
        totalL > 0 ? Number(((topLaugher.laughMessages / totalL) * 100).toFixed(1)) : 50;
      const rightPct = Number((100 - leftPct).toFixed(1));
      slides.push({
        id: 'laughter',
        shortLabel: labels.laughter,
        title: s.laughterTitle,
        headline: topLaugher.sender,
        subtitle: s.laughterSubtitle(topLaugher.favoriteStyle),
        bigValue: `${topLaugher.laughMessages}`,
        bigLabel: s.laughterBigLabel(topLaugher.laughRatePct),
        bg: '#0F6E52',
        fg: '#FFFFFF',
        muted: '#CFF2E6',
        barTrack: 'rgba(255,255,255,0.2)',
        barFill: '#FFFFFF',
        rows: [],
        duo: {
          left: {
            name: topLaugher.sender,
            value: formatNumber(topLaugher.laughMessages, locale),
            shareLabel: `${leftPct}%`,
            sublabel: topLaugher.favoriteStyle,
            isLeader: topLaugher.laughMessages >= second.laughMessages,
          },
          right: {
            name: second.sender,
            value: formatNumber(second.laughMessages, locale),
            shareLabel: `${rightPct}%`,
            sublabel: second.favoriteStyle,
            isLeader: second.laughMessages > topLaugher.laughMessages,
          },
          leftPct,
          highlights: [
            {
              label: s.duoTotalLaughs,
              value: formatNumber(laughter.totalLaughMessages, locale),
            },
            {
              label: s.duoFavStyle,
              value: topLaugher.favoriteStyle,
            },
          ],
        },
        footnote: topLaugher.longestLaugh
          ? s.laughterLongest(topLaugher.longestLaugh.slice(0, 28))
          : s.laughterFootnote,
      });
    } else {
      slides.push({
        id: 'laughter',
        shortLabel: labels.laughter,
        title: s.laughterTitle,
        headline: topLaugher.sender,
        subtitle: s.laughterSubtitle(topLaugher.favoriteStyle),
        bigValue: `${topLaugher.laughMessages}`,
        bigLabel: s.laughterBigLabel(topLaugher.laughRatePct),
        bg: '#0F6E52',
        fg: '#FFFFFF',
        muted: '#CFF2E6',
        barTrack: 'rgba(255,255,255,0.2)',
        barFill: '#FFFFFF',
        rows: laughter.bySender.slice(0, 4).map((l) => ({
          label: l.sender,
          value: `${l.laughMessages}`,
          pct: (l.laughMessages / maxL) * 100,
          sublabel: l.favoriteStyle,
        })),
        footnote: topLaugher.longestLaugh
          ? s.laughterLongest(topLaugher.longestLaugh.slice(0, 28))
          : s.laughterFootnote,
      });
    }
  }

  const topWord = vocabulary.topWords[0];
  if (topWord) {
    const maxW = Math.max(1, topWord.count);
    slides.push({
      id: 'vocabulary',
      shortLabel: labels.vocabulary,
      title: s.vocabTitle,
      headline: `"${topWord.label}"`,
      subtitle: meta.includeStopwords ? s.vocabSubAll : s.vocabSubFiltered,
      bigValue: formatNumber(topWord.count, locale),
      bigLabel: s.vocabBigLabel,
      bg: '#5B21B6',
      fg: '#FFFFFF',
      muted: '#E4D8FF',
      barTrack: 'rgba(255,255,255,0.2)',
      barFill: '#FFFFFF',
      rows: vocabulary.topWords.slice(0, 5).map((w) => ({
        label: w.label,
        value: `${w.count}`,
        pct: (w.count / maxW) * 100,
      })),
      footnote:
        vocabulary.topEmojis.length > 0
          ? s.vocabTopEmojis(vocabulary.topEmojis.slice(0, 5).map((e) => e.label).join(' '))
          : s.vocabFootnote,
    });
  }

  const topSticker = report.extras.stickers.bySender[0];
  if (topSticker && report.extras.stickers.totalStickers >= 3) {
    const maxSt = Math.max(1, topSticker.count);
    const topEmojis = report.extras.stickers.topEmojis;
    if (isDuo) {
      const second = report.extras.stickers.bySender[1] ?? {
        sender: otherPerson(topSticker.sender),
        count: 0,
        sharePct: 0,
        favoriteEmoji: undefined,
      };
      slides.push({
        id: 'stickers',
        shortLabel: labels.stickers,
        title: s.stickersTitle,
        headline: topSticker.sender,
        subtitle: s.stickersSubtitle(topSticker.sharePct, topSticker.favoriteEmoji),
        bigValue: formatNumber(topSticker.count, locale),
        bigLabel: s.stickersBigLabel(topSticker.count, report.extras.stickers.totalStickers),
        bg: '#9D174D',
        fg: '#FFFFFF',
        muted: '#FCE7F3',
        barTrack: 'rgba(255,255,255,0.2)',
        barFill: '#FFFFFF',
        rows: [],
        duo: {
          left: {
            name: topSticker.sender,
            value: formatNumber(topSticker.count, locale),
            shareLabel: formatSharePct(topSticker.count, topSticker.sharePct),
            sublabel: topSticker.favoriteEmoji
              ? s.stickersFavEmoji(topSticker.favoriteEmoji)
              : undefined,
            isLeader: topSticker.count >= second.count,
          },
          right: {
            name: second.sender,
            value: formatNumber(second.count, locale),
            shareLabel: formatSharePct(second.count, second.sharePct),
            sublabel: second.favoriteEmoji
              ? s.stickersFavEmoji(second.favoriteEmoji)
              : undefined,
            isLeader: second.count > topSticker.count,
          },
          leftPct: topSticker.sharePct,
          highlights: [
            {
              label: s.duoTotalStickers,
              value: formatNumber(report.extras.stickers.totalStickers, locale),
            },
            ...(topEmojis.length > 0
              ? [
                  {
                    label: s.duoTopMoods,
                    value: topEmojis
                      .slice(0, 4)
                      .map((e) => e.label)
                      .join(' '),
                  },
                ]
              : []),
          ],
        },
        footnote:
          topEmojis.length > 0
            ? s.stickersTopVibes(topEmojis.slice(0, 5).map((e) => e.label).join(' '))
            : s.stickersFootnote,
      });
    } else {
      slides.push({
        id: 'stickers',
        shortLabel: labels.stickers,
        title: s.stickersTitle,
        headline: topSticker.sender,
        subtitle: s.stickersSubtitle(topSticker.sharePct, topSticker.favoriteEmoji),
        bigValue: formatNumber(topSticker.count, locale),
        bigLabel: s.stickersBigLabel(topSticker.count, report.extras.stickers.totalStickers),
        bg: '#9D174D',
        fg: '#FFFFFF',
        muted: '#FCE7F3',
        barTrack: 'rgba(255,255,255,0.2)',
        barFill: '#FFFFFF',
        rows: report.extras.stickers.bySender.slice(0, 4).map((row) => ({
          label: row.sender,
          value: `${formatNumber(row.count, locale)} (${formatSharePct(row.count, row.sharePct)})`,
          pct: (row.count / maxSt) * 100,
          sublabel: row.favoriteEmoji ? s.stickersFavEmoji(row.favoriteEmoji) : undefined,
        })),
        footnote:
          topEmojis.length > 0
            ? s.stickersTopVibes(topEmojis.slice(0, 5).map((e) => e.label).join(' '))
            : s.stickersFootnote,
      });
    }
  }

  const topSwearer = report.extras.profanity.bySender[0];
  if (topSwearer && report.extras.profanity.totalSwears >= 3) {
    const maxSw = Math.max(1, topSwearer.swearCount);
    const topSwearWords = report.extras.profanity.topWords;
    if (isDuo) {
      const second = report.extras.profanity.bySender[1] ?? {
        sender: otherPerson(topSwearer.sender),
        swearCount: 0,
        swearMessages: 0,
        swearRatePct: 0,
        sharePct: 0,
        topWord: undefined,
      };
      slides.push({
        id: 'profanity',
        shortLabel: labels.profanity,
        title: s.profanityTitle,
        headline: topSwearer.sender,
        subtitle: s.profanitySubtitle(topSwearer.swearRatePct, topSwearer.topWord),
        bigValue: formatNumber(topSwearer.swearCount, locale),
        bigLabel: s.profanityBigLabel(
          topSwearer.swearCount,
          report.extras.profanity.totalSwears,
        ),
        bg: '#881337',
        fg: '#FFFFFF',
        muted: '#FFE4E6',
        barTrack: 'rgba(255,255,255,0.2)',
        barFill: '#FFFFFF',
        rows: [],
        duo: {
          left: {
            name: topSwearer.sender,
            value: formatNumber(topSwearer.swearCount, locale),
            shareLabel: formatSharePct(topSwearer.swearCount, topSwearer.sharePct),
            sublabel: s.profanityRateMeta(topSwearer.swearRatePct, topSwearer.topWord),
            isLeader: topSwearer.swearCount >= second.swearCount,
          },
          right: {
            name: second.sender,
            value: formatNumber(second.swearCount, locale),
            shareLabel: formatSharePct(second.swearCount, second.sharePct),
            sublabel: s.profanityRateMeta(second.swearRatePct, second.topWord),
            isLeader: second.swearCount > topSwearer.swearCount,
          },
          leftPct: topSwearer.sharePct,
          highlights: [
            {
              label: s.duoTotalSwears,
              value: formatNumber(report.extras.profanity.totalSwears, locale),
            },
            ...(topSwearWords.length > 0
              ? [
                  {
                    label: s.duoTopSwears,
                    value: topSwearWords
                      .slice(0, 3)
                      .map((w) => w.label)
                      .join(' · '),
                  },
                ]
              : []),
          ],
        },
        footnote:
          topSwearWords.length > 0
            ? s.profanityTopWords(topSwearWords.slice(0, 4).map((w) => w.label).join(' · '))
            : s.profanityFootnote,
      });
    } else {
      slides.push({
        id: 'profanity',
        shortLabel: labels.profanity,
        title: s.profanityTitle,
        headline: topSwearer.sender,
        subtitle: s.profanitySubtitle(topSwearer.swearRatePct, topSwearer.topWord),
        bigValue: formatNumber(topSwearer.swearCount, locale),
        bigLabel: s.profanityBigLabel(
          topSwearer.swearCount,
          report.extras.profanity.totalSwears,
        ),
        bg: '#881337',
        fg: '#FFFFFF',
        muted: '#FFE4E6',
        barTrack: 'rgba(255,255,255,0.2)',
        barFill: '#FFFFFF',
        rows: report.extras.profanity.bySender.slice(0, 4).map((row) => ({
          label: row.sender,
          value: `${formatNumber(row.swearCount, locale)} (${formatSharePct(row.swearCount, row.sharePct)})`,
          pct: (row.swearCount / maxSw) * 100,
          sublabel: s.profanityRateMeta(row.swearRatePct, row.topWord),
        })),
        footnote:
          topSwearWords.length > 0
            ? s.profanityTopWords(topSwearWords.slice(0, 4).map((w) => w.label).join(' · '))
            : s.profanityFootnote,
      });
    }
  }

  const topMedia = report.extras.media.bySender[0];
  if (topMedia && report.extras.media.totalMedia >= 5) {
    const mediaSummary = report.extras.media;
    const maxMed = Math.max(1, topMedia.total);
    if (isDuo) {
      const second = mediaSummary.bySender[1] ?? {
        sender: otherPerson(topMedia.sender),
        total: 0,
        photos: 0,
        videos: 0,
        gifs: 0,
        voice: 0,
        sharePct: 0,
      };
      slides.push({
        id: 'media',
        shortLabel: labels.media,
        title: s.mediaTitle,
        headline: topMedia.sender,
        subtitle: s.mediaSubtitle(topMedia.sharePct),
        bigValue: formatNumber(topMedia.total, locale),
        bigLabel: s.mediaBigLabel(topMedia.total, mediaSummary.totalMedia),
        bg: '#0F5156',
        fg: '#FFFFFF',
        muted: '#CCFBF1',
        barTrack: 'rgba(255,255,255,0.2)',
        barFill: '#FFFFFF',
        rows: [],
        duo: {
          left: {
            name: topMedia.sender,
            value: formatNumber(topMedia.total, locale),
            shareLabel: formatSharePct(topMedia.total, topMedia.sharePct),
            sublabel: s.mediaBreakdownMeta(
              topMedia.photos,
              topMedia.videos,
              topMedia.gifs,
              topMedia.voice,
            ),
            isLeader: topMedia.total >= second.total,
          },
          right: {
            name: second.sender,
            value: formatNumber(second.total, locale),
            shareLabel: formatSharePct(second.total, second.sharePct),
            sublabel: s.mediaBreakdownMeta(
              second.photos,
              second.videos,
              second.gifs,
              second.voice,
            ),
            isLeader: second.total > topMedia.total,
          },
          leftPct: topMedia.sharePct,
          highlights: [
            {
              label: s.duoTotalMedia,
              value: formatNumber(mediaSummary.totalMedia, locale),
            },
            {
              label: s.duoPhotosVideos,
              value: `${formatNumber(mediaSummary.totalPhotos, locale)} / ${formatNumber(mediaSummary.totalVideos, locale)}`,
            },
          ],
        },
        footnote: s.mediaFootnote,
      });
    } else {
      slides.push({
        id: 'media',
        shortLabel: labels.media,
        title: s.mediaTitle,
        headline: topMedia.sender,
        subtitle: s.mediaSubtitle(topMedia.sharePct),
        bigValue: formatNumber(topMedia.total, locale),
        bigLabel: s.mediaBigLabel(topMedia.total, mediaSummary.totalMedia),
        bg: '#0F5156',
        fg: '#FFFFFF',
        muted: '#CCFBF1',
        barTrack: 'rgba(255,255,255,0.2)',
        barFill: '#FFFFFF',
        rows: mediaSummary.bySender.slice(0, 4).map((row) => ({
          label: row.sender,
          value: `${formatNumber(row.total, locale)} (${formatSharePct(row.total, row.sharePct)})`,
          pct: (row.total / maxMed) * 100,
          sublabel: s.mediaBreakdownMeta(row.photos, row.videos, row.gifs, row.voice),
        })),
        footnote: s.mediaFootnote,
      });
    }
  }

  slides.push({
    id: 'rhythm',
    shortLabel: labels.rhythm,
    title: s.rhythmTitle,
    headline: s.rhythmPeakHeadline(
      getWeekdayPluralLabel(timing.peakWeekday, locale),
      formatHourLabel(timing.peakHour, locale),
    ),
    subtitle: timing.busiestDay
      ? s.rhythmBusiestSub(timing.busiestDay.dateKey, timing.busiestDay.count)
      : s.rhythmStreakSub(timing.longestStreakDays),
    bigValue:
      locale === 'kaa'
        ? `${timing.longestStreakDays} к`
        : locale === 'ru'
          ? `${timing.longestStreakDays} д`
          : `${timing.longestStreakDays}d`,
    bigLabel: s.rhythmBigLabel,
    bg: '#A14B0C',
    fg: '#FFFFFF',
    muted: '#FCE5D0',
    barTrack: 'rgba(255,255,255,0.2)',
    barFill: '#FFFFFF',
    rows: [
      ...(timing.nightOwlBySender[0]
        ? [
            {
              label: s.rhythmNightOwl(timing.nightOwlBySender[0].label),
              value: s.rhythmMsgsUnit(timing.nightOwlBySender[0].count),
              pct: 100,
              sublabel: s.rhythmNightOwlSub,
            },
          ]
        : []),
      ...(timing.earlyBirdBySender[0]
        ? [
            {
              label: s.rhythmEarlyBird(timing.earlyBirdBySender[0].label),
              value: s.rhythmMsgsUnit(timing.earlyBirdBySender[0].count),
              pct: 80,
              sublabel: s.rhythmEarlyBirdSub,
            },
          ]
        : []),
      ...(timing.longestDrought
        ? [
            {
              label: s.rhythmDrought(timing.longestDrought.brokenBy),
              value: formatDurationShort(timing.longestDrought.durationMs, locale),
              pct: 65,
            },
          ]
        : []),
    ],
    footnote: s.rhythmFootnote,
  });

  if (timing.responseBySender.length > 0) {
    const fastest = timing.responseBySender[0];
    const maxMs = Math.max(1, ...timing.responseBySender.map((r) => r.medianReplyMs));
    if (isDuo && timing.responseBySender.length === 2) {
      const second = timing.responseBySender[1];
      const leftPct = Math.round(
        (second.medianReplyMs / Math.max(1, fastest.medianReplyMs + second.medianReplyMs)) * 100,
      );
      slides.push({
        id: 'speed',
        shortLabel: labels.speed,
        title: s.speedTitle,
        headline: fastest.sender,
        subtitle: s.speedSubtitle(fastest.replyCount),
        bigValue: formatDurationShort(fastest.medianReplyMs, locale),
        bigLabel: s.speedBigLabel,
        bg: '#0F3554',
        fg: '#FFFFFF',
        muted: '#CBE1F2',
        barTrack: 'rgba(255,255,255,0.2)',
        barFill: '#FFFFFF',
        rows: [],
        duo: {
          left: {
            name: fastest.sender,
            value: formatDurationShort(fastest.medianReplyMs, locale),
            sublabel: s.speedTurnsWithAvg(
              formatDurationShort(fastest.meanReplyMs, locale),
              fastest.replyCount,
            ),
            isLeader: true,
          },
          right: {
            name: second.sender,
            value: formatDurationShort(second.medianReplyMs, locale),
            sublabel: s.speedTurnsWithAvg(
              formatDurationShort(second.meanReplyMs, locale),
              second.replyCount,
            ),
            isLeader: false,
          },
          leftPct,
        },
        footnote: s.speedFootnote,
      });
    } else {
      slides.push({
        id: 'speed',
        shortLabel: labels.speed,
        title: s.speedTitle,
        headline: fastest.sender,
        subtitle: s.speedSubtitle(fastest.replyCount),
        bigValue: formatDurationShort(fastest.medianReplyMs, locale),
        bigLabel: s.speedBigLabel,
        bg: '#0F3554',
        fg: '#FFFFFF',
        muted: '#CBE1F2',
        barTrack: 'rgba(255,255,255,0.2)',
        barFill: '#FFFFFF',
        rows: timing.responseBySender.slice(0, 4).map((r) => ({
          label: r.sender,
          value: formatDurationShort(r.medianReplyMs, locale),
          pct: Math.max(18, 100 - (r.medianReplyMs / maxMs) * 65),
          sublabel: s.speedTurnsWithAvg(
            formatDurationShort(r.meanReplyMs, locale),
            r.replyCount,
          ),
        })),
        footnote: s.speedFootnote,
      });
    }
  }

  slides.push({
    id: 'awards',
    shortLabel: labels.awards,
    title: s.awardsTitle,
    headline: s.awardsHeadline(awards.length),
    subtitle: s.awardsSubtitle,
    bigValue: `${report.participants.length}`,
    bigLabel: s.awardsBigLabel,
    bg: '#271B3D',
    fg: '#FFFFFF',
    muted: '#DDD3F0',
    barTrack: 'rgba(255,255,255,0.18)',
    barFill: '#FFFFFF',
    rows: awards.slice(0, 5).map((a) => ({
      label: a.winner,
      sublabel: a.title,
      value: a.headlineStat,
      pct: 100,
    })),
    footnote: s.awardsFootnote,
  });

  slides.push({
    id: 'poster',
    shortLabel: labels.poster,
    title: s.posterTitle,
    headline: isDuo ? `${report.participants[0].sender} & ${report.participants[1].sender}` : meta.chatName,
    subtitle: dateRange || `${formatNumber(meta.totalMessages, locale)}`,
    bigValue: formatNumber(meta.totalMessages, locale),
    bigLabel: s.posterBigLabel,
    bg: '#141519',
    fg: '#FAF9F6',
    muted: '#B6B9C5',
    barTrack: 'rgba(255,255,255,0.16)',
    barFill: '#204CE5',
    rows: [
      ...(topStarter
        ? [{ label: s.posterStarter, value: `${topStarter.sender} (${topStarter.count})`, pct: 100 }]
        : []),
      ...(topComedian
        ? [{ label: s.posterComedy, value: `${topComedian.sender} (${topComedian.jokesLanded})`, pct: 90 }]
        : []),
      ...(topLaugher
        ? [{ label: s.posterLaughter, value: `${topLaugher.sender} (${topLaugher.laughMessages})`, pct: 80 }]
        : []),
      ...(topWord
        ? [{ label: s.posterWord, value: `"${topWord.label}" (${topWord.count})`, pct: 70 }]
        : []),
    ],
    footnote: s.posterFootnote,
  });

  return slides;
}
