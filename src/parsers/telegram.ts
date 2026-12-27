import type {
  ChatCandidate,
  GroupLoreSummary,
  MediaKind,
  MessageReaction,
  NormalizedMessage,
  ParseResult,
} from '../types/chat';

type TelegramTextEntity =
  | string
  | {
      type?: unknown;
      text?: unknown;
    };

interface TelegramRecentReactor {
  from?: unknown;
  from_id?: unknown;
}

interface TelegramReaction {
  emoji?: unknown;
  count?: unknown;
  recent?: unknown;
}

interface TelegramMessage {
  id?: unknown;
  type?: unknown;
  action?: unknown;
  title?: unknown;
  date?: unknown;
  date_unixtime?: unknown;
  from?: unknown;
  from_id?: unknown;
  actor?: unknown;
  actor_id?: unknown;
  text?: unknown;
  reply_to_message_id?: unknown;
  reactions?: unknown;
  media_type?: unknown;
  photo?: unknown;
  file?: unknown;
  sticker_emoji?: unknown;
  duration_seconds?: unknown;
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
  if (typeof msg.sticker_emoji === 'string' && msg.sticker_emoji.length > 0) return 'sticker';
  if (msg.photo) return 'photo';
  if (msg.file) return 'file';
  return undefined;
}

const TELEGRAM_SYSTEM_ID = 'user777000';

function parseReactions(
  reactions: unknown,
  idToName: Map<string, string>,
  allowedPersonalIds?: Set<string> | null,
): { total: number; list: MessageReaction[] } {
  if (!Array.isArray(reactions)) return { total: 0, list: [] };
  let total = 0;
  const list: MessageReaction[] = [];

  for (const item of reactions as TelegramReaction[]) {
    if (!item || typeof item !== 'object') continue;
    const count = typeof item.count === 'number' && item.count > 0 ? item.count : 0;
    if (count === 0) continue;
    total += count;

    const emoji = typeof item.emoji === 'string' ? item.emoji : '';
    const reactors: string[] = [];
    if (Array.isArray(item.recent)) {
      for (const r of item.recent as TelegramRecentReactor[]) {
        if (!r || typeof r !== 'object') continue;
        const rId = typeof r.from_id === 'string' ? r.from_id : '';
        if (rId === TELEGRAM_SYSTEM_ID) continue;
        if (allowedPersonalIds && rId && !allowedPersonalIds.has(rId)) continue;
        const rName = typeof r.from === 'string' ? r.from.trim() : '';
        const resolved = (rId && idToName.get(rId)) || rName;
        if (resolved) reactors.push(resolved);
      }
    }
    if (emoji) {
      list.push({ emoji, count, reactors });
    }
  }

  return { total, list };
}

function resolvePersonalChatAllowedIds(
  chatObj: TelegramChatObject,
  rawMessages: TelegramMessage[],
): Set<string> | null {
  if (chatObj.type !== 'personal_chat') return null;

  const counts = new Map<string, number>();
  for (let i = 0; i < rawMessages.length; i += 1) {
    const raw = rawMessages[i];
    if (!raw || typeof raw !== 'object' || raw.type === 'service') continue;
    const fromId = typeof raw.from_id === 'string' ? raw.from_id : '';
    if (!fromId || fromId === TELEGRAM_SYSTEM_ID || fromId.startsWith('channel')) continue;
    counts.set(fromId, (counts.get(fromId) ?? 0) + 1);
  }

  if (counts.size === 0) return null;

  const allowed = new Set<string>();
  if (chatObj.id !== undefined && chatObj.id !== null) {
    const peerId = `user${chatObj.id}`;
    if (counts.has(peerId)) {
      allowed.add(peerId);
    }
  }

  const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  for (const [id] of sorted) {
    if (allowed.size >= 2) break;
    allowed.add(id);
  }

  return allowed;
}

function buildCanonicalNameMap(rawMessages: TelegramMessage[]): Map<string, string> {
  const idToName = new Map<string, string>();
  for (let i = 0; i < rawMessages.length; i += 1) {
    const raw = rawMessages[i];
    if (!raw || typeof raw !== 'object') continue;
    const userId =
      typeof raw.from_id === 'string'
        ? raw.from_id
        : typeof raw.actor_id === 'string'
          ? raw.actor_id
          : '';
    const name =
      typeof raw.from === 'string'
        ? raw.from.trim()
        : typeof raw.actor === 'string'
          ? raw.actor.trim()
          : '';
    if (userId && name) {
      idToName.set(userId, name);
    }
  }
  return idToName;
}

function normalizeTelegramChat(
  chatObj: TelegramChatObject,
  fallbackName: string,
): ParseResult {
  const rawMessages = Array.isArray(chatObj.messages)
    ? (chatObj.messages as TelegramMessage[])
    : [];
  const idToName = buildCanonicalNameMap(rawMessages);
  const allowedPersonalIds = resolvePersonalChatAllowedIds(chatObj, rawMessages);

  const messages: NormalizedMessage[] = [];
  const participantsSet = new Set<string>();
  const groupLore: GroupLoreSummary = {
    titleHistory: [],
    photoChanges: 0,
    pinEvents: 0,
    callsCount: 0,
    totalCallSeconds: 0,
  };
  let skippedCount = 0;

  for (let i = 0; i < rawMessages.length; i += 1) {
    const raw = rawMessages[i];
    if (!raw || typeof raw !== 'object') {
      skippedCount += 1;
      continue;
    }

    const timestampMs = parseTelegramTimestamp(raw);

    if (raw.type === 'service') {
      skippedCount += 1;
      const actorId = typeof raw.actor_id === 'string' ? raw.actor_id : '';
      const actorRaw = typeof raw.actor === 'string' ? raw.actor.trim() : '';
      const actor = (actorId && idToName.get(actorId)) || actorRaw || 'Unknown';

      if (raw.action === 'edit_group_title' && typeof raw.title === 'string' && raw.title.trim() && timestampMs !== null) {
        groupLore.titleHistory.push({
          title: raw.title.trim(),
          actor,
          timestampMs,
        });
      } else if (raw.action === 'edit_group_photo') {
        groupLore.photoChanges += 1;
      } else if (raw.action === 'pin_message') {
        groupLore.pinEvents += 1;
      } else if (raw.action === 'phone_call') {
        groupLore.callsCount += 1;
        if (typeof raw.duration_seconds === 'number' && raw.duration_seconds > 0) {
          groupLore.totalCallSeconds += raw.duration_seconds;
        }
      }
      continue;
    }

    const fromId =
      typeof raw.from_id === 'string'
        ? raw.from_id
        : typeof raw.actor_id === 'string'
          ? raw.actor_id
          : '';
    if (fromId === TELEGRAM_SYSTEM_ID) {
      skippedCount += 1;
      continue;
    }
    if (allowedPersonalIds !== null && (!fromId || !allowedPersonalIds.has(fromId))) {
      skippedCount += 1;
      continue;
    }
    const senderRaw =
      typeof raw.from === 'string'
        ? raw.from.trim()
        : typeof raw.actor === 'string'
          ? raw.actor.trim()
          : '';
    const sender = (fromId && idToName.get(fromId)) || senderRaw;
    if (!sender || timestampMs === null) {
      skippedCount += 1;
      continue;
    }

    const text = flattenTelegramText(raw.text).trim();
    const mediaType = detectTelegramMedia(raw);
    const stickerEmoji =
      mediaType === 'sticker' && typeof raw.sticker_emoji === 'string'
        ? raw.sticker_emoji
        : undefined;

    // Only keep duration for voice, video, and audio (never stickers/gifs)
    const durationSeconds =
      (mediaType === 'voice' || mediaType === 'video' || mediaType === 'audio') &&
      typeof raw.duration_seconds === 'number' &&
      raw.duration_seconds > 0
        ? raw.duration_seconds
        : undefined;

    const { total: reactionsCount, list: reactions } = parseReactions(
      raw.reactions,
      idToName,
      allowedPersonalIds,
    );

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
      stickerEmoji,
      durationSeconds,
      reactionsCount,
      reactions: reactions.length > 0 ? reactions : undefined,
      isForwarded: Boolean(raw.forwarded_from),
      isEdited: Boolean(raw.edited || raw.edited_unixtime),
    });
  }

  messages.sort((a, b) => a.timestampMs - b.timestampMs);
  groupLore.titleHistory.sort((a, b) => a.timestampMs - b.timestampMs);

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
      groupLore,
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
      (chat) =>
        chat && typeof chat === 'object' && Array.isArray(chat.messages) && chat.messages.length > 0,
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
