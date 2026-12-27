import { describe, expect, it } from 'vitest';
import { parseUploadedFiles } from '../parsers/detectAndParse';
import { fixMetaMojibake } from '../parsers/mojibake';

function encodeAsMetaMojibake(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let out = '';
  for (const b of bytes) {
    out += String.fromCharCode(b);
  }
  return out;
}

describe('fixMetaMojibake', () => {
  it('decodes UTF-8-as-Latin-1 mojibake for Russian, Karakalpak, and emojis', () => {
    expect(fixMetaMojibake(encodeAsMetaMojibake('Привет 😂'))).toBe('Привет 😂');
    expect(fixMetaMojibake(encodeAsMetaMojibake('Қалайсың? Дым жақсы'))).toBe('Қалайсың? Дым жақсы');
  });

  it('leaves already valid Unicode strings untouched', () => {
    expect(fixMetaMojibake('Қалайсың 😂')).toBe('Қалайсың 😂');
    expect(fixMetaMojibake('plain ascii')).toBe('plain ascii');
  });
});

describe('parseUploadedFiles', () => {
  it('parses Telegram single-chat export with entity arrays, reactions, and skipped service items', () => {
    const json = JSON.stringify({
      name: 'Study Group',
      messages: [
        { id: 1, type: 'service', date_unixtime: '1700000000', actor: 'Alisher', action: 'create_group' },
        {
          id: 2,
          type: 'message',
          date_unixtime: '1700000100',
          from: 'Alisher',
          text: ['Check ', { type: 'bold', text: 'this link' }],
          reactions: [{ emoji: '🔥', count: 2 }, { emoji: '😂', count: 1 }],
        },
        {
          id: 3,
          type: 'message',
          date_unixtime: '1700000160',
          from: 'Dana',
          text: 'ахахахах',
          reply_to_message_id: 2,
        },
      ],
    });

    const result = parseUploadedFiles([{ name: 'result.json', content: json }]);
    expect(result.kind).toBe('parsed');
    if (result.kind !== 'parsed') return;

    expect(result.chat.sourceFormat).toBe('telegram');
    expect(result.chat.chatName).toBe('Study Group');
    expect(result.chat.skippedCount).toBe(1);
    expect(result.chat.messages).toHaveLength(2);
    expect(result.chat.messages[0].text).toBe('Check this link');
    expect(result.chat.messages[0].reactionsCount).toBe(3);
    expect(result.chat.messages[1].replyToId).toBe('2');
  });

  it('returns select-chat candidates for Telegram full-account exports and parses the chosen chat', () => {
    const accountJson = JSON.stringify({
      chats: {
        list: [
          {
            id: 10,
            name: 'Small Chat',
            type: 'personal_chat',
            messages: [{ id: 1, type: 'message', date_unixtime: '1700000000', from: 'A', text: 'hi' }],
          },
          {
            id: 20,
            name: 'Best Friends',
            type: 'private_group',
            messages: [
              { id: 1, type: 'message', date_unixtime: '1700000000', from: 'A', text: 'yo' },
              { id: 2, type: 'message', date_unixtime: '1700000060', from: 'B', text: 'ауа' },
            ],
          },
        ],
      },
    });

    const pickResult = parseUploadedFiles([{ name: 'result.json', content: accountJson }]);
    expect(pickResult.kind).toBe('select-chat');
    if (pickResult.kind !== 'select-chat') return;
    expect(pickResult.candidates[0].name).toBe('Best Friends');

    const chosen = parseUploadedFiles([{ name: 'result.json', content: accountJson }], '20');
    expect(chosen.kind).toBe('parsed');
    if (chosen.kind !== 'parsed') return;
    expect(chosen.chat.chatName).toBe('Best Friends');
    expect(chosen.chat.messages).toHaveLength(2);
  });

  it('merges and deduplicates multiple Instagram JSON files while fixing mojibake', () => {
    const file1 = JSON.stringify({
      title: encodeAsMetaMojibake('Друзья 😂'),
      participants: [{ name: encodeAsMetaMojibake('Алишер') }, { name: 'Dana' }],
      messages: [
        {
          sender_name: encodeAsMetaMojibake('Алишер'),
          timestamp_ms: 1700000000000,
          content: encodeAsMetaMojibake('Қалайсың?'),
          reactions: [{ reaction: encodeAsMetaMojibake('❤️'), actor: 'Dana' }],
        },
        {
          sender_name: 'Dana',
          timestamp_ms: 1700000060000,
          content: 'Good!',
        },
      ],
    });
    const file2 = JSON.stringify({
      title: encodeAsMetaMojibake('Друзья 😂'),
      messages: [
        {
          sender_name: 'Dana',
          timestamp_ms: 1700000060000,
          content: 'Good!',
        },
        {
          sender_name: 'Dana',
          timestamp_ms: 1700000120000,
          photos: [{ uri: 'img.jpg' }],
        },
      ],
    });

    const result = parseUploadedFiles([
      { name: 'message_1.json', content: file1 },
      { name: 'message_2.json', content: file2 },
    ]);
    expect(result.kind).toBe('parsed');
    if (result.kind !== 'parsed') return;

    expect(result.chat.sourceFormat).toBe('instagram');
    expect(result.chat.chatName).toBe('Друзья 😂');
    expect(result.chat.messages).toHaveLength(3);
    expect(result.chat.messages[0].sender).toBe('Алишер');
    expect(result.chat.messages[0].text).toBe('Қалайсың?');
    expect(result.chat.messages[2].mediaType).toBe('photo');
  });

  it('parses DiscordChatExporter JSON', () => {
    const discord = JSON.stringify({
      guild: { name: 'Weekend Crew' },
      channel: { name: 'general' },
      messages: [
        {
          id: '101',
          timestamp: '2026-01-10T18:00:00Z',
          author: { name: 'timur_dev', nickname: 'Timur' },
          content: 'Who is playing tonight?',
          reactions: [{ count: 3 }],
        },
        {
          id: '102',
          timestamp: '2026-01-10T18:01:00Z',
          author: { name: 'dana' },
          content: 'Me!',
          reference: { messageId: '101' },
        },
      ],
    });

    const result = parseUploadedFiles([{ name: 'general.json', content: discord }]);
    expect(result.kind).toBe('parsed');
    if (result.kind !== 'parsed') return;
    expect(result.chat.sourceFormat).toBe('discord');
    expect(result.chat.chatName).toBe('Weekend Crew #general');
    expect(result.chat.messages[0].reactionsCount).toBe(3);
    expect(result.chat.messages[1].replyToId).toBe('101');
  });

  it('parses WhatsApp Android and iOS exports with multiline continuations and media omitted', () => {
    const waText = [
      '\u200e[15/03/2026, 20:15:10] Alisher: First line',
      'second line continues here',
      '[15/03/2026, 20:16:00] Dana: <Media omitted>',
      '[15/03/2026, 20:17:05] Timur: image omitted',
    ].join('\n');

    const result = parseUploadedFiles([{ name: 'WhatsApp Chat with Crew.txt', content: waText }]);
    expect(result.kind).toBe('parsed');
    if (result.kind !== 'parsed') return;
    expect(result.chat.sourceFormat).toBe('whatsapp');
    expect(result.chat.messages).toHaveLength(3);
    expect(result.chat.messages[0].text).toBe('First line\nsecond line continues here');
    expect(result.chat.messages[1].hasMedia).toBe(true);
    expect(result.chat.messages[2].mediaType).toBe('photo');
  });

  it('parses generic JSON arrays and rejects invalid JSON clearly', () => {
    const generic = JSON.stringify([
      { sender: 'A', text: 'hello', timestamp: '2026-02-01T10:00:00Z' },
      { sender: 'B', text: 'world', timestamp: '2026-02-01T10:01:00Z' },
    ]);
    const res = parseUploadedFiles([{ name: 'custom.json', content: generic }]);
    expect(res.kind).toBe('parsed');

    expect(() => parseUploadedFiles([{ name: 'broken.json', content: '{not json' }])).toThrow(
      /valid JSON/i,
    );
  });

  it('excludes third-party bots and Telegram system accounts from personal_chat DMs', () => {
    const dmJson = JSON.stringify({
      name: 'Sam',
      type: 'personal_chat',
      id: 2002,
      messages: [
        { id: 1, type: 'message', date_unixtime: '1700000000', from: 'Alex', from_id: 'user1001', text: 'Hey!' },
        { id: 2, type: 'message', date_unixtime: '1700000060', from: 'Sam', from_id: 'user2002', text: 'Yo!' },
        { id: 3, type: 'message', date_unixtime: '1700000120', from: 'Alex', from_id: 'user1001', text: 'Nice' },
        { id: 4, type: 'message', date_unixtime: '1700000180', from: 'HelperBot', from_id: 'user9999', text: 'Auto reply' },
        { id: 5, type: 'message', date_unixtime: '1700000240', from: 'Telegram', from_id: 'user777000', text: 'System notice' },
      ],
    });

    const res = parseUploadedFiles([{ name: 'result.json', content: dmJson }]);
    expect(res.kind).toBe('parsed');
    if (res.kind !== 'parsed') return;

    expect(res.chat.participants).toEqual(['Alex', 'Sam']);
    expect(res.chat.messages).toHaveLength(3);
    expect(res.chat.skippedCount).toBe(2);
  });

  it('excludes Discord bot authors when isBot is true', () => {
    const discord = JSON.stringify({
      channel: { name: 'dm' },
      messages: [
        {
          id: '1',
          timestamp: '2026-01-10T18:00:00Z',
          author: { name: 'alex', isBot: false },
          content: 'Hello',
        },
        {
          id: '2',
          timestamp: '2026-01-10T18:01:00Z',
          author: { name: 'ModBot', isBot: true },
          content: 'Beep boop',
        },
      ],
    });

    const res = parseUploadedFiles([{ name: 'dm.json', content: discord }]);
    expect(res.kind).toBe('parsed');
    if (res.kind !== 'parsed') return;

    expect(res.chat.participants).toEqual(['alex']);
    expect(res.chat.messages).toHaveLength(1);
    expect(res.chat.skippedCount).toBe(1);
  });
});
