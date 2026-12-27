import { describe, expect, it } from 'vitest';
import { prepareChat } from '../analytics/analyzeChat';
import { detectLaughter } from '../analytics/laughter';
import { computeVocabulary, tokenizeWords } from '../analytics/tokenizer';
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

describe('Karakalpak chat analytics upgrades', () => {
  it('normalizes mobile keyboard apostrophe variants in Latin Karakalpak', () => {
    expect(tokenizeWords('oʻz ha‘m gʼo bu’gin')).toEqual(["o'z", "ha'm", "g'o", "bu'gin"]);
  });

  it('merges official and Russian-keyboard Cyrillic variants in Top Words', () => {
    const msgs: NormalizedMessage[] = [
      makeMsg('1', 'A', '2026-08-01T12:00:00Z', 'қарақалпақ қарақалпақ қарақалпақ'),
      makeMsg('2', 'B', '2026-08-02T12:00:00Z', 'каракалпак каракалпак'),
    ];
    const topWords = computeVocabulary(msgs, false).topWords;
    expect(topWords[0]).toEqual({ label: 'қарақалпақ', count: 5 });
  });

  it('filters everyday Karakalpak Telegram fillers while preserving real content words', () => {
    const msgs: NormalizedMessage[] = [
      makeMsg(
        '1',
        'A',
        '2026-08-01T12:00:00Z',
        'бырак шыгар маган болд билмим кв қойщ haʻzir shıǵar лагман домбра',
      ),
    ];
    const words = computeVocabulary(msgs, false).topWords.map((w) => w.label);
    expect(words).toContain('лагман');
    expect(words).toContain('домбра');
    expect(words).not.toContain('бырак');
    expect(words).not.toContain('шыгар');
    expect(words).not.toContain('маган');
    expect(words).not.toContain('болд');
    expect(words).not.toContain('билмим');
    expect(words).not.toContain('кв');
    expect(words).not.toContain('қойщ');
    expect(words).not.toContain("ha'zir");
    expect(words).not.toContain('shıǵar');
  });

  it('detects extended Karakalpak laughter forms across scripts and apostrophes', () => {
    expect(detectLaughter('күлдик').isLaugh).toBe(true);
    expect(detectLaughter('қаттым').isLaugh).toBe(true);
    expect(detectLaughter('жарылды').isLaugh).toBe(true);
    expect(detectLaughter('kuʻldim').isLaugh).toBe(true);
    expect(detectLaughter('qattim').isLaugh).toBe(true);
    expect(detectLaughter('пхахах').isLaugh).toBe(true);
  });

  it('matches diacritic and apostrophe variants in Inside-Joke Search', () => {
    const chat: ParsedChat = {
      sourceFormat: 'telegram',
      chatName: 'Friends',
      participants: ['A', 'B'],
      skippedCount: 0,
      warnings: [],
      messages: [
        makeMsg('1', 'A', '2026-08-01T12:00:00Z', 'қарақалпақ oʻz'),
        makeMsg('2', 'B', '2026-08-02T12:00:00Z', "каракалпак o'z óz"),
      ],
    };
    const prepared = prepareChat(chat);

    const kaa = searchChatTerm(prepared, 'қарақалпақ');
    expect(kaa.totalOccurrences).toBe(2);
    expect(kaa.matchingMessages).toBe(2);

    const oz = searchChatTerm(prepared, 'oz');
    expect(oz.totalOccurrences).toBe(3);
    expect(oz.matchingMessages).toBe(2);
  });
});
