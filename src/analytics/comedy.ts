import type { ComedyMoment, ComedyStat, ComedySummary, NormalizedMessage } from '../types/chat';

const MAX_LOOKBACK_MESSAGES = 5;
const MAX_LOOKBACK_MS = 180_000;

interface TriggerRecord {
  message: NormalizedMessage;
  reactors: Set<string>;
}

export function analyzeComedy(
  messages: NormalizedMessage[],
  laughFlags: boolean[],
  messageCountsBySender: Map<string, number>,
): ComedySummary {
  const idToIndex = new Map<string, number>();
  for (let i = 0; i < messages.length; i += 1) {
    idToIndex.set(messages[i].id, i);
  }

  const replyLaughs = new Map<string, number>();
  const sequentialLaughs = new Map<string, number>();
  const triggerRecords = new Map<number, TriggerRecord>();

  const recordHit = (targetIdx: number, reactor: string, isExplicitReply: boolean): void => {
    const target = messages[targetIdx];
    let rec = triggerRecords.get(targetIdx);
    if (!rec) {
      rec = { message: target, reactors: new Set<string>() };
      triggerRecords.set(targetIdx, rec);
    }

    // Deduplicate consecutive spam laughs from the same person on the same joke
    if (rec.reactors.has(reactor)) {
      return;
    }
    rec.reactors.add(reactor);

    if (isExplicitReply) {
      replyLaughs.set(target.sender, (replyLaughs.get(target.sender) ?? 0) + 1);
    } else {
      sequentialLaughs.set(target.sender, (sequentialLaughs.get(target.sender) ?? 0) + 1);
    }
  };

  for (let i = 0; i < messages.length; i += 1) {
    if (!laughFlags[i]) continue;
    const msg = messages[i];
    const reactor = msg.sender;

    // Case A: Explicit reply to another person's message
    if (msg.replyToId !== undefined) {
      const targetIdx = idToIndex.get(msg.replyToId);
      if (targetIdx !== undefined && messages[targetIdx].sender !== reactor) {
        recordHit(targetIdx, reactor, true);
        continue;
      }
    }

    // Case B: Sequential lookback within 3 minutes and 5 messages
    const lowerBound = Math.max(0, i - MAX_LOOKBACK_MESSAGES);
    for (let j = i - 1; j >= lowerBound; j -= 1) {
      const candidate = messages[j];
      if (msg.timestampMs - candidate.timestampMs > MAX_LOOKBACK_MS) {
        break;
      }
      if (candidate.sender === reactor) {
        continue;
      }
      if (laughFlags[j]) {
        continue;
      }
      recordHit(j, reactor, false);
      break;
    }
  }

  let totalJokesLanded = 0;
  const bySender: ComedyStat[] = [];

  for (const [sender, totalMsgs] of messageCountsBySender.entries()) {
    const rCount = replyLaughs.get(sender) ?? 0;
    const sCount = sequentialLaughs.get(sender) ?? 0;
    const landed = rCount + sCount;
    totalJokesLanded += landed;

    bySender.push({
      sender,
      jokesLanded: landed,
      comedyRatePer100: totalMsgs > 0 ? Number(((landed / totalMsgs) * 100).toFixed(1)) : 0,
      replyLaughs: rCount,
      sequentialLaughs: sCount,
    });
  }

  bySender.sort((a, b) => b.jokesLanded - a.jokesLanded || b.comedyRatePer100 - a.comedyRatePer100);

  const topMoments: ComedyMoment[] = Array.from(triggerRecords.values())
    .filter((rec) => rec.message.text.trim().length >= 6)
    .sort(
      (a, b) =>
        b.reactors.size - a.reactors.size || b.message.timestampMs - a.message.timestampMs,
    )
    .slice(0, 6)
    .map((rec) => ({
      sender: rec.message.sender,
      text: rec.message.text.trim(),
      timestampMs: rec.message.timestampMs,
      laughRepliesCount: rec.reactors.size,
      laughedBy: Array.from(rec.reactors),
    }));

  return {
    totalJokesLanded,
    bySender,
    topMoments,
  };
}
