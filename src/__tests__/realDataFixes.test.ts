import { describe, expect, it } from 'vitest';
import { analyzeChat } from '../analytics/analyzeChat';
import { detectLaughter, isPureLaughReaction } from '../analytics/laughter';
import { collapseRepeatedChars, computeVocabulary } from '../analytics/tokenizer';
import { parseUploadedFiles } from '../parsers/detectAndParse';
import type { NormalizedMessage } from '../types/chat';

describe('real Telegram export accuracy fixes', () => {
  it('detects Runet keysmash laughter like аххвхвхахах and Аахахах', () => {
    expect(detectLaughter('аххвхвхахах').isLaugh).toBe(true);
    expect(detectLaughter('Аахахах, до завтра тогда').isLaugh).toBe(true);
    expect(detectLaughter('вхахахвхпхах').isLaugh).toBe(true);
  });

  it('distinguishes genuine laugh reactions from casual tone-softener sentences', () => {
    const casual = 'Скачал после того как надоели шахматы😂';
    const detCasual = detectLaughter(casual);
    expect(detCasual.isLaugh).toBe(true);
    expect(isPureLaughReaction(casual, detCasual)).toBe(false);

    const reaction = 'ахахахах';
    expect(isPureLaughReaction(reaction, detectLaughter(reaction))).toBe(true);
  });

  it('collapses stretched fillers and excludes colloquial slang from top words', () => {
    expect(collapseRepeatedChars('даааа')).toBe('да');
    expect(collapseRepeatedChars('неее')).toBe('не');
    expect(collapseRepeatedChars('щасс')).toBe('щас');

    const msgs: NormalizedMessage[] = [
      {
        id: '1',
        sender: 'A',
        timestampMs: 1_760_000_000_000,
        text: 'даааа неее чё гоу аххвхвхахах клеш клеш',
        hasMedia: false,
        reactionsCount: 0,
        isForwarded: false,
        isEdited: false,
      },
    ];
    const words = computeVocabulary(msgs, false).topWords.map((w) => w.label);
    expect(words).toContain('клеш');
    expect(words).not.toContain('даааа');
    expect(words).not.toContain('неее');
    expect(words).not.toContain('чё');
    expect(words).not.toContain('гоу');
    expect(words).not.toContain('аххвхвхахах');
  });

  it('merges renamed users by from_id, excludes sticker durations, parses reactions and groupLore', () => {
    const rawJson = JSON.stringify({
      name: 'Кибер Котлеты - ААА',
      messages: [
        {
          id: 1,
          type: 'service',
          date_unixtime: '1756220420',
          actor: 'Алтай',
          actor_id: 'user1',
          action: 'edit_group_title',
          title: 'Кибер Котлеты',
        },
        {
          id: 2,
          type: 'service',
          date_unixtime: '1756220432',
          actor: 'Алтай Новый',
          actor_id: 'user1',
          action: 'edit_group_photo',
        },
        {
          id: 3,
          type: 'message',
          date_unixtime: '1756220500',
          from: 'Алтай',
          from_id: 'user1',
          text: 'https://vt.tiktok.com/ZSCRdgMVP/ Тему*',
          edited_unixtime: '1756220510',
          reactions: [
            {
              emoji: '😂',
              count: 1,
              recent: [{ from: 'ToBi', from_id: 'user2' }],
            },
          ],
        },
        {
          id: 4,
          type: 'message',
          date_unixtime: '1756220520',
          from: 'ToBi',
          from_id: 'user2',
          reply_to_message_id: 3,
          media_type: 'sticker',
          sticker_emoji: '🤓',
          duration_seconds: 3,
          text: '',
        },
        {
          id: 5,
          type: 'message',
          date_unixtime: '1756220540',
          from: 'Алтай Новый',
          from_id: 'user1',
          media_type: 'voice_message',
          duration_seconds: 75,
          text: '',
        },
      ],
    });

    const parsed = parseUploadedFiles([{ name: 'result.json', content: rawJson }]);
    expect(parsed.kind).toBe('parsed');
    if (parsed.kind !== 'parsed') return;

    // Renamed user merged via stable from_id
    expect(parsed.chat.participants).toEqual(['Алтай Новый', 'ToBi']);

    const report = analyzeChat(parsed.chat, { gapHours: 6, includeStopwords: false });
    expect(report.extras.groupLore.titleHistory).toHaveLength(1);
    expect(report.extras.groupLore.photoChanges).toBe(1);
    expect(report.extras.links.topPlatforms[0]).toEqual({ platform: 'TikTok', count: 1 });
    expect(report.extras.replyPairs[0].total).toBe(1);
    expect(report.extras.reactions.receivedBySender[0].count).toBe(1);
    expect(report.extras.reactions.givenBySender[0]).toEqual({
      sender: 'ToBi',
      count: 1,
      favoriteEmoji: '😂',
    });
    // Laughing reaction credits comedy MVP
    expect(report.comedy.bySender.find((s) => s.sender === 'Алтай Новый')?.jokesLanded).toBe(1);
    // Sticker duration (3s) excluded; only voice note (75s) counted
    expect(report.extras.voiceDurationBySender).toEqual([
      { sender: 'Алтай Новый', totalSeconds: 75, count: 1 },
    ]);
    // Stickers leaderboard & top moods tracked accurately
    expect(report.extras.stickers.totalStickers).toBe(1);
    expect(report.extras.stickers.bySender[0]).toEqual({
      sender: 'ToBi',
      count: 1,
      sharePct: 100,
      favoriteEmoji: '🤓',
    });
    expect(report.extras.stickers.topEmojis).toEqual([{ label: '🤓', count: 1 }]);
  });
});
