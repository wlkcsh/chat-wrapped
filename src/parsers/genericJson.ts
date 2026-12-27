import type { NormalizedMessage, ParseResult } from '../types/chat';

type GenericRecord = Record<string, unknown>;

const SENDER_KEYS = ['sender', 'author', 'from', 'user', 'username', 'name'];
const TEXT_KEYS = ['text', 'message', 'content', 'body'];
const TIME_KEYS = ['timestamp_ms', 'timestamp', 'date', 'time', 'created_at', 'sent_at'];

function pickFirstString(record: GenericRecord, keys: string[]): string | undefined {
  for (const key of keys) {
    const val = record[key];
    if (typeof val === 'string' && val.trim()) {
      return val.trim();
    }
  }
  return undefined;
}

function pickTimestamp(record: GenericRecord): number | null {
  for (const key of TIME_KEYS) {
    const val = record[key];
    if (typeof val === 'number' && Number.isFinite(val)) {
      return val > 1e11 ? Math.round(val) : Math.round(val * 1000);
    }
    if (typeof val === 'string' && val.trim()) {
      const asNum = Number(val);
      if (Number.isFinite(asNum) && asNum > 1e8) {
        return asNum > 1e11 ? Math.round(asNum) : Math.round(asNum * 1000);
      }
      const parsed = Date.parse(val);
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }
  return null;
}

function extractMessageArray(data: unknown): GenericRecord[] | null {
  if (Array.isArray(data)) {
    return data.filter((item): item is GenericRecord => Boolean(item) && typeof item === 'object');
  }
  if (data && typeof data === 'object' && Array.isArray((data as GenericRecord).messages)) {
    return ((data as GenericRecord).messages as unknown[]).filter(
      (item): item is GenericRecord => Boolean(item) && typeof item === 'object',
    );
  }
  return null;
}

export function parseGenericJson(data: unknown, fallbackName: string): ParseResult {
  const list = extractMessageArray(data);
  if (!list || list.length === 0) {
    throw new Error(
      'Could not find a message list in this JSON file. Export from Telegram, Instagram, Discord, or provide an array of { sender, text, timestamp } objects.',
    );
  }

  const messages: NormalizedMessage[] = [];
  const participantsSet = new Set<string>();
  let skippedCount = 0;

  for (let i = 0; i < list.length; i += 1) {
    const raw = list[i];
    const sender = pickFirstString(raw, SENDER_KEYS);
    const text = pickFirstString(raw, TEXT_KEYS) ?? '';
    const timestampMs = pickTimestamp(raw);

    if (!sender || timestampMs === null) {
      skippedCount += 1;
      continue;
    }

    participantsSet.add(sender);
    messages.push({
      id: raw.id !== undefined ? String(raw.id) : `gen-${i}`,
      sender,
      timestampMs,
      text,
      hasMedia: false,
      reactionsCount: 0,
      isForwarded: false,
      isEdited: false,
    });
  }

  if (messages.length === 0) {
    throw new Error(
      'This JSON file does not match any supported chat export format (missing sender or timestamp fields).',
    );
  }

  messages.sort((a, b) => a.timestampMs - b.timestampMs);

  return {
    kind: 'parsed',
    chat: {
      sourceFormat: 'generic-json',
      chatName: fallbackName,
      messages,
      participants: Array.from(participantsSet),
      skippedCount,
      warnings: [],
    },
  };
}
