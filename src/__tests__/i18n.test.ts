import { describe, expect, it } from 'vitest';
import { analyzeChat } from '../analytics/analyzeChat';
import { getLocalizedAwards } from '../analytics/awards';
import {
  formatDurationShort,
  formatHourLabel,
  formatMonthLabel,
  formatSharePct,
  formatShortDate,
  getWeekdayLabels,
} from '../analytics/format';
import { buildStorySlides } from '../components/wrapped/buildStorySlides';
import { buildDemoTelegramJson } from '../data/demoChat';
import { detectBrowserLocale } from '../i18n/I18nContext';
import { ruPlural } from '../i18n/types';
import { parseUploadedFiles } from '../parsers/detectAndParse';

describe('detectBrowserLocale', () => {
  it('picks the first supported browser preference in order and defaults to en', () => {
    expect(detectBrowserLocale(['kaa-UZ', 'ru-RU'])).toBe('kaa');
    expect(detectBrowserLocale(['ru-RU', 'en-US'])).toBe('ru');
    expect(detectBrowserLocale(['uz-UZ', 'ru', 'en'])).toBe('ru');
    expect(detectBrowserLocale(['en-US', 'ru-RU'])).toBe('en');
    expect(detectBrowserLocale(['de-DE'])).toBe('en');
    expect(detectBrowserLocale([])).toBe('en');
  });
});

describe('ruPlural', () => {
  it('handles Russian singular, few, many, and teen exceptions accurately', () => {
    const pick = (n: number) => ruPlural(n, 'день', 'дня', 'дней');
    expect(pick(0)).toBe('дней');
    expect(pick(1)).toBe('день');
    expect(pick(2)).toBe('дня');
    expect(pick(4)).toBe('дня');
    expect(pick(5)).toBe('дней');
    expect(pick(11)).toBe('дней');
    expect(pick(14)).toBe('дней');
    expect(pick(21)).toBe('день');
    expect(pick(22)).toBe('дня');
    expect(pick(25)).toBe('дней');
    expect(pick(101)).toBe('день');
    expect(pick(111)).toBe('дней');
  });
});

describe('localized formatting', () => {
  it('formats durations, hours, weekdays, and months in English and Russian', () => {
    expect(formatDurationShort(6 * 86_400_000, 'en')).toBe('6d');
    expect(formatDurationShort(6 * 86_400_000, 'ru')).toBe('6д');
    expect(formatDurationShort((2 * 24 + 5) * 3_600_000, 'ru')).toBe('2д 5ч');
    expect(formatDurationShort(14 * 60_000, 'ru')).toBe('14м');

    expect(formatHourLabel(0, 'en')).toBe('12 AM');
    expect(formatHourLabel(0, 'ru')).toBe('00:00');
    expect(formatHourLabel(18, 'ru')).toBe('18:00');

    expect(getWeekdayLabels('en')[0]).toBe('Mon');
    expect(getWeekdayLabels('ru')[0]).toBe('Пн');

    expect(formatMonthLabel('2026-08', 'en')).toBe("Aug '26");
    expect(formatMonthLabel('2026-08', 'ru')).toBe("Авг '26");

    expect(formatDurationShort(6 * 86_400_000, 'kaa')).toBe('6к');
    expect(formatDurationShort((2 * 24 + 5) * 3_600_000, 'kaa')).toBe('2к 5ст');
    expect(formatHourLabel(0, 'kaa')).toBe('00:00');
    expect(getWeekdayLabels('kaa')[0]).toBe('Дш');
    expect(formatMonthLabel('2026-08', 'kaa')).toBe("Авг '26");
    expect(formatShortDate(Date.UTC(2026, 7, 15, 12, 0), 'kaa')).toBe('15 авг.');

    expect(formatSharePct(10, 0)).toBe('<0.1%');
    expect(formatSharePct(0, 0)).toBe('0%');
    expect(formatSharePct(42, 12.4)).toBe('12.4%');
  });
});

describe('Russian awards and Wrapped story slides', () => {
  it('localizes awards and story slides cleanly for Russian users', () => {
    const parsed = parseUploadedFiles([
      { name: 'sample-friends-chat.json', content: buildDemoTelegramJson() },
    ]);
    expect(parsed.kind).toBe('parsed');
    if (parsed.kind !== 'parsed') return;

    const report = analyzeChat(parsed.chat, { gapHours: 6, includeStopwords: false });
    const ruAwards = getLocalizedAwards(report, 'ru');
    expect(ruAwards.length).toBeGreaterThanOrEqual(4);
    expect(ruAwards.some((a) => a.title === 'Зачинщик')).toBe(true);
    expect(ruAwards.some((a) => a.title === 'Главный комик')).toBe(true);

    const ruSlides = buildStorySlides(report, 'ru');
    expect(ruSlides.length).toBeGreaterThanOrEqual(7);
    expect(ruSlides[0].title).toBe('Ваш чат в цифрах');
    expect(ruSlides.some((s) => s.title === 'Кто чаще писал первым')).toBe(true);
    expect(ruSlides.some((s) => s.title === 'Самое частое слово')).toBe(true);
  });

  it('localizes awards and story slides cleanly for Karakalpak users', () => {
    const parsed = parseUploadedFiles([
      { name: 'sample-friends-chat.json', content: buildDemoTelegramJson() },
    ]);
    expect(parsed.kind).toBe('parsed');
    if (parsed.kind !== 'parsed') return;

    const report = analyzeChat(parsed.chat, { gapHours: 6, includeStopwords: false });
    const kaaAwards = getLocalizedAwards(report, 'kaa');
    expect(kaaAwards.length).toBeGreaterThanOrEqual(4);
    expect(kaaAwards.some((a) => a.title === 'Биринши жазыўшы')).toBe(true);
    expect(kaaAwards.some((a) => a.title === 'Бас ҳәзилкеш')).toBe(true);

    const kaaSlides = buildStorySlides(report, 'kaa');
    expect(kaaSlides.length).toBeGreaterThanOrEqual(7);
    expect(kaaSlides[0].title).toBe('Чатыңыз санларда');
    expect(kaaSlides.some((s) => s.title === 'Ким көбирек биринши жазған')).toBe(true);
    expect(kaaSlides.some((s) => s.title === 'Ең көп қайталанған сөз')).toBe(true);
    expect(kaaSlides[0].duo).toBeUndefined();
  });

  it('builds duo head-to-head slides for 2-person private chats', () => {
    const dmJson = JSON.stringify({
      name: 'Sam',
      type: 'personal_chat',
      id: 2002,
      messages: [
        { id: 1, type: 'message', date_unixtime: '1700000000', from: 'Alex', from_id: 'user1001', text: 'Hey ready for coffee?' },
        { id: 2, type: 'message', date_unixtime: '1700000060', from: 'Sam', from_id: 'user2002', reply_to_message_id: 1, text: 'Hahaha yes!' },
        { id: 3, type: 'message', date_unixtime: '1700040000', from: 'Sam', from_id: 'user2002', text: 'Back online' },
        { id: 4, type: 'message', date_unixtime: '1700040060', from: 'Alex', from_id: 'user1001', reply_to_message_id: 3, text: 'lmao finally' },
      ],
    });
    const parsed = parseUploadedFiles([{ name: 'result.json', content: dmJson }]);
    expect(parsed.kind).toBe('parsed');
    if (parsed.kind !== 'parsed') return;

    const report = analyzeChat(parsed.chat, { gapHours: 6, includeStopwords: false });
    const slides = buildStorySlides(report, 'en');
    const overview = slides.find((s) => s.id === 'overview');
    const starters = slides.find((s) => s.id === 'starters');
    const comedy = slides.find((s) => s.id === 'comedy');
    const laughter = slides.find((s) => s.id === 'laughter');

    expect(overview?.headline).toBe('Alex & Sam');
    expect(overview?.duo).toBeDefined();
    expect(starters?.duo).toBeDefined();
    expect(comedy?.duo).toBeDefined();
    expect(laughter?.duo).toBeDefined();
  });
});
