import { describe, expect, it } from 'vitest';
import { analyzeChat } from '../analytics/analyzeChat';
import { analyzeComedy } from '../analytics/comedy';
import { formatDurationShort } from '../analytics/format';
import { detectLaughter } from '../analytics/laughter';
import { analyzeStarters } from '../analytics/starters';
import { computeVocabulary, tokenizeWords } from '../analytics/tokenizer';
import { buildDemoTelegramJson } from '../data/demoChat';
import { parseUploadedFiles } from '../parsers/detectAndParse';
import type { NormalizedMessage } from '../types/chat';

function makeMsg(
  id: string,
  sender: string,
  tsMin: number,
  text: string,
  replyToId?: string,
): NormalizedMessage {
  return {
    id,
    sender,
    timestampMs: 1_760_000_000_000 + tsMin * 60_000,
    text,
    replyToId,
    hasMedia: false,
    reactionsCount: 0,
    isForwarded: false,
    isEdited: false,
  };
}

describe('multilingual laughter detection', () => {
  it('recognizes English, Russian, Karakalpak, parens, and emoji laughs', () => {
    expect(detectLaughter('hahahaha that is wild').isLaugh).toBe(true);
    expect(detectLaughter('lmao true').isLaugh).toBe(true);
    expect(detectLaughter('ахахахах ору').isLaugh).toBe(true);
    expect(detectLaughter('дым кулдим)))').isLaugh).toBe(true);
    expect(detectLaughter('күлип жарылдым').isLaugh).toBe(true);
    expect(detectLaughter('that bug 💀').isLaugh).toBe(true);
    expect(detectLaughter('Let us meet at 7 PM').isLaugh).toBe(false);
  });
});

describe('multilingual tokenization & stopwords', () => {
  it('filters English, Russian, and Karakalpak stopwords across scripts while preserving real words', () => {
    const msgs = [
      makeMsg('1', 'Alisher', 0, "the and ауа дым менен кк ҳәм ha'm lagman lagman кофе"),
      makeMsg('2', 'Dana', 1, 'https://example.com/some/very/long/url лагман кофе'),
    ];
    const vocab = computeVocabulary(msgs, false);
    const words = vocab.topWords.map((w) => w.label);

    expect(words).toContain('lagman');
    expect(words).toContain('кофе');
    expect(words).not.toContain('ауа');
    expect(words).not.toContain('дым');
    expect(words).not.toContain('менен');
    expect(words).not.toContain('ҳәм');
    expect(words).not.toContain("ha'm");
    expect(words).not.toContain('https');
    expect(tokenizeWords("o'z qaraqalpaq")).toEqual(["o'z", 'qaraqalpaq']);
  });
});

describe('comedy attribution', () => {
  it('attributes explicit replies and 3-minute sequential laughs while ignoring self-laughs and spam bursts', () => {
    const msgs = [
      makeMsg('1', 'Timur', 0, 'My code finally compiled on the first try'),
      makeMsg('2', 'Timur', 0.5, 'haha kidding'),
      makeMsg('3', 'Dana', 1, 'ахахахах 😂😂😂', '1'),
      makeMsg('4', 'Dana', 1.2, 'literally dying'),
      makeMsg('5', 'Dana', 1.3, 'lmao still laughing', '1'),
      makeMsg('6', 'Alisher', 2, 'Wait for the runtime error'),
      makeMsg('7', 'Dana', 2.5, 'хахах точно'),
    ];
    const flags = msgs.map((m) => detectLaughter(m.text).isLaugh);
    const counts = new Map([
      ['Timur', 2],
      ['Dana', 4],
      ['Alisher', 1],
    ]);

    const summary = analyzeComedy(msgs, flags, counts);
    const timur = summary.bySender.find((s) => s.sender === 'Timur')!;
    const alisher = summary.bySender.find((s) => s.sender === 'Alisher')!;

    // Dana laughed twice at msg 1 (explicit reply), should deduplicate to 1
    expect(timur.jokesLanded).toBe(1);
    expect(timur.replyLaughs).toBe(1);
    // Dana's sequential laugh at msg 7 hits Alisher's msg 6
    expect(alisher.jokesLanded).toBe(1);
    expect(alisher.sequentialLaughs).toBe(1);
  });
});

describe('conversation starters and bursts', () => {
  it('splits sessions using configurable silence gaps and tracks burst streaks', () => {
    const msgs = [
      makeMsg('1', 'Alisher', 0, 'hey'),
      makeMsg('2', 'Alisher', 1, 'anyone free?'),
      makeMsg('3', 'Alisher', 2, 'plz'),
      makeMsg('4', 'Dana', 5, 'yes!'),
      makeMsg('5', 'Dana', 240, 'back after 4h'),
    ];

    const s6 = analyzeStarters(msgs, 6, ['Alisher', 'Dana']);
    expect(s6.totalSessions).toBe(1);
    expect(s6.bySender.find((x) => x.sender === 'Alisher')?.maxBurstLength).toBe(3);

    const s2 = analyzeStarters(msgs, 2, ['Alisher', 'Dana']);
    expect(s2.totalSessions).toBe(2);
    expect(s2.bySender.find((x) => x.sender === 'Dana')?.count).toBe(1);
  });
});

describe('duration formatting', () => {
  it('rolls over rounded 24h remainder into the next whole day', () => {
    const almostSixDaysMs = (5 * 24 + 23.8) * 3_600_000;
    expect(formatDurationShort(almostSixDaysMs)).toBe('6d');
    expect(formatDurationShort((2 * 24 + 5) * 3_600_000)).toBe('2d 5h');
  });
});

describe('end-to-end analysis on built-in multilingual demo chat', () => {
  it('produces valid stats, grounded awards, and zero NaN values', () => {
    const parsed = parseUploadedFiles([
      { name: 'sample-friends-chat.json', content: buildDemoTelegramJson() },
    ]);
    expect(parsed.kind).toBe('parsed');
    if (parsed.kind !== 'parsed') return;

    const report = analyzeChat(parsed.chat, { gapHours: 6, includeStopwords: false });

    expect(report.meta.totalMessages).toBeGreaterThan(250);
    expect(report.meta.participants).toHaveLength(3);
    expect(report.starters.totalSessions).toBeGreaterThan(20);
    expect(report.comedy.totalJokesLanded).toBeGreaterThan(10);
    expect(report.laughter.totalLaughMessages).toBeGreaterThan(20);
    expect(report.vocabulary.topWords.length).toBeGreaterThan(5);
    expect(report.awards.length).toBeGreaterThanOrEqual(4);
    expect(report.timing.longestDrought?.durationMs).toBeGreaterThan(5 * 86_400_000);

    for (const p of report.participants) {
      expect(Number.isNaN(p.sharePct)).toBe(false);
      expect(Number.isNaN(p.avgWordsPerMsg)).toBe(false);
    }
  });
});
