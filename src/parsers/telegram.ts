import type {
  ChatCandidate,
  MediaKind,
  NormalizedMessage,
  ParseResult,
} from '../types/chat';

type TelegramTextEntity =
  | string
  | {
      type?: unknown;
      text?: unknown;
    };

interface TelegramReaction {
  count?: unknown;
}

interface TelegramMessage {
  id?: unknown;
  type?: unknown;
  date?: unknown;
  date_unixtime?: unknown;
  from?: unknown;
  actor?: unknown;
  text?: unknown;
  reply_to_message_id?: unknown;
  reactions?: unknown;
  media_type?: unknown;
  photo?: unknown;
  file?: unknown;
  sticker_emoji?: unknown;
  forwarded_from?: unknown;
  edited?: unknown;
  edited_unixtime?: unknown;
}

interface TelegramChatObject {
  id?: unknown;
  name?: unknown;
  type?: unknown;
  messages?: unknown;
  chats?: {
    list?: unknown;
  };
}

function flattenTelegramText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (!Array.isArray(value)) return '';
  const parts: string[] = [];
  for (const item of value as TelegramTextEntity[]) {
    if (typeof item === 'string') {
      parts.push(item);
    } else if (item && typeof item === 'object' && typeof item.text === 'string') {
      parts.push(item.text);
    }
  }
  return parts.join('');
}

function parseTelegramTimestamp(msg: TelegramMessage): number | null {
  if (typeof msg.date_unixtime === 'string' || typeof msg.date_unixtime === 'number') {
    const num = Number(msg.date_unixtime);
    if (Number.isFinite(num) && num > 0) {
      return num > 1e12 ? Math.round(num) : Math.round(num * 1000);
    }
  }
  if (typeof msg.date === 'string') {
    const parsed = Date.parse(msg.date);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return null;
}

function detectTelegramMedia(msg: TelegramMessage): MediaKind | undefined {
  if (typeof msg.media_type === 'string') {
    switch (msg.media_type) {
      case 'voice_message':
        return 'voice';
      case 'sticker':
        return 'sticker';
      case 'animation':
        return 'gif';
      case 'video_file':
      case 'video_message':
        return 'video';
      case 'audio_file':
        return 'audio';
      default:
        return 'other';
    }
  }
  if (msg.photo) return 'photo';
  if (msg.file) return 'file';
  return undefined;
}

function sumReactions(reactions: unknown): number {
  if (!Array.isArray(reactions)) return 0;
  let total = 0;
  for (const item of reactions as TelegramReaction[]) {
    if (item && typeof item === 'object' && typeof item.count === 'number' && item.count > 0) {
      total += item.count;
    }
  }
  return total;
}

function normalizeTelegramChat(
  chatObj: TelegramChatObject,
  fallbackName: string,
): ParseResult {
  const rawMessages = Array.isArray(chatObj.messages)
    ? (chatObj.messages as TelegramMessage[])
    : [];
  const messages: NormalizedMessage[] = [];
  const participantsSet = new Set<string>();
  let skippedCount = 0;

  for (let i = 0; i < rawMessages.length; i += 1) {
    const raw = rawMessages[i];
    if (!raw || typeof raw !== 'object') {
      skippedCount += 1;
      continue;
    }
    if (raw.type === 'service') {
      skippedCount += 1;
      continue;
    }

    const senderRaw = typeof raw.from === 'string' ? raw.from : typeof raw.actor === 'string' ? raw.actor : '';
    const sender = senderRaw.trim();
    const timestampMs = parseTelegramTimestamp(raw);
    if (!sender || timestampMs === null) {
      skippedCount += 1;
      continue;
    }

    let text = flattenTelegramText(raw.text).trim();
    const mediaType = detectTelegramMedia(raw);
    if (!text && mediaType === 'sticker' && typeof raw.sticker_emoji === 'string') {
      text = raw.sticker_emoji;
    }

    participantsSet.add(sender);
    messages.push({
      id: raw.id !== undefined ? String(raw.id) : `tg-${i}`,
      sender,
      timestampMs,
      text,
      replyToId:
        raw.reply_to_message_id !== undefined && raw.reply_to_message_id !== null
          ? String(raw.reply_to_message_id)
          : undefined,
      hasMedia: mediaType !== undefined,
      mediaType,
      reactionsCount: sumReactions(raw.reactions),
      isForwarded: Boolean(raw.forwarded_from),
      isEdited: Boolean(raw.edited || raw.edited_unixtime),
    });
  }

  messages.sort((a, b) => a.timestampMs - b.timestampMs);

  const chatName =
    typeof chatObj.name === 'string' && chatObj.name.trim()
      ? chatObj.name.trim()
      : fallbackName;

  return {
    kind: 'parsed',
    chat: {
      sourceFormat: 'telegram',
      chatName,
      messages,
      participants: Array.from(participantsSet),
      skippedCount,
      warnings:
        messages.length === 0
          ? ['No standard messages were found in this Telegram export.']
          : [],
    },
  };
}

export function isTelegramJson(data: unknown): boolean {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  const obj = data as TelegramChatObject;
  if (obj.chats && Array.isArray(obj.chats.list)) {
    return true;
  }
  if (!Array.isArray(obj.messages) || obj.messages.length === 0) return false;
  const sample = obj.messages.slice(0, 10) as TelegramMessage[];
  return sample.some(
    (m) =>
      m &&
      typeof m === 'object' &&
      ('date_unixtime' in m || 'from_id' in m || m.type === 'service' || m.type === 'message'),
  );
}

export function parseTelegramJson(
  data: unknown,
  fallbackName: string,
  selectedChatId?: string,
): ParseResult {
  const obj = data as TelegramChatObject;

  if (obj.chats && Array.isArray(obj.chats.list)) {
    const rawList = obj.chats.list as TelegramChatObject[];
    const nonEmpty = rawList.filter(
      (chat) => chat && typeof chat === 'object' && Array.isArray(chat.messages) && chat.messages.length > 0,
    );

    if (nonEmpty.length === 0) {
      return {
        kind: 'parsed',
        chat: {
          sourceFormat: 'telegram',
          chatName: fallbackName,
          messages: [],
          participants: [],
          skippedCount: 0,
          warnings: ['This Telegram account export contained no non-empty chats.'],
        },
      };
    }

    if (selectedChatId !== undefined) {
      const target = nonEmpty.find(
        (chat, idx) => String(chat.id ?? idx) === selectedChatId,
      );
      if (target) {
        return normalizeTelegramChat(target, fallbackName);
      }
    }

    if (nonEmpty.length === 1) {
      return normalizeTelegramChat(nonEmpty[0], fallbackName);
    }

    const candidates: ChatCandidate[] = nonEmpty
      .map((chat, idx) => ({
        id: String(chat.id ?? idx),
        name:
          typeof chat.name === 'string' && chat.name.trim()
            ? chat.name.trim()
            : `Chat ${idx + 1}`,
        messageCount: Array.isArray(chat.messages) ? chat.messages.length : 0,
        type: typeof chat.type === 'string' ? chat.type : undefined,
      }))
      .sort((a, b) => b.messageCount - a.messageCount);

    return {
      kind: 'select-chat',
      sourceFormat: 'telegram',
      candidates,
    };
  }

  return normalizeTelegramChat(obj, fallbackName);
}
