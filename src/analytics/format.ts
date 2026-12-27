import type { Locale } from '../i18n/types';

export function formatDurationShort(ms: number, locale: Locale = 'en'): string {
  const seconds = Math.max(0, Math.round(ms / 1000));
  if (seconds < 60) return locale === 'ru' ? `${seconds}с` : `${seconds}s`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return locale === 'ru' ? `${minutes}м` : `${minutes}m`;
  const hours = minutes / 60;
  if (hours < 24) {
    const val = hours >= 10 ? Math.round(hours) : hours.toFixed(1);
    return locale === 'ru' ? `${val}ч` : `${val}h`;
  }
  const totalHours = Math.round(hours);
  const days = Math.floor(totalHours / 24);
  const remHours = totalHours % 24;
  if (locale === 'ru') {
    return remHours > 0 ? `${days}д ${remHours}ч` : `${days}д`;
  }
  return remHours > 0 ? `${days}d ${remHours}h` : `${days}d`;
}

export function formatHourLabel(hour: number, locale: Locale = 'en'): string {
  const h = ((hour % 24) + 24) % 24;
  if (locale === 'ru') {
    return `${String(h).padStart(2, '0')}:00`;
  }
  if (h === 0) return '12 AM';
  if (h === 12) return '12 PM';
  return h < 12 ? `${h} AM` : `${h - 12} PM`;
}

export const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKDAY_LABELS_RU = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const WEEKDAY_PLURAL_RU = [
  'По понедельникам',
  'По вторникам',
  'По средам',
  'По четвергам',
  'По пятницам',
  'По субботам',
  'По воскресеньям',
];
const MONTH_NAMES_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_NAMES_RU = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];

export function getWeekdayLabels(locale: Locale = 'en'): string[] {
  return locale === 'ru' ? WEEKDAY_LABELS_RU : WEEKDAY_LABELS;
}

export function getWeekdayPluralLabel(dayIdx: number, locale: Locale = 'en'): string {
  const safe = ((dayIdx % 7) + 7) % 7;
  return locale === 'ru' ? WEEKDAY_PLURAL_RU[safe] : `${WEEKDAY_LABELS[safe]}s`;
}

export function formatMonthLabel(monthKey: string, locale: Locale = 'en'): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!Number.isFinite(y) || !Number.isFinite(m)) return monthKey;
  const shortYear = String(y).slice(2);
  const names = locale === 'ru' ? MONTH_NAMES_RU : MONTH_NAMES_EN;
  return `${names[(m - 1) % 12]} '${shortYear}`;
}

export function formatDateRange(firstMs: number, lastMs: number, locale: Locale = 'en'): string {
  if (!firstMs || !lastMs) return '';
  const fmt = new Intl.DateTimeFormat(locale === 'ru' ? 'ru-RU' : 'en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  if (locale === 'ru') {
    return `с ${fmt.format(new Date(firstMs))} по ${fmt.format(new Date(lastMs))}`;
  }
  return `${fmt.format(new Date(firstMs))} to ${fmt.format(new Date(lastMs))}`;
}

export function formatShortDate(ms: number, locale: Locale = 'en'): string {
  return new Intl.DateTimeFormat(locale === 'ru' ? 'ru-RU' : 'en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(ms));
}

export function formatNumber(n: number, locale: Locale = 'en'): string {
  return n.toLocaleString(locale === 'ru' ? 'ru-RU' : 'en-US');
}

export function formatSharePct(count: number, sharePct: number): string {
  if (count > 0 && sharePct === 0) return '<0.1%';
  return `${sharePct}%`;
}
