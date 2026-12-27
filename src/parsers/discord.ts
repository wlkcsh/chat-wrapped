import type { MediaKind, NormalizedMessage, ParseResult } from '../types/chat';

interface DiscordAuthor {
  name?: unknown;
  nickname?: unknown;
  isBot?: unknown;
}

interface DiscordReaction {
  count?: unknown;
}

interface DiscordAttachment {
  fileName?: unknown;
}

interface DiscordMessage {
  id?: unknown;
  type?: unknown;
  timestamp?: unknown;
  timestampEdited?: unknown;
  author?: DiscordAuthor;
  content?: unknown;
  attachments?: unknown;
  stickers?: unknown;
  reactions?: unknown;
  reference?: {
    messageId?: unknown;
  };
}

interface DiscordExport {
  channel?: {
    name?: unknown;
  };
  guild?: {
    name?: unknown;
  };
  messages?: unknown;
}

function detectDiscordMedia(msg: DiscordMessage): MediaKind | undefined {
  if (Array.isArray(msg.stickers) && msg.stickers.length > 0) return 'sticker';
  if (Array.isArray(msg.attachments) && msg.attachments.length > 0) {
    const first = msg.attachments[0] as DiscordAttachment;
    const name = typeof first?.fileName === 'string' ? first.fileName.toLowerCase() : '';
    if (/\.(png|jpe?g|webp|bmp)$/.test(name)) return 'photo';
    if (/\.gif$/.test(name)) return 'gif';
    if (/\.(mp4|mov|webm|mkv)$/.test(name)) return 'video';
    if (/\.(mp3|ogg|wav|m4a|opus)$/.test(name)) return 'audio';
    return 'file';
  }
  return undefined;
}

export function isDiscordJson(data: unknown): boolean {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  const obj = data as DiscordExport;
  if (!Array.isArray(obj.messages) || obj.messages.length === 0) return false;
  const sample = obj.messages.slice(0, 10) as DiscordMessage[];
  return sample.some(
    (m) =>
      m &&
      typeof m === 'object' &&
      m.author !== undefined &&
      typeof m.author === 'object' &&
      typeof m.timestamp === 'string',
  );
}

export function parseDiscordJson(data: unknown, fallbackName: string): ParseResult {
  const obj = data as DiscordExport;
  const rawMessages = Array.isArray(obj.messages) ? (obj.messages as DiscordMessage[]) : [];
  const messages: NormalizedMessage[] = [];
  const participantsSet = new Set<string>();
  let skippedCount = 0;

  for (let i = 0; i < rawMessages.length; i += 1) {
    const raw = rawMessages[i];
    if (!raw || typeof raw !== 'object' || !raw.author || typeof raw.author !== 'object') {
      skippedCount += 1;
      continue;
    }
    if (raw.author.isBot === true) {
      skippedCount += 1;
      continue;
    }

    const nickname = typeof raw.author.nickname === 'string' ? raw.author.nickname.trim() : '';
    const username = typeof raw.author.name === 'string' ? raw.author.name.trim() : '';
    const sender = nickname || username;
    const timestampMs =
      typeof raw.timestamp === 'string' ? Date.parse(raw.timestamp) : Number.NaN;

    if (!sender || !Number.isFinite(timestampMs)) {
      skippedCount += 1;
      continue;
    }

    const text = typeof raw.content === 'string' ? raw.content.trim() : '';
    const mediaType = detectDiscordMedia(raw);
    const reactionsCount = Array.isArray(raw.reactions)
      ? (raw.reactions as DiscordReaction[]).reduce(
          (sum, r) => sum + (typeof r?.count === 'number' && r.count > 0 ? r.count : 0),
          0,
        )
      : 0;

    participantsSet.add(sender);
    messages.push({
      id: raw.id !== undefined ? String(raw.id) : `dc-${i}`,
      sender,
      timestampMs,
      text,
      replyToId:
        raw.reference?.messageId !== undefined && raw.reference?.messageId !== null
          ? String(raw.reference.messageId)
          : undefined,
      hasMedia: mediaType !== undefined,
      mediaType,
      reactionsCount,
      isForwarded: false,
      isEdited: Boolean(raw.timestampEdited),
    });
  }

  messages.sort((a, b) => a.timestampMs - b.timestampMs);

  const channelName =
    typeof obj.channel?.name === 'string' ? obj.channel.name.trim() : '';
  const guildName =
    typeof obj.guild?.name === 'string' ? obj.guild.name.trim() : '';
  const chatName =
    guildName && channelName
      ? `${guildName} #${channelName}`
      : channelName || guildName || fallbackName;

  return {
    kind: 'parsed',
    chat: {
      sourceFormat: 'discord',
      chatName,
      messages,
      participants: Array.from(participantsSet),
      skippedCount,
      warnings: [],
    },
  };
}
