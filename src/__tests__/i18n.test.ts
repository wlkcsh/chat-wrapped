import { describe, expect, it } from 'vitest';
import { analyzeChat } from '../analytics/analyzeChat';
import { getLocalizedAwards } from '../analytics/awards';
import {
  formatDurationShort,
  formatHourLabel,
  formatMonthLabel,
  formatSharePct,
  getWeekdayLabels,
} from '../analytics/format';
import { buildStorySlides } from '../components/wrapped/buildStorySlides';
import { buildDemoTelegramJson } from '../data/demoChat';
import { detectBrowserLocale } from '../i18n/I18nContext';
import { ruPlural } from '../i18n/types';
import { parseUploadedFiles } from '../parsers/detectAndParse';

describe('detectBrowserLocale', () => {
  it('picks the first supported browser preference in order and defaults to en', () => {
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
});
