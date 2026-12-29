import type {
  CountItem,
  GroupLoreSummary,
  MediaSenderStat,
  NormalizedMessage,
  ReplyPairStat,
  SocialExtrasSummary,
  StickerSenderStat,
  TopReactedMessage,
} from '../types/chat';
import { analyzeProfanity } from './profanity';

const URL_REGEX = /(?:https?:\/\/|www\.)\S+/gi;
const TYPO_CORRECTION_REGEX = /^[\p{L}0-9-]{2,}\*$/u;

const EMPTY_LORE: GroupLoreSummary = {
  titleHistory: [],
  photoChanges: 0,
  pinEvents: 0,
  callsCount: 0,
  totalCallSeconds: 0,
};

function classifyPlatform(rawUrl: string): string {
  const withScheme = rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`;
  let host = '';
  try {
    host = new URL(withScheme).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return 'Link';
  }
  if (host.includes('tiktok.com')) return 'TikTok';
  if (host.includes('youtube.com') || host === 'youtu.be') return 'YouTube';
  if (host.includes('instagram.com')) return 'Instagram';
  if (host === 't.me' || host.includes('telegram.org')) return 'Telegram';
  if (host.includes('spotify.com')) return 'Spotify';
  if (host === 'x.com' || host.includes('twitter.com')) return 'X';
  if (host.includes('github.com')) return 'GitHub';
  if (host.includes('reddit.com')) return 'Reddit';
  if (host.includes('twitch.tv')) return 'Twitch';
  if (host.includes('discord.')) return 'Discord';
  return host;
}

export function analyzeExtras(
  messages: NormalizedMessage[],
  groupLore?: GroupLoreSummary,
  tokensByMessage?: string[][],
): SocialExtrasSummary {
  const idToSender = new Map<string, string>();
  for (let i = 0; i < messages.length; i += 1) {
    idToSender.set(messages[i].id, messages[i].sender);
  }

  const pairCounts = new Map<string, ReplyPairStat>();

  let totalReactions = 0;
  const reactionsReceived = new Map<string, number>();
  const reactionsGiven = new Map<string, number>();
  const givenEmojisBySender = new Map<string, Map<string, number>>();
  let topReactedMessage: TopReactedMessage | null = null;

  let totalLinks = 0;
  const platformCounts = new Map<string, number>();
  const linksBySender = new Map<string, number>();
  const senderPlatforms = new Map<string, Map<string, number>>();

  const voiceDuration = new Map<string, { totalSeconds: number; count: number }>();
  const editedCounts = new Map<string, number>();
  const forwardedCounts = new Map<string, number>();
  let totalForwarded = 0;

  let totalMedia = 0;
  let totalPhotos = 0;
  let totalVideos = 0;
  let totalGifs = 0;
  let totalVoice = 0;
  const mediaBySender = new Map<
    string,
    { total: number; photos: number; videos: number; gifs: number; voice: number }
  >();

  let totalStickers = 0;
  const stickersBySender = new Map<string, number>();
  const stickerEmojiCounts = new Map<string, number>();
  const senderStickerEmojis = new Map<string, Map<string, number>>();

  for (let i = 0; i < messages.length; i += 1) {
    const msg = messages[i];
    const sender = msg.sender;

    // 1. Reply Chemistry Pairs
    if (msg.replyToId !== undefined) {
      const targetSender = idToSender.get(msg.replyToId);
      if (targetSender && targetSender !== sender) {
        const [a, b] = sender < targetSender ? [sender, targetSender] : [targetSender, sender];
        const key = `${a}\0${b}`;
        let stat = pairCounts.get(key);
        if (!stat) {
          stat = { pair: [a, b], total: 0, aToB: 0, bToA: 0 };
          pairCounts.set(key, stat);
        }
        stat.total += 1;
        if (sender === a) stat.aToB += 1;
        else stat.bToA += 1;
      }
    }

    // 2. Reactions Spotlight
    if (msg.reactionsCount > 0) {
      totalReactions += msg.reactionsCount;
      reactionsReceived.set(sender, (reactionsReceived.get(sender) ?? 0) + msg.reactionsCount);

      if (msg.reactions && msg.reactions.length > 0) {
        const emojis: string[] = [];
        for (const r of msg.reactions) {
          emojis.push(r.emoji);
          for (const reactor of r.reactors) {
            if (!reactor || reactor === sender) continue;
            reactionsGiven.set(reactor, (reactionsGiven.get(reactor) ?? 0) + 1);
            let eMap = givenEmojisBySender.get(reactor);
            if (!eMap) {
              eMap = new Map<string, number>();
              givenEmojisBySender.set(reactor, eMap);
            }
            eMap.set(r.emoji, (eMap.get(r.emoji) ?? 0) + 1);
          }
        }
        if (
          msg.text.trim().length >= 3 &&
          (!topReactedMessage || msg.reactionsCount > topReactedMessage.totalReactions)
        ) {
          topReactedMessage = {
            sender,
            text: msg.text.trim(),
            timestampMs: msg.timestampMs,
            totalReactions: msg.reactionsCount,
            emojis,
          };
        }
      }
    }

    // 3. Links & Platform Curator
    if (
      msg.text &&
      (msg.text.includes('http') || msg.text.includes('www.') || msg.text.includes('HTTP'))
    ) {
      const urls = msg.text.match(URL_REGEX);
      if (urls && urls.length > 0) {
        let sMap = senderPlatforms.get(sender);
        if (!sMap) {
          sMap = new Map<string, number>();
          senderPlatforms.set(sender, sMap);
        }
        for (const url of urls) {
          const platform = classifyPlatform(url);
          totalLinks += 1;
          platformCounts.set(platform, (platformCounts.get(platform) ?? 0) + 1);
          linksBySender.set(sender, (linksBySender.get(sender) ?? 0) + 1);
          sMap.set(platform, (sMap.get(platform) ?? 0) + 1);
        }
      }
    }

    // 4. Voice & Video-Circle Podcast Duration (never stickers!)
    if (
      (msg.mediaType === 'voice' || msg.mediaType === 'video') &&
      msg.durationSeconds &&
      msg.durationSeconds > 0
    ) {
      const cur = voiceDuration.get(sender) ?? { totalSeconds: 0, count: 0 };
      cur.totalSeconds += msg.durationSeconds;
      cur.count += 1;
      voiceDuration.set(sender, cur);
    }

    // 5. Perfectionist (edited messages + asterisk typo corrections like "Тему*")
    if (msg.isEdited || (msg.text && TYPO_CORRECTION_REGEX.test(msg.text.trim()))) {
      editedCounts.set(sender, (editedCounts.get(sender) ?? 0) + 1);
    }

    // 5b. Forwarded messages
    if (msg.isForwarded) {
      totalForwarded += 1;
      forwardedCounts.set(sender, (forwardedCounts.get(sender) ?? 0) + 1);
    }

    // 5c. Non-sticker media gallery breakdown
    if (msg.hasMedia && msg.mediaType !== 'sticker') {
      totalMedia += 1;
      let mStat = mediaBySender.get(sender);
      if (!mStat) {
        mStat = { total: 0, photos: 0, videos: 0, gifs: 0, voice: 0 };
        mediaBySender.set(sender, mStat);
      }
      mStat.total += 1;
      if (msg.mediaType === 'photo') {
        totalPhotos += 1;
        mStat.photos += 1;
      } else if (msg.mediaType === 'video') {
        totalVideos += 1;
        mStat.videos += 1;
      } else if (msg.mediaType === 'gif') {
        totalGifs += 1;
        mStat.gifs += 1;
      } else if (msg.mediaType === 'voice' || msg.mediaType === 'audio') {
        totalVoice += 1;
        mStat.voice += 1;
      }
    }

    // 6. Stickers
    if (msg.mediaType === 'sticker') {
      totalStickers += 1;
      stickersBySender.set(sender, (stickersBySender.get(sender) ?? 0) + 1);
      const sEmoji = msg.stickerEmoji?.trim();
      if (sEmoji) {
        stickerEmojiCounts.set(sEmoji, (stickerEmojiCounts.get(sEmoji) ?? 0) + 1);
        let seMap = senderStickerEmojis.get(sender);
        if (!seMap) {
          seMap = new Map<string, number>();
          senderStickerEmojis.set(sender, seMap);
        }
        seMap.set(sEmoji, (seMap.get(sEmoji) ?? 0) + 1);
      }
    }
  }

  const replyPairs = Array.from(pairCounts.values())
    .sort((a, b) => b.total - a.total)
    .slice(0, 6);

  const receivedBySender = Array.from(reactionsReceived.entries())
    .map(([sender, count]) => ({ sender, count }))
    .sort((a, b) => b.count - a.count);

  const givenBySender = Array.from(reactionsGiven.entries())
    .map(([sender, count]) => {
      const eMap = givenEmojisBySender.get(sender);
      const favoriteEmoji =
        eMap && eMap.size > 0
          ? Array.from(eMap.entries()).sort((a, b) => b[1] - a[1])[0][0]
          : '👍';
      return { sender, count, favoriteEmoji };
    })
    .sort((a, b) => b.count - a.count);

  const topPlatforms = Array.from(platformCounts.entries())
    .map(([platform, count]) => ({ platform, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const linkSenders = Array.from(linksBySender.entries())
    .map(([sender, count]) => {
      const sMap = senderPlatforms.get(sender);
      const topPlatform =
        sMap && sMap.size > 0
          ? Array.from(sMap.entries()).sort((a, b) => b[1] - a[1])[0][0]
          : 'Link';
      return { sender, count, topPlatform };
    })
    .sort((a, b) => b.count - a.count);

  const voiceDurationBySender = Array.from(voiceDuration.entries())
    .map(([sender, data]) => ({ sender, totalSeconds: data.totalSeconds, count: data.count }))
    .sort((a, b) => b.totalSeconds - a.totalSeconds);

  const editedBySender = Array.from(editedCounts.entries())
    .map(([sender, count]) => ({ sender, count }))
    .sort((a, b) => b.count - a.count);

  const forwardedBySender = Array.from(forwardedCounts.entries())
    .map(([sender, count]) => ({ sender, count }))
    .sort((a, b) => b.count - a.count);

  const mediaSenders: MediaSenderStat[] = Array.from(mediaBySender.entries())
    .map(([sender, s]) => ({
      sender,
      total: s.total,
      photos: s.photos,
      videos: s.videos,
      gifs: s.gifs,
      voice: s.voice,
      sharePct: totalMedia > 0 ? Number(((s.total / totalMedia) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  const stickerSenders: StickerSenderStat[] = Array.from(stickersBySender.entries())
    .map(([sender, count]) => {
      const seMap = senderStickerEmojis.get(sender);
      const favoriteEmoji =
        seMap && seMap.size > 0
          ? Array.from(seMap.entries()).sort((a, b) => b[1] - a[1])[0][0]
          : undefined;
      return {
        sender,
        count,
        sharePct: totalStickers > 0 ? Number(((count / totalStickers) * 100).toFixed(1)) : 0,
        favoriteEmoji,
      };
    })
    .sort((a, b) => b.count - a.count);

  const topStickerEmojis: CountItem[] = Array.from(stickerEmojiCounts.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    replyPairs,
    reactions: {
      totalReactions,
      receivedBySender,
      givenBySender,
      topReactedMessage,
    },
    links: {
      totalLinks,
      topPlatforms,
      bySender: linkSenders,
    },
    voiceDurationBySender,
    editedBySender,
    forwardedBySender,
    totalForwarded,
    stickers: {
      totalStickers,
      bySender: stickerSenders,
      topEmojis: topStickerEmojis,
    },
    profanity: analyzeProfanity(messages, tokensByMessage),
    media: {
      totalMedia,
      totalPhotos,
      totalVideos,
      totalGifs,
      totalVoice,
      bySender: mediaSenders,
    },
    groupLore: groupLore ?? EMPTY_LORE,
  };
}
