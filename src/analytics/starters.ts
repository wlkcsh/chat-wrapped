import type { NormalizedMessage, StarterStat, StartersSummary } from '../types/chat';

export function analyzeStarters(
  messages: NormalizedMessage[],
  gapHours: number,
  participants: string[],
): StartersSummary {
  const gapMs = Math.max(1, gapHours) * 3_600_000;
  const sessionCounts = new Map<string, number>();
  const endedCounts = new Map<string, number>();
  const burstCount = new Map<string, number>();
  const burstSum = new Map<string, number>();
  const maxBurst = new Map<string, number>();
  const doubleTexts = new Map<string, number>();

  for (const p of participants) {
    sessionCounts.set(p, 0);
    endedCounts.set(p, 0);
    burstCount.set(p, 0);
    burstSum.set(p, 0);
    maxBurst.set(p, 0);
    doubleTexts.set(p, 0);
  }

  let totalSessions = 0;
  let totalClosedSessions = 0;
  let currentBurstSender = '';
  let currentBurstLen = 0;

  const flushBurst = (): void => {
    if (!currentBurstSender || currentBurstLen === 0) return;
    burstCount.set(currentBurstSender, (burstCount.get(currentBurstSender) ?? 0) + 1);
    burstSum.set(currentBurstSender, (burstSum.get(currentBurstSender) ?? 0) + currentBurstLen);
    if (currentBurstLen > (maxBurst.get(currentBurstSender) ?? 0)) {
      maxBurst.set(currentBurstSender, currentBurstLen);
    }
    if (currentBurstLen >= 2) {
      doubleTexts.set(currentBurstSender, (doubleTexts.get(currentBurstSender) ?? 0) + 1);
    }
  };

  for (let i = 0; i < messages.length; i += 1) {
    const msg = messages[i];
    const prev = i > 0 ? messages[i - 1] : null;
    const isNewSession = prev === null || msg.timestampMs - prev.timestampMs >= gapMs;

    if (isNewSession) {
      if (prev !== null) {
        totalClosedSessions += 1;
        endedCounts.set(prev.sender, (endedCounts.get(prev.sender) ?? 0) + 1);
      }
      totalSessions += 1;
      sessionCounts.set(msg.sender, (sessionCounts.get(msg.sender) ?? 0) + 1);
      flushBurst();
      currentBurstSender = msg.sender;
      currentBurstLen = 1;
      continue;
    }

    if (msg.sender === currentBurstSender) {
      currentBurstLen += 1;
    } else {
      flushBurst();
      currentBurstSender = msg.sender;
      currentBurstLen = 1;
    }
  }
  flushBurst();

  const bySender: StarterStat[] = participants.map((sender) => {
    const count = sessionCounts.get(sender) ?? 0;
    const ended = endedCounts.get(sender) ?? 0;
    const bCount = burstCount.get(sender) ?? 0;
    const bSum = burstSum.get(sender) ?? 0;
    return {
      sender,
      count,
      sharePct: totalSessions > 0 ? Number(((count / totalSessions) * 100).toFixed(1)) : 0,
      sessionsEnded: ended,
      endedSharePct:
        totalClosedSessions > 0 ? Number(((ended / totalClosedSessions) * 100).toFixed(1)) : 0,
      avgBurstLength: bCount > 0 ? Number((bSum / bCount).toFixed(2)) : 0,
      maxBurstLength: maxBurst.get(sender) ?? 0,
      doubleTextCount: doubleTexts.get(sender) ?? 0,
    };
  });

  bySender.sort((a, b) => b.count - a.count || b.maxBurstLength - a.maxBurstLength);

  return {
    totalSessions,
    totalClosedSessions,
    gapHours,
    bySender,
  };
}
