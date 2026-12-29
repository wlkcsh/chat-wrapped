import { describe, expect, it } from 'vitest';
import { analyzeChat } from '../analytics/analyzeChat';
import { getLocalizedAwards } from '../analytics/awards';
import { isQuestionMessage } from '../analytics/questions';
import { analyzeStarters } from '../analytics/starters';
import { analyzeTiming } from '../analytics/timing';
import { buildStorySlides } from '../components/wrapped/buildStorySlides';
import type { MediaKind, NormalizedMessage, ParsedChat } from '../types/chat';

function makeMsg(
  id: string,
  sender: string,
  tsMin: number,
  text: string,
  extra?: Partial<NormalizedMessage>,
): NormalizedMessage {
  return {
    id,
    sender,
    timestampMs: 1_760_000_000_000 + tsMin * 60_000,
    text,
    hasMedia: false,
    reactionsCount: 0,
    isForwarded: false,
    isEdited: false,
    ...extra,
  };
}

describe('conversation closers ("last word")', () => {
  it('attributes the sender immediately before each silence gap', () => {
    const msgs = [
      makeMsg('1', 'Alex', 0, 'hey'),
      makeMsg('2', 'Sam', 1, 'yo, talk later'),
      makeMsg('3', 'Alex', 400, 'morning'),
      makeMsg('4', 'Alex', 401, 'anyone up?'),
      makeMsg('5', 'Sam', 900, 'back now'),
    ];
    const summary = analyzeStarters(msgs, 6, ['Alex', 'Sam']);
    expect(summary.totalSessions).toBe(3);
    expect(summary.totalClosedSessions).toBe(2);
    expect(summary.bySender.find((s) => s.sender === 'Sam')?.sessionsEnded).toBe(1);
    expect(summary.bySender.find((s) => s.sender === 'Alex')?.sessionsEnded).toBe(1);
    expect(summary.bySender.find((s) => s.sender === 'Sam')?.endedSharePct).toBe(50);
  });
});

describe('mean and median reply times', () => {
  it('computes both median and arithmetic mean accurately', () => {
    const msgs = [
      makeMsg('1', 'Alex', 0, 'a'),
      makeMsg('2', 'Sam', 0.5, 'b'), // 30s
      makeMsg('3', 'Alex', 1, 'c'),
      makeMsg('4', 'Sam', 1.5, 'd'), // 30s
      makeMsg('5', 'Alex', 2, 'e'),
      makeMsg('6', 'Sam', 62, 'f'), // 3600s (1h)
    ];
    const timing = analyzeTiming(msgs);
    const sam = timing.responseBySender.find((r) => r.sender === 'Sam');
    expect(sam).toBeDefined();
    expect(sam?.medianReplyMs).toBe(30_000);
    expect(sam?.meanReplyMs).toBe(1_220_000);
  });
});

describe('media gallery breakdown and forwards', () => {
  it('excludes stickers from media gallery, tracks forwards, and builds Duo/group slides', () => {
    const addMedia = (
      id: string,
      sender: string,
      min: number,
      mediaType: MediaKind,
      isForwarded = false,
    ) => makeMsg(id, sender, min, '', { hasMedia: true, mediaType, isForwarded });

    const chat: ParsedChat = {
      sourceFormat: 'telegram',
      chatName: 'Alex & Sam',
      participants: ['Alex', 'Sam'],
      skippedCount: 0,
      warnings: [],
      messages: [
        addMedia('1', 'Alex', 0, 'photo'),
        addMedia('2', 'Alex', 1, 'photo'),
        addMedia('3', 'Alex', 2, 'video'),
        addMedia('4', 'Alex', 3, 'gif', true),
        addMedia('5', 'Alex', 4, 'voice'),
        addMedia('6', 'Alex', 5, 'sticker'),
        addMedia('7', 'Sam', 6, 'photo', true),
      ],
    };

    const report = analyzeChat(chat, { gapHours: 6, includeStopwords: false });
    expect(report.extras.media.totalMedia).toBe(6);
    expect(report.extras.media.totalPhotos).toBe(3);
    expect(report.extras.media.totalVideos).toBe(1);
    expect(report.extras.media.totalGifs).toBe(1);
    expect(report.extras.media.totalVoice).toBe(1);
    expect(report.extras.totalForwarded).toBe(2);

    const duoMediaSlide = buildStorySlides(report, 'ru').find((s) => s.id === 'media');
    expect(duoMediaSlide?.title).toBe('Кто чаще всех оживляет чат фото и видео');
    expect(duoMediaSlide?.duo).toBeDefined();

    const groupReport = analyzeChat(
      { ...chat, participants: ['Alex', 'Sam', 'Lee'] },
      { gapHours: 6, includeStopwords: false },
    );
    const groupMediaSlide = buildStorySlides(groupReport, 'en').find((s) => s.id === 'media');
    expect(groupMediaSlide?.duo).toBeUndefined();
    expect(groupMediaSlide?.rows.length).toBe(2);

    expect(getLocalizedAwards(report, 'en').some((a) => a.id === 'media-curator')).toBe(false);
  });
});

describe('multilingual question detection without question marks', () => {
  it('recognizes EN, RU, and KAA questions and avoids declarative false positives', () => {
    expect(isQuestionMessage('почему так поздно')).toBe(true);
    expect(isQuestionMessage('ты где')).toBe(true);
    expect(isQuestionMessage('можно ли прийти завтра')).toBe(true);
    expect(isQuestionMessage('неге келмедин')).toBe(true);
    expect(isQuestionMessage('барасын ба я')).toBe(true);
    expect(isQuestionMessage('where are you')).toBe(true);
    expect(isQuestionMessage('did you finish it')).toBe(true);

    expect(isQuestionMessage('потому что занят')).toBe(false);
    expect(isQuestionMessage('когда я пришел домой было темно')).toBe(false);
    expect(isQuestionMessage('what a great game')).toBe(false);
    expect(isQuestionMessage('https://example.com/?a=1')).toBe(true);
    expect(isQuestionMessage('https://example.com/page')).toBe(false);
  });
});
