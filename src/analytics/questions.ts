import { foldDiacritics, normalizeApostrophes } from './karakalpak';

const DECLARATIVE_GUARD =
  /^(?:потому что|когда я|где я|как только|как будто|как раз|кто бы мог|что бы ни|what a|how nice|how cool|how great)(?:\s|$)/u;

const RU_Q_OPENERS =
  /^(?:почему|зачем|откуда|куда|когда|сколько|кто|где|чей|чья|чье|какой|какая|какие|какого|какую|как дела|как ты|как вы|как там|как сам|как оно|что делаешь|что случилось|что там|что нового|че делаешь|че там|а ты|а вы|ты где|ты как|ты тут|вы где|вы тут|можно ли|есть ли|будешь|пойдешь|скинешь|придешь|можешь|сможешь|знаешь|помнишь|видел|видела|слышал|слышала)(?:\s|$)/u;

const RU_LI_REGEX = /(?:^|\s)ли(?:\s|$)/u;

const KAA_Q_OPENERS =
  /^(?:неге|калай|калайсын|калайсындар|кашан|кайда|кайдан|канша|кайсы|неше|нешеде|не зат|не кв|не болып|не болды|не ислеп|не гып|не кылып|ким|сондайма|солаймане|болынды ма|тууырланды ма)(?:\s|$)/u;

const KAA_Q_ENDINGS = /(?:\s(?:ма|ме|ба|бе|па|пе)(?:\s+я)?|\sне кв|\sне зат)$/u;

const EN_Q_OPENERS =
  /^(?:what|why|where|when|who|whom|whose|how|which|did you|do you|does |are you|is it|is there|are there|can you|could you|would you|will you|have you|has |wanna|wyd|hru|wdym)(?:\s|$)/;

/**
 * Detects questions in English, Russian, and Karakalpak chats even when
 * senders omit the trailing question mark.
 */
export function isQuestionMessage(text: string): boolean {
  if (!text) return false;
  if (text.includes('?')) return true;

  const trimmed = text.trim();
  if (trimmed.length < 3 || trimmed.length > 160) return false;
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('www.')
  ) {
    return false;
  }

  const norm = foldDiacritics(normalizeApostrophes(trimmed))
    .replace(/^[«"'(\s]+/, '')
    .replace(/[!.,…\s]+$/g, '');

  if (!norm || DECLARATIVE_GUARD.test(norm)) return false;

  if (RU_Q_OPENERS.test(norm) || KAA_Q_OPENERS.test(norm) || EN_Q_OPENERS.test(norm)) {
    return true;
  }

  const wordCount = norm.split(/\s+/).length;
  if (wordCount <= 10 && RU_LI_REGEX.test(norm)) return true;
  if (wordCount <= 12 && KAA_Q_ENDINGS.test(norm)) return true;

  return false;
}
