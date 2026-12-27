import type { MediaKind, NormalizedMessage, ParseResult } from '../types/chat';
import { fixMetaMojibake } from './mojibake';

interface MetaMessage {
  sender_name?: unknown;
  timestamp_ms?: unknown;
  content?: unknown;
  photos?: unknown;
  videos?: unknown;
  audio_files?: unknown;
  gifs?: unknown;
  sticker?: unknown;
  share?: unknown;
  reactions?: unknown;
}

interface MetaChatExport {
  title?: unknown;
  participants?: unknown;
  messages?: unknown;
}

function detectMetaMedia(msg: MetaMessage): MediaKind | undefined {
  if (Array.isArray(msg.audio_files) && msg.audio_files.length > 0) return 'voice';
  if (msg.sticker) return 'sticker';
  if (Array.isArray(msg.gifs) && msg.gifs.length > 0) return 'gif';
  if (Array.isArray(msg.photos) && msg.photos.length > 0) return 'photo';
  if (Array.isArray(msg.videos) && msg.videos.length > 0) return 'video';
  if (msg.share) return 'other';
  return undefined;
}

export function isInstagramJson(data: unknown): boolean {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  const obj = data as MetaChatExport;
  if (!Array.isArray(obj.messages) || obj.messages.length === 0) return false;
  const sample = obj.messages.slice(0, 10) as MetaMessage[];
  return sample.some(
    (m) =>
      m &&
      typeof m === 'object' &&
      typeof m.sender_name === 'string' &&
      typeof m.timestamp_ms === 'number',
  );
}

export function parseInstagramExports(
  exportsList: unknown[],
  fallbackName: string,
): ParseResult {
  const seenKeys = new Set<string>();
  const messages: NormalizedMessage[] = [];
  const participantsSet = new Set<string>();
  let skippedCount = 0;
  let detectedTitle = '';

  for (let fileIdx = 0; fileIdx < exportsList.length; fileIdx += 1) {
    const obj = exportsList[fileIdx] as MetaChatExport;
    if (!detectedTitle && typeof obj.title === 'string' && obj.title.trim()) {
      detectedTitle = fixMetaMojibake(obj.title.trim());
    }

    if (Array.isArray(obj.participants)) {
      for (const p of obj.participants) {
        if (p && typeof p === 'object' && typeof (p as { name?: unknown }).name === 'string') {
          const cleanName = fixMetaMojibake((p as { name: string }).name.trim());
          if (cleanName) participantsSet.add(cleanName);
        }
      }
    }

    const rawMessages = Array.isArray(obj.messages) ? (obj.messages as MetaMessage[]) : [];
    for (let i = 0; i < rawMessages.length; i += 1) {
      const raw = rawMessages[i];
      if (!raw || typeof raw !== 'object') {
        skippedCount += 1;
        continue;
      }

      if (typeof raw.sender_name !== 'string' || typeof raw.timestamp_ms !== 'number') {
        skippedCount += 1;
        continue;
      }

      const sender = fixMetaMojibake(raw.sender_name.trim());
      const timestampMs = raw.timestamp_ms;
      const text = typeof raw.content === 'string' ? fixMetaMojibake(raw.content).trim() : '';

      const dedupeKey = `${sender}|${timestampMs}|${text}`;
      if (seenKeys.has(dedupeKey)) {
        skippedCount += 1;
        continue;
      }
      seenKeys.add(dedupeKey);

      const mediaType = detectMetaMedia(raw);
      const reactionsCount = Array.isArray(raw.reactions) ? raw.reactions.length : 0;

      if (sender) participantsSet.add(sender);
      messages.push({
        id: `ig-${fileIdx}-${i}`,
        sender,
        timestampMs,
        text,
        hasMedia: mediaType !== undefined,
        mediaType,
        reactionsCount,
        isForwarded: false,
        isEdited: false,
      });
    }
  }

  messages.sort((a, b) => a.timestampMs - b.timestampMs);

  return {
    kind: 'parsed',
    chat: {
      sourceFormat: 'instagram',
      chatName: detectedTitle || fallbackName,
      messages,
      participants: Array.from(participantsSet),
      skippedCount,
      warnings:
        exportsList.length > 1
          ? [`Merged ${exportsList.length} Instagram/Messenger export files and removed duplicates.`]
          : [],
    },
  };
}
