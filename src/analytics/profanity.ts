import type {
  CountItem,
  NormalizedMessage,
  ProfanitySenderStat,
  ProfanitySummary,
} from '../types/chat';
import { foldDiacritics, normalizeApostrophes } from './karakalpak';
import { tokenizeWords } from './tokenizer';

const SAFE_ALLOWLIST_PREFIXES = [
  // Russian false-positive guards
  'употребл',
  'оскорбл',
  'рубл',
  'табл',
  'сабл',
  'мебл',
  'колебл',
  'стебл',
  'ослабл',
  'гребл',
  'хлеб',
  'ребен',
  'небо',
  'небы',
  'дебют',
  'деба',
  'лебед',
  'щебе',
  'треб',
  'страхуй',
  'подстрахуй',
  'застрахуй',
  'перестрахуй',
  'скипидар',
  'хурма',
  'худож',
  'худе',
  'похуде',
  'перехуде',
  'худо',
  'хутор',
  'хулиган',
  'сукно',
  'сукова',
  'суккул',
  'мандарин',
  'команд',
  'мандат',
  'мандолин',
  'бляш',
  'лохмат',
  'лохан',
  'похмел',
  'поход',
  'похож',
  'похвал',
  'похит',
  'похорон',
  'нахал',
  'наход',
  'нахлы',
  'херсон',
  'херувим',
  // English Scunthorpe false-positive guards
  'class',
  'pass',
  'grass',
  'glass',
  'mass',
  'bass',
  'brass',
  'sass',
  'assume',
  'assist',
  'asset',
  'assess',
  'assign',
  'cocktail',
  'peacock',
  'hancock',
  'scunthorpe',
  'shitsu',
  'button',
  'title',
  'scrap',
  'crape',
  'piston',
  'pistach',
];

const RU_PROFANITY_REGEX =
  /^(?:(?:по|на|о|а|за|до|ни|не|при|рас|раз|пере|от|с|в|вы|под|у)?ху(?:й|я|е|ю|и|ли)|(?:за|про|от|на|пере|вы|под|при|по|раз|рас|у|до|об|долбо|долба|далба|мозго|хуе)?еб(?:а|у|и|е|л|н|о|т|ш)|(?:распиз|разпиз|запиз|отпиз|попиз|напиз|выпиз|спиз|упиз|допиз|припиз|опиз)?пизд|бля(?:т|д|х|$)|блэт|блт|пздц?|збс|пнх|нах(?:ер|уй|уя|$)|пох(?:ер|уй)|дохер|нихер|хер(?:н|ов|я|$)|сук(?:а|и|у|е|ой|$)|сучк|сучар|пид(?:о|а)р|пидр|мудак|мудил|гандон|гондон|шлюх|шлюш|шалав|залуп|тварь|твари|мразь|мрази|ублюд|дебил|епт|ебт)/u;

const EN_PROFANITY_REGEX =
  /^(?:(?:mother)?fuck|fck|fuk|wtf$|stfu$|bullshit|dipshit|shit(?:ty|s|ting|ted|head)?$|bitch|asshole|dumbass|jackass|badass|ass$|bastard|dick(?:head|s)?$|cock(?:sucker|s)?$|cunt|whore|slut|prick$|wanker|twat$|piss(?:ed|ing|es)?$|moron|idiot|retard)/;

const KAA_PROFANITY_REGEX =
  /^(?:котак|qotaq|сиг(?:ейин|ейн|ип|ем|иш|ис|ил|ер)|sig(?:eyin|eyn|ip|em)|шешен(?:ди|нин|$)|sheshen|амын|амына|котин(?:е|$)|акмак|акимак|aqmaq|манка)/u;

export function normalizeForProfanity(token: string): string {
  return foldDiacritics(normalizeApostrophes(token)).replace(/(.)\1{2,}/giu, '$1');
}

export function isProfaneToken(rawToken: string): boolean {
  const w = normalizeForProfanity(rawToken);
  if (w.length < 3) return false;
  for (let i = 0; i < SAFE_ALLOWLIST_PREFIXES.length; i += 1) {
    if (w.startsWith(SAFE_ALLOWLIST_PREFIXES[i])) return false;
  }
  return (
    RU_PROFANITY_REGEX.test(w) ||
    EN_PROFANITY_REGEX.test(w) ||
    KAA_PROFANITY_REGEX.test(w)
  );
}

export function maskProfaneWord(word: string): string {
  if (word.length <= 2) return '*'.repeat(word.length);
  if (word.length === 3) return `${word[0]}*${word[2]}`;
  return `${word[0]}${'*'.repeat(Math.min(4, word.length - 2))}${word[word.length - 1]}`;
}

export function analyzeProfanity(
  messages: NormalizedMessage[],
  tokensByMessage?: string[][],
): ProfanitySummary {
  const senderMsgs = new Map<string, number>();
  const senderSwears = new Map<string, number>();
  const senderSwearMsgs = new Map<string, number>();
  const senderWordCounts = new Map<string, Map<string, number>>();
  const globalWordCounts = new Map<string, number>();

  let totalSwears = 0;
  let totalSwearMessages = 0;

  for (let i = 0; i < messages.length; i += 1) {
    const msg = messages[i];
    const sender = msg.sender;
    senderMsgs.set(sender, (senderMsgs.get(sender) ?? 0) + 1);

    const tokens = tokensByMessage ? tokensByMessage[i] : tokenizeWords(msg.text);
    if (!tokens || tokens.length === 0) continue;

    let msgHits = 0;
    let sWords = senderWordCounts.get(sender);

    for (let t = 0; t < tokens.length; t += 1) {
      const tok = tokens[t];
      if (!isProfaneToken(tok)) continue;

      const key = normalizeForProfanity(tok);
      msgHits += 1;
      totalSwears += 1;
      senderSwears.set(sender, (senderSwears.get(sender) ?? 0) + 1);
      globalWordCounts.set(key, (globalWordCounts.get(key) ?? 0) + 1);

      if (!sWords) {
        sWords = new Map<string, number>();
        senderWordCounts.set(sender, sWords);
      }
      sWords.set(key, (sWords.get(key) ?? 0) + 1);
    }

    if (msgHits > 0) {
      totalSwearMessages += 1;
      senderSwearMsgs.set(sender, (senderSwearMsgs.get(sender) ?? 0) + 1);
    }
  }

  const bySender: ProfanitySenderStat[] = Array.from(senderSwears.entries())
    .map(([sender, swearCount]) => {
      const swearMessages = senderSwearMsgs.get(sender) ?? 0;
      const mTotal = senderMsgs.get(sender) ?? 1;
      const sWords = senderWordCounts.get(sender);
      const topRaw =
        sWords && sWords.size > 0
          ? Array.from(sWords.entries()).sort((a, b) => b[1] - a[1])[0][0]
          : undefined;
      return {
        sender,
        swearCount,
        swearMessages,
        swearRatePct: Number(((swearMessages / mTotal) * 100).toFixed(1)),
        sharePct: totalSwears > 0 ? Number(((swearCount / totalSwears) * 100).toFixed(1)) : 0,
        topWord: topRaw ? maskProfaneWord(topRaw) : undefined,
      };
    })
    .sort((a, b) => b.swearCount - a.swearCount || b.swearRatePct - a.swearRatePct);

  const topWords: CountItem[] = Array.from(globalWordCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word, count]) => ({ label: maskProfaneWord(word), count }));

  return {
    totalSwears,
    totalSwearMessages,
    bySender,
    topWords,
  };
}
