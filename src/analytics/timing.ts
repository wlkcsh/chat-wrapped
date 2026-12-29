import type {
  CountItem,
  DroughtInfo,
  MonthlyTotal,
  NormalizedMessage,
  ResponseStat,
  TimingSummary,
} from '../types/chat';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MIN_REPLY_MS = 1_000;
const MAX_REPLY_MS = 86_400_000;

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatMonthKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

function computeLongestStreak(sortedDateKeys: string[]): number {
  if (sortedDateKeys.length === 0) return 0;
  let longest = 1;
  let current = 1;

  for (let i = 1; i < sortedDateKeys.length; i += 1) {
    const prevParts = sortedDateKeys[i - 1].split('-').map(Number);
    const currParts = sortedDateKeys[i].split('-').map(Number);
    const prevUtc = Date.UTC(prevParts[0], prevParts[1] - 1, prevParts[2]);
    const currUtc = Date.UTC(currParts[0], currParts[1] - 1, currParts[2]);
    const diffDays = Math.round((currUtc - prevUtc) / 86_400_000);
    if (diffDays === 1) {
      current += 1;
      if (current > longest) longest = current;
    } else if (diffDays > 1) {
      current = 1;
    }
  }

  return longest;
}

function sortCounts(map: Map<string, number>): CountItem[] {
  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([label, count]) => ({ label, count }));
}

export function analyzeTiming(messages: NormalizedMessage[]): TimingSummary {
  const hourlyTotals = new Array<number>(24).fill(0);
  const heatmap: number[][] = Array.from({ length: 7 }, () => new Array<number>(24).fill(0));
  const weekdayTotals = new Array<number>(7).fill(0);
  const monthCounts = new Map<string, number>();
  const dayCounts = new Map<string, number>();
  const nightOwl = new Map<string, number>();
  const earlyBird = new Map<string, number>();
  const repliesBySender = new Map<string, number[]>();

  let longestDrought: DroughtInfo | null = null;

  for (let i = 0; i < messages.length; i += 1) {
    const msg = messages[i];
    const dt = new Date(msg.timestampMs);
    const hour = dt.getHours();
    // Monday = 0 .. Sunday = 6
    const weekday = (dt.getDay() + 6) % 7;

    hourlyTotals[hour] += 1;
    heatmap[weekday][hour] += 1;
    weekdayTotals[weekday] += 1;

    const monthKey = formatMonthKey(dt);
    monthCounts.set(monthKey, (monthCounts.get(monthKey) ?? 0) + 1);

    const dateKey = formatDateKey(dt);
    dayCounts.set(dateKey, (dayCounts.get(dateKey) ?? 0) + 1);

    if (hour >= 0 && hour <= 4) {
      nightOwl.set(msg.sender, (nightOwl.get(msg.sender) ?? 0) + 1);
    } else if (hour >= 5 && hour <= 8) {
      earlyBird.set(msg.sender, (earlyBird.get(msg.sender) ?? 0) + 1);
    }

    if (i > 0) {
      const prev = messages[i - 1];
      const delta = msg.timestampMs - prev.timestampMs;
      if (delta > 0 && (!longestDrought || delta > longestDrought.durationMs)) {
        longestDrought = {
          durationMs: delta,
          startMs: prev.timestampMs,
          endMs: msg.timestampMs,
          brokenBy: msg.sender,
        };
      }
      if (msg.sender !== prev.sender && delta >= MIN_REPLY_MS && delta <= MAX_REPLY_MS) {
        let list = repliesBySender.get(msg.sender);
        if (!list) {
          list = [];
          repliesBySender.set(msg.sender, list);
        }
        list.push(delta);
      }
    }
  }

  let busiestDay: { dateKey: string; count: number } | null = null;
  for (const [dateKey, count] of dayCounts.entries()) {
    if (!busiestDay || count > busiestDay.count) {
      busiestDay = { dateKey, count };
    }
  }

  let peakHour = 0;
  for (let h = 1; h < 24; h += 1) {
    if (hourlyTotals[h] > hourlyTotals[peakHour]) peakHour = h;
  }

  let peakWeekday = 0;
  for (let d = 1; d < 7; d += 1) {
    if (weekdayTotals[d] > weekdayTotals[peakWeekday]) peakWeekday = d;
  }

  const monthlyTotals: MonthlyTotal[] = Array.from(monthCounts.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([monthKey, count]) => {
      const [y, m] = monthKey.split('-').map(Number);
      const shortYear = String(y).slice(2);
      return {
        monthKey,
        label: `${MONTH_NAMES[(m - 1) % 12]} '${shortYear}`,
        count,
      };
    });

  const sortedDateKeys = Array.from(dayCounts.keys()).sort();
  const longestStreakDays = computeLongestStreak(sortedDateKeys);

  const responseBySender: ResponseStat[] = Array.from(repliesBySender.entries())
    .map(([sender, list]) => {
      const totalMs = list.reduce((sum, v) => sum + v, 0);
      return {
        sender,
        medianReplyMs: median(list),
        meanReplyMs: list.length > 0 ? Math.round(totalMs / list.length) : 0,
        replyCount: list.length,
      };
    })
    .sort((a, b) => a.medianReplyMs - b.medianReplyMs);

  return {
    hourlyTotals,
    heatmap,
    monthlyTotals,
    busiestDay,
    peakHour,
    peakWeekday,
    longestStreakDays,
    longestDrought,
    nightOwlBySender: sortCounts(nightOwl),
    earlyBirdBySender: sortCounts(earlyBird),
    responseBySender,
  };
}
