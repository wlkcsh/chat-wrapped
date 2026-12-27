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

  const slides: StorySlide[] = [
    {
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
    },
  ];

  const topStarter = starters.bySender[0];
  if (topStarter) {
    const maxS = Math.max(1, topStarter.count);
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

  const topComedian = comedy.bySender[0];
  if (topComedian && topComedian.jokesLanded > 0) {
    const maxC = Math.max(1, topComedian.jokesLanded);
    const bestMoment = comedy.topMoments[0];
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
      quote: bestMoment
        ? {
            text: bestMoment.text.slice(0, 120),
            author: bestMoment.sender,
            note: s.comedyMadeLaugh(bestMoment.laughRepliesCount),
          }
        : undefined,
      footnote: s.comedyFootnote,
    });
  }

  const topLaugher = laughter.bySender[0];
  if (topLaugher && topLaugher.laughMessages > 0) {
    const maxL = Math.max(1, topLaugher.laughMessages);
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
        report.extras.stickers.topEmojis.length > 0
          ? s.stickersTopVibes(
              report.extras.stickers.topEmojis
                .slice(0, 5)
                .map((e) => e.label)
                .join(' '),
            )
          : s.stickersFootnote,
    });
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
        sublabel: s.speedTurns(r.replyCount),
      })),
      footnote: s.speedFootnote,
    });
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
    headline: meta.chatName,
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
