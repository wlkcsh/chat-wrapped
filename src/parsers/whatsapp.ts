import type { MediaKind, NormalizedMessage, ParseResult } from '../types/chat';

const INVISIBLE_CHARS = /[\u200e\u200f\u202a-\u202e\ufeff]/g;

const ANDROID_LINE =
  /^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*([AaPp][Mm]))?\s*[-–]\s*([^:]+):\s*(.*)$/;

const IOS_LINE =
  /^\[(\d{1,2})[./-](\d{1,2})[./-](\d{2,4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*([AaPp][Mm]))?\]\s*([^:]+):\s*(.*)$/;

function buildTimestamp(
  partA: string,
  partB: string,
  yearRaw: string,
  hourRaw: string,
  minuteRaw: string,
  secondRaw: string | undefined,
  ampmRaw: string | undefined,
  dayFirst: boolean,
): number | null {
  const numA = Number(partA);
  const numB = Number(partB);
  let year = Number(yearRaw);
  if (year < 100) year += 2000;

  const day = dayFirst ? numA : numB;
  const month = dayFirst ? numB : numA;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  let hour = Number(hourRaw);
  const minute = Number(minuteRaw);
  const second = secondRaw ? Number(secondRaw) : 0;

  if (ampmRaw) {
    const isPm = ampmRaw.toLowerCase() === 'pm';
    if (isPm && hour < 12) hour += 12;
    if (!isPm && hour === 12) hour = 0;
  }

  const ts = new Date(year, month - 1, day, hour, minute, second).getTime();
  return Number.isFinite(ts) ? ts : null;
}

function detectWhatsAppDayFirst(lines: string[]): boolean {
  let seenFirstOver12 = false;
  let seenSecondOver12 = false;
  for (const line of lines.slice(0, 120)) {
    const match = ANDROID_LINE.exec(line) || IOS_LINE.exec(line);
    if (!match) continue;
    const first = Number(match[1]);
    const second = Number(match[2]);
    if (first > 12) seenFirstOver12 = true;
    if (second > 12) seenSecondOver12 = true;
    if (seenFirstOver12) return true;
    if (seenSecondOver12) return false;
  }
  return true;
}

function detectWhatsAppMedia(text: string): MediaKind | undefined {
  const lower = text.toLowerCase();
  if (lower.includes('<media omitted>')) return 'other';
  if (lower.includes('image omitted')) return 'photo';
  if (lower.includes('video omitted')) return 'video';
  if (lower.includes('audio omitted') || lower.includes('ptt-')) return 'voice';
  if (
    lower.includes('sticker omitted') ||
    (lower.includes('стикер') &&
      (lower.includes('отсутств') || lower.includes('не прикреп')))
  )
    return 'sticker';
  if (lower.includes('gif omitted')) return 'gif';
  return undefined;
}

export function looksLikeWhatsAppTxt(content: string): boolean {
  const lines = content
    .split(/\r?\n/)
    .slice(0, 25)
    .map((line) => line.replace(INVISIBLE_CHARS, '').trim())
    .filter(Boolean);
  let matched = 0;
  for (const line of lines) {
    if (ANDROID_LINE.test(line) || IOS_LINE.test(line)) {
      matched += 1;
    }
  }
  return matched >= 2;
}

export function parseWhatsAppTxt(content: string, fallbackName: string): ParseResult {
  const rawLines = content
    .split(/\r?\n/)
    .map((line) => line.replace(INVISIBLE_CHARS, ''));
  const dayFirst = detectWhatsAppDayFirst(rawLines);
  const messages: NormalizedMessage[] = [];
  const participantsSet = new Set<string>();
  let skippedCount = 0;

  for (let i = 0; i < rawLines.length; i += 1) {
    const line = rawLines[i];
    if (!line.trim()) continue;

    const match = ANDROID_LINE.exec(line) || IOS_LINE.exec(line);
    if (match) {
      const ts = buildTimestamp(
        match[1],
        match[2],
        match[3],
        match[4],
        match[5],
        match[6],
        match[7],
        dayFirst,
      );
      const sender = match[8].trim();
      const body = match[9].trim();
      if (ts === null || !sender) {
        skippedCount += 1;
        continue;
      }

      const mediaType = detectWhatsAppMedia(body);
      const cleanText = mediaType ? '' : body;
      participantsSet.add(sender);
      messages.push({
        id: `wa-${messages.length + 1}`,
        sender,
        timestampMs: ts,
        text: cleanText,
        hasMedia: mediaType !== undefined,
        mediaType,
        reactionsCount: 0,
        isForwarded: false,
        isEdited: false,
      });
    } else if (messages.length > 0 && !/^\d{1,2}[./-]\d{1,2}[./-]\d{2,4}/.test(line)) {
      const last = messages[messages.length - 1];
      last.text = last.text ? `${last.text}\n${line.trim()}` : line.trim();
    } else {
      skippedCount += 1;
    }
  }

  messages.sort((a, b) => a.timestampMs - b.timestampMs);

  return {
    kind: 'parsed',
    chat: {
      sourceFormat: 'whatsapp',
      chatName: fallbackName.replace(/\.txt$/i, '').replace(/^WhatsApp Chat with /i, '').trim() || fallbackName,
      messages,
      participants: Array.from(participantsSet),
      skippedCount,
      warnings: [],
    },
  };
}
