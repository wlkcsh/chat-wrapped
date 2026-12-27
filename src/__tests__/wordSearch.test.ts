import { describe, expect, it } from 'vitest';
import { prepareChat } from '../analytics/analyzeChat';
import { searchChatTerm } from '../analytics/wordSearch';
import type { NormalizedMessage, ParsedChat } from '../types/chat';

function makeMsg(id: string, sender: string, isoDate: string, text: string): NormalizedMessage {
  return {
    id,
    sender,
    timestampMs: Date.parse(isoDate),
    text,
    hasMedia: false,
    reactionsCount: 0,
    isForwarded: false,
    isEdited: false,
  };
}

function buildPrepared() {
  const chat: ParsedChat = {
    sourceFormat: 'telegram',
    chatName: 'Friends',
    participants: ['Alisher', 'Dana', 'Timur'],
    skippedCount: 0,
    warnings: [],
    messages: [
      makeMsg('1', 'Alisher', '2026-08-01T12:00:00Z', 'Пошли на лагман сегодня 😂'),
      makeMsg('2', 'Dana', '2026-08-05T13:00:00Z', 'Ауа, дым жаксы идея! Кк барыу'),
      makeMsg('3', 'Timur', '2026-09-10T18:00:00Z', 'Хочу лагмана и кофе'),
      makeMsg('4', 'Alisher', '2026-09-12T19:00:00Z', 'Лагман лагман дым жаксы 😂😂'),
      makeMsg('5', 'Dana', '2026-09-15T20:00:00Z', 'Аккаунт создан'),
    ],
  };
  return prepareChat(chat);
}

describe('searchChatTerm', () => {
  it('matches Russian inflections via stem prefix for words >= 3 chars', () => {
    const res = searchChatTerm(buildPrepared(), 'лагман');
    expect(res.totalOccurrences).toBe(4);
    expect(res.matchingMessages).toBe(3);
    expect(res.firstMention?.sender).toBe('Alisher');
    expect(res.peakMonth).toEqual({ monthKey: '2026-09', count: 3 });
    expect(res.bySender[0]).toEqual({ sender: 'Alisher', count: 3, sharePct: 75 });
  });

  it('uses exact token matching for short 2-char queries', () => {
    const res = searchChatTerm(buildPrepared(), 'кк');
    expect(res.totalOccurrences).toBe(1);
    expect(res.firstMention?.sender).toBe('Dana');
  });

  it('supports multi-word phrases and emoji searches', () => {
    const phrase = searchChatTerm(buildPrepared(), 'дым жаксы');
    expect(phrase.totalOccurrences).toBe(2);
    expect(phrase.firstMention?.sender).toBe('Dana');

    const emoji = searchChatTerm(buildPrepared(), '😂');
    expect(emoji.totalOccurrences).toBe(3);
    expect(emoji.matchingMessages).toBe(2);
  });

  it('returns zero counts cleanly when nothing matches', () => {
    const res = searchChatTerm(buildPrepared(), 'несуществующее');
    expect(res.totalOccurrences).toBe(0);
    expect(res.matchingMessages).toBe(0);
    expect(res.firstMention).toBeNull();
    expect(res.peakMonth).toBeNull();
    expect(res.sampleMatches).toEqual([]);
  });
});
