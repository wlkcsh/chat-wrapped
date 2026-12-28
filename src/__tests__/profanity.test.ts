import { describe, expect, it } from 'vitest';
import { analyzeChat } from '../analytics/analyzeChat';
import { getLocalizedAwards } from '../analytics/awards';
import { isProfaneToken, maskProfaneWord } from '../analytics/profanity';
import { buildStorySlides } from '../components/wrapped/buildStorySlides';
import type { NormalizedMessage, ParsedChat } from '../types/chat';

function makeMsg(id: string, sender: string, isoDate: string, text: string): NormalizedMessage {
  return {
    id,
    sender,
    timestampMs: Date.parse(isoDate),
    text,
    hasMedia: false,
    reactionsCount: 0,
    isForwarded: false,
    isEdited: false,
  };
}

describe('multilingual profanity detection & masking', () => {
  it('detects EN, RU (including stretched and code-switched), and KAA coarse words', () => {
    expect(isProfaneToken('блять')).toBe(true);
    expect(isProfaneToken('бляяяяять')).toBe(true);
    expect(isProfaneToken('пиздецго')).toBe(true);
    expect(isProfaneToken('нахуй')).toBe(true);
    expect(isProfaneToken('fuck')).toBe(true);
    expect(isProfaneToken('fuuuuck')).toBe(true);
    expect(isProfaneToken('wtf')).toBe(true);
    expect(isProfaneToken('shit')).toBe(true);
    expect(isProfaneToken('qotaq')).toBe(true);
    expect(isProfaneToken('aqmaq')).toBe(true);
  });

  it('avoids false positives on benign RU, EN, and KAA words', () => {
    const safeWords = [
      'употреблять',
      'оскорблять',
      'ребёнок',
      'хлеб',
      'колебаться',
      'скипидар',
      'художник',
      'мандарин',
      'застрахуй',
      'блин',
      'class',
      'classic',
      'pass',
      'grass',
      'assume',
      'assistant',
      'cocktail',
      'жынды',
    ];
    for (const word of safeWords) {
      expect(isProfaneToken(word), `Expected "${word}" to be safe`).toBe(false);
    }
  });

  it('masks words cleanly for shareable posters', () => {
    expect(maskProfaneWord('wtf')).toBe('w*f');
    expect(maskProfaneWord('fuck')).toBe('f**k');
    expect(maskProfaneWord('блять')).toBe('б***ь');
    expect(maskProfaneWord('пиздец')).toBe('п****ц');
  });

  it('generates profanity stats, award, and slides (both Duo and group) across EN/RU/KAA', () => {
    const duoChat: ParsedChat = {
      sourceFormat: 'telegram',
      chatName: 'Alex & Sam',
      participants: ['Alex', 'Sam'],
      skippedCount: 0,
      warnings: [],
      messages: [
        makeMsg('1', 'Alex', '2026-08-01T10:00:00Z', 'блять пиздец'),
        makeMsg('2', 'Alex', '2026-08-01T10:01:00Z', 'блять wtf'),
        makeMsg('3', 'Alex', '2026-08-01T10:02:00Z', 'fuck'),
        makeMsg('4', 'Sam', '2026-08-01T10:03:00Z', 'shit'),
      ],
    };

    const duoReport = analyzeChat(duoChat, { gapHours: 6, includeStopwords: false });
    expect(duoReport.extras.profanity.totalSwears).toBe(6);
    expect(duoReport.extras.profanity.bySender[0].sender).toBe('Alex');
    expect(duoReport.extras.profanity.bySender[0].swearCount).toBe(5);
    expect(duoReport.extras.profanity.bySender[0].topWord).toBe('б***ь');

    expect(getLocalizedAwards(duoReport, 'en').some((a) => a.id === 'sailor-mouth')).toBe(true);
    expect(getLocalizedAwards(duoReport, 'ru').some((a) => a.title === 'Главный сапожник')).toBe(true);
    expect(getLocalizedAwards(duoReport, 'kaa').some((a) => a.title === 'Тили өткир')).toBe(true);

    const duoSlide = buildStorySlides(duoReport, 'ru').find((s) => s.id === 'profanity');
    expect(duoSlide?.title).toBe('Кто матерится больше всех');
    expect(duoSlide?.duo).toBeDefined();

    const groupChat: ParsedChat = {
      ...duoChat,
      participants: ['Alex', 'Sam', 'Lee'],
      messages: [
        ...duoChat.messages,
        makeMsg('5', 'Lee', '2026-08-01T10:04:00Z', 'нахуй'),
      ],
    };
    const groupReport = analyzeChat(groupChat, { gapHours: 6, includeStopwords: false });
    const groupSlide = buildStorySlides(groupReport, 'en').find((s) => s.id === 'profanity');
    expect(groupSlide?.duo).toBeUndefined();
    expect(groupSlide?.rows.length).toBe(3);
  });
});
