import { ruPlural, type Locale } from '../i18n/types';
import type {
  AwardItem,
  ChatReport,
  ComedySummary,
  LaughterSummary,
  ParticipantSummary,
  SocialExtrasSummary,
  StartersSummary,
  TimingSummary,
} from '../types/chat';
import { formatDurationShort } from './format';

export function buildAwards(
  participants: ParticipantSummary[],
  starters: StartersSummary,
  laughter: LaughterSummary,
  comedy: ComedySummary,
  timing: TimingSummary,
  locale: Locale = 'en',
  extras?: SocialExtrasSummary,
): AwardItem[] {
  const awards: AwardItem[] = [];
  const isRu = locale === 'ru';
  const isKaa = locale === 'kaa';

  const topStarter = starters.bySender[0];
  if (topStarter && topStarter.count > 0) {
    awards.push({
      id: 'icebreaker',
      title: isKaa ? 'Биринши жазыўшы' : isRu ? 'Зачинщик' : 'The Icebreaker',
      winner: topStarter.sender,
      headlineStat: isKaa
        ? `${topStarter.count} мәрте`
        : isRu
          ? `${topStarter.count} ${ruPlural(topStarter.count, 'старт', 'старта', 'стартов')}`
          : `${topStarter.count} starts`,
      detail: isKaa
        ? `${starters.gapHours} ст+ тынышлықтан соң сәўбетлердиң ${topStarter.sharePct}% баслайды.`
        : isRu
          ? `Начинает ${topStarter.sharePct}% диалогов после паузы от ${starters.gapHours} ч.`
          : `Started ${topStarter.sharePct}% of conversations after ${starters.gapHours}h+ of silence.`,
      accent: '#204CE5',
    });
  }

  const topComedian = comedy.bySender[0];
  if (topComedian && topComedian.jokesLanded > 0) {
    awards.push({
      id: 'comedy-mvp',
      title: isKaa ? 'Бас ҳәзилкеш' : isRu ? 'Главный комик' : 'Comedy MVP',
      winner: topComedian.sender,
      headlineStat: isKaa
        ? `${topComedian.jokesLanded} ҳәзил өтти`
        : isRu
          ? `${topComedian.jokesLanded} ${ruPlural(topComedian.jokesLanded, 'шутка зашла', 'шутки зашло', 'шуток зашло')}`
          : `${topComedian.jokesLanded} laughs landed`,
      detail: isKaa
        ? `Ҳәр 100 хабарға ${topComedian.comedyRatePer100} рет күлдиреди.`
        : isRu
          ? `Вызывает смех ${topComedian.comedyRatePer100} раз на 100 сообщений.`
          : `Sparked ${topComedian.comedyRatePer100} laugh reactions per 100 messages sent.`,
      accent: '#D94226',
    });
  }

  const topLaugher = laughter.bySender[0];
  if (topLaugher && topLaugher.laughMessages > 0) {
    awards.push({
      id: 'chief-giggler',
      title: isKaa ? 'Ең күлкишил' : isRu ? 'Главный хохотун' : 'Chief Giggler',
      winner: topLaugher.sender,
      headlineStat: isKaa
        ? `${topLaugher.laughMessages} күлки`
        : isRu
          ? `${topLaugher.laughMessages} ${ruPlural(topLaugher.laughMessages, 'смех', 'смеха', 'смехов')}`
          : `${topLaugher.laughMessages} laughs`,
      detail: isKaa
        ? `Хабарларының ${topLaugher.laughRatePct}% күлкили, көбинесе: ${topLaugher.favoriteStyle}.`
        : isRu
          ? `Смеётся в ${topLaugher.laughRatePct}% сообщений, чаще всего: ${topLaugher.favoriteStyle}.`
          : `Laughed in ${topLaugher.laughRatePct}% of messages, mostly using ${topLaugher.favoriteStyle}.`,
      accent: '#0F6E52',
    });
  }

  const topOwl = timing.nightOwlBySender[0];
  if (topOwl && topOwl.count >= 3) {
    awards.push({
      id: 'night-owl',
      title: isKaa ? 'Түнги қус' : isRu ? 'Полуночник' : 'Night Owl',
      winner: topOwl.label,
      headlineStat: isKaa
        ? `${topOwl.count} хабар`
        : isRu
          ? `${topOwl.count} сообщ.`
          : `${topOwl.count} msgs`,
      detail: isKaa
        ? 'Түнги 00:00 ден таңғы 05:00 шекем ең белсенди.'
        : isRu
          ? 'Больше всего сообщений с полуночи до 5 утра.'
          : 'Most active between midnight and 5 AM local time.',
      accent: '#5B21B6',
    });
  }

  const eligibleResponders = timing.responseBySender.filter((r) => r.replyCount >= 5);
  const fastest = eligibleResponders[0];
  if (fastest) {
    awards.push({
      id: 'speed-demon',
      title: isKaa ? 'Тез жуўап ийеси' : isRu ? 'Молниеносный ответ' : 'Speed Demon',
      winner: fastest.sender,
      headlineStat: formatDurationShort(fastest.medianReplyMs, locale),
      detail: isKaa
        ? `${fastest.replyCount} жуўап бойынша ең тез медиан ўақыт.`
        : isRu
          ? `Самый быстрый медианный ответ за ${fastest.replyCount} реплик.`
          : `Fastest median reply across ${fastest.replyCount} back-and-forth turns.`,
      accent: '#0F3554',
    });
  }

  const byAvgWords = [...participants].sort((a, b) => b.avgWordsPerMsg - a.avgWordsPerMsg);
  const novelist = byAvgWords[0];
  if (novelist && novelist.avgWordsPerMsg >= 3) {
    awards.push({
      id: 'novelist',
      title: isKaa ? 'Жазыўшы' : isRu ? 'Писатель-романист' : 'The Novelist',
      winner: novelist.sender,
      headlineStat: isKaa
        ? `${novelist.avgWordsPerMsg} сөз/хабар`
        : isRu
          ? `${novelist.avgWordsPerMsg} сл./сообщ.`
          : `${novelist.avgWordsPerMsg} words/msg`,
      detail: isKaa
        ? 'Ең узын ҳәм толық хабарларды жазады.'
        : isRu
          ? 'Пишет самые длинные и подробные сообщения.'
          : 'Writes the richest, longest messages per send.',
      accent: '#A14B0C',
    });
  }

  const byBurst = [...starters.bySender].sort((a, b) => b.maxBurstLength - a.maxBurstLength);
  const burster = byBurst[0];
  if (burster && burster.maxBurstLength >= 3) {
    awards.push({
      id: 'burst-texter',
      title: isKaa ? 'Сериялы жазыўшы' : isRu ? 'Серийный отправитель' : 'Burst Texter',
      winner: burster.sender,
      headlineStat: isKaa
        ? `${burster.maxBurstLength} избе-из`
        : isRu
          ? `${burster.maxBurstLength} подряд`
          : `${burster.maxBurstLength} in a row`,
      detail: isKaa
        ? `Хабарларды серия қылып ${burster.doubleTextCount} мәрте жиберген.`
        : isRu
          ? `Отправляет сообщения сериями ${burster.doubleTextCount} раз.`
          : `Hit Enter repeatedly across ${burster.doubleTextCount} multi-message turns.`,
      accent: '#271B3D',
    });
  }

  const byQuestions = [...participants].sort((a, b) => b.questions - a.questions);
  const curious = byQuestions[0];
  if (curious && curious.questions >= 3) {
    awards.push({
      id: 'curiosity-officer',
      title: isKaa ? 'Сораў шебери' : isRu ? 'Мастер вопросов' : 'Curiosity Officer',
      winner: curious.sender,
      headlineStat: isKaa
        ? `${curious.questions} сораў`
        : isRu
          ? `${curious.questions} ${ruPlural(curious.questions, 'вопрос', 'вопроса', 'вопросов')}`
          : `${curious.questions} questions`,
      detail: isKaa
        ? 'Ең көп сораў қойып, гүрриңди даўам етеди.'
        : isRu
          ? 'Поддерживает беседу наибольшим числом вопросов.'
          : 'Kept the conversation moving with the most question marks.',
      accent: '#1E5B70',
    });
  }

  if (extras) {
    const topReacted = extras.reactions.receivedBySender[0];
    if (topReacted && topReacted.count >= 5) {
      awards.push({
        id: 'reaction-magnet',
        title: isKaa ? 'Реакция магнити' : isRu ? 'Магнит реакций' : 'Reaction Magnet',
        winner: topReacted.sender,
        headlineStat: isKaa
          ? `${topReacted.count} реакция`
          : isRu
            ? `${topReacted.count} реакций`
            : `${topReacted.count} reactions`,
        detail: isKaa
          ? 'Хабарларына ең көп эмодзи-реакция жыяды.'
          : isRu
            ? 'Собирает больше всего эмодзи-реакций на свои сообщения.'
            : 'Collected the most emoji reactions across the chat.',
        accent: '#BE185D',
      });
    }

    const topEditor = extras.editedBySender[0];
    if (topEditor && topEditor.count >= 5) {
      awards.push({
        id: 'perfectionist',
        title: isKaa ? 'Перфекционист' : isRu ? 'Перфекционист' : 'The Perfectionist',
        winner: topEditor.sender,
        headlineStat: isKaa
          ? `${topEditor.count} дүзетиў`
          : isRu
            ? `${topEditor.count} правок`
            : `${topEditor.count} edits`,
        detail: isKaa
          ? 'Хабарларды ең көп өңдеп, қәтелерди * менен түзетеди.'
          : isRu
            ? 'Чаще всех редактирует сообщения и исправляет опечатки через *.'
            : 'Most frequent message edits and asterisk typo fixes.',
        accent: '#0E7490',
      });
    }

    const topVoice = extras.voiceDurationBySender[0];
    if (topVoice && topVoice.totalSeconds >= 60) {
      awards.push({
        id: 'podcast-host',
        title: isKaa ? 'Подкастер' : isRu ? 'Подкастер' : 'Podcast Host',
        winner: topVoice.sender,
        headlineStat: formatDurationShort(topVoice.totalSeconds * 1000, locale),
        detail: isKaa
          ? `${topVoice.count} даўыслы хабар ҳәм кружочек жазды.`
          : isRu
            ? `Записывает ${topVoice.count} голосовых и кружочков.`
            : `Recorded ${topVoice.count} voice notes and video circles.`,
        accent: '#6D28D9',
      });
    }

    const topLinker = extras.links.bySender[0];
    if (topLinker && topLinker.count >= 5) {
      awards.push({
        id: 'link-curator',
        title: isKaa ? 'Силтеме ийеси' : isRu ? 'Главный по ссылкам' : 'Link Curator',
        winner: topLinker.sender,
        headlineStat: isKaa
          ? `${topLinker.count} силтеме`
          : isRu
            ? `${topLinker.count} ссылок`
            : `${topLinker.count} links`,
        detail: isKaa
          ? `Көбинесе ${topLinker.topPlatform} силтемелерин бөлиседи.`
          : isRu
            ? `Чаще всего делится ссылками с ${topLinker.topPlatform}.`
            : `Most shared links, mostly from ${topLinker.topPlatform}.`,
        accent: '#B45309',
      });
    }

    const topSticker = extras.stickers.bySender[0];
    if (topSticker && topSticker.count >= 5) {
      awards.push({
        id: 'sticker-king',
        title: isKaa ? 'Стикер шебери' : isRu ? 'Мастер стикеров' : 'Sticker Addict',
        winner: topSticker.sender,
        headlineStat: isKaa
          ? `${topSticker.count} стикер`
          : isRu
            ? `${topSticker.count} ${ruPlural(topSticker.count, 'стикер', 'стикера', 'стикеров')}`
            : `${topSticker.count} stickers`,
        detail: isKaa
          ? topSticker.favoriteEmoji
            ? `Барлық стикерлердиң ${topSticker.sharePct}% жибереди, сүйикли эмоциясы: ${topSticker.favoriteEmoji}.`
            : `Чаттағы барлық стикерлердиң ${topSticker.sharePct}% жибереди.`
          : isRu
            ? topSticker.favoriteEmoji
              ? `Отправляет ${topSticker.sharePct}% всех стикеров, любимая эмоция: ${topSticker.favoriteEmoji}.`
              : `Отправляет ${topSticker.sharePct}% всех стикеров в чате.`
            : topSticker.favoriteEmoji
              ? `Sent ${topSticker.sharePct}% of all stickers, favorite vibe: ${topSticker.favoriteEmoji}.`
              : `Sent ${topSticker.sharePct}% of all stickers in this chat.`,
        accent: '#C026D3',
      });
    }

    const topSwearer = extras.profanity.bySender[0];
    if (topSwearer && topSwearer.swearCount >= 5) {
      awards.push({
        id: 'sailor-mouth',
        title: isKaa ? 'Тили өткир' : isRu ? 'Главный сапожник' : 'Sailor Mouth',
        winner: topSwearer.sender,
        headlineStat: isKaa
          ? `${topSwearer.swearCount} сөгис`
          : isRu
            ? `${topSwearer.swearCount} ${ruPlural(topSwearer.swearCount, 'мат', 'мата', 'матов')}`
            : `${topSwearer.swearCount} swears`,
        detail: isKaa
          ? `Хабарларының ${topSwearer.swearRatePct}% бөлиминде өткир сөзлер қолланған.`
          : isRu
            ? `Матерится в ${topSwearer.swearRatePct}% своих сообщений.`
            : `Used spicy language in ${topSwearer.swearRatePct}% of messages.`,
        accent: '#BE123C',
      });
    }

    const topCloser = [...starters.bySender].sort((a, b) => b.sessionsEnded - a.sessionsEnded)[0];
    if (topCloser && topCloser.sessionsEnded >= 5) {
      awards.push({
        id: 'the-closer',
        title: isKaa ? 'Соңғы сөз' : isRu ? 'Последнее слово' : 'The Closer',
        winner: topCloser.sender,
        headlineStat: isKaa
          ? `${topCloser.sessionsEnded} мәрте`
          : isRu
            ? `${topCloser.sessionsEnded} ${ruPlural(topCloser.sessionsEnded, 'финал', 'финала', 'финалов')}`
            : `${topCloser.sessionsEnded} endings`,
        detail: isKaa
          ? `${starters.gapHours} ст+ үзилистен алдын соңғы хабарды ${topCloser.endedSharePct}% жазған.`
          : isRu
            ? `Оставляет последнее сообщение перед паузой ${starters.gapHours} ч+ в ${topCloser.endedSharePct}% диалогов.`
            : `Sent the final message before ${starters.gapHours}h+ silence ${topCloser.endedSharePct}% of the time.`,
        accent: '#4338CA',
      });
    }

    const topMedia = extras.media.bySender[0];
    if (topMedia && topMedia.total >= 10) {
      awards.push({
        id: 'media-curator',
        title: isKaa ? 'Медиа шебери' : isRu ? 'Фотогалерея чата' : 'Gallery Curator',
        winner: topMedia.sender,
        headlineStat: isKaa
          ? `${topMedia.total} медиа`
          : isRu
            ? `${topMedia.total} медиа`
            : `${topMedia.total} media`,
        detail: isKaa
          ? `Барлық фото, видео ҳәм даўыслылардың ${topMedia.sharePct}% жибереди.`
          : isRu
            ? `Оживляет чат и присылает ${topMedia.sharePct}% всех фото, видео и голосовых.`
            : `Shared ${topMedia.sharePct}% of all photos, videos, GIFs, and voice notes.`,
        accent: '#0F766E',
      });
    }

    const topForwarder = extras.forwardedBySender[0];
    if (topForwarder && topForwarder.count >= 10) {
      awards.push({
        id: 'forward-machine',
        title: isKaa ? 'Репост шебери' : isRu ? 'Главный по репостам' : 'Forward Machine',
        winner: topForwarder.sender,
        headlineStat: isKaa
          ? `${topForwarder.count} репост`
          : isRu
            ? `${topForwarder.count} ${ruPlural(topForwarder.count, 'репост', 'репоста', 'репостов')}`
            : `${topForwarder.count} forwards`,
        detail: isKaa
          ? 'Чатқа ең көп басылып жиберилген хабарларды алып келеди.'
          : isRu
            ? 'Чаще всех пересылает посты и сообщения из других чатов.'
            : 'Most frequently forwards messages and posts into the chat.',
        accent: '#7C3AED',
      });
    }
  }

  return awards;
}

export function getLocalizedAwards(report: ChatReport, locale: Locale): AwardItem[] {
  return buildAwards(
    report.participants,
    report.starters,
    report.laughter,
    report.comedy,
    report.timing,
    locale,
    report.extras,
  );
}
