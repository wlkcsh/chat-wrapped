import type { RawUploadFile } from '../types/chat';

interface DemoRawMessage {
  id: number;
  type: 'message';
  date: string;
  date_unixtime: string;
  from: string;
  text: string;
  reply_to_message_id?: number;
  media_type?: 'voice_message' | 'sticker';
  sticker_emoji?: string;
  photo?: string;
}

interface SessionLine {
  sender: 'Alisher' | 'Dana' | 'Timur';
  text: string;
  offsetMin: number;
  replyOffset?: number;
  media?: 'voice_message' | 'sticker' | 'photo';
  stickerEmoji?: string;
}

const SESSION_TEMPLATES: SessionLine[][] = [
  [
    { sender: 'Alisher', text: 'Сәлем! Кто сегодня на кофе или чай к 7?', offsetMin: 0 },
    { sender: 'Dana', text: 'Ауа, мен барыуым мумкин! Только закрою лабу по питону', offsetMin: 3 },
    { sender: 'Timur', text: 'I finally fixed the wifi router by turning it off and threatening it', offsetMin: 6 },
    { sender: 'Dana', text: 'Ахахахахах классика 😂', offsetMin: 7, replyOffset: -1 },
    { sender: 'Alisher', text: 'lmao it always respects fear', offsetMin: 8, replyOffset: -2 },
    { sender: 'Timur', text: 'Дым жаксы, собираемся в центре тогда', offsetMin: 11 },
  ],
  [
    { sender: 'Alisher', text: 'Ребята, посмотрите на этот баг, я уже час смеюсь', offsetMin: 0, media: 'photo' },
    { sender: 'Alisher', text: 'Неге десениз кнопка логина убегает от курсора', offsetMin: 1 },
    { sender: 'Alisher', text: 'Literally playing hide and seek', offsetMin: 2 },
    { sender: 'Dana', text: 'Ору))))) зачем ты ей добавил hover translate?', offsetMin: 4, replyOffset: -2 },
    { sender: 'Timur', text: 'хахахахах это фича для защиты от ботов 💀', offsetMin: 5, replyOffset: -3 },
    { sender: 'Dana', text: 'Корип жиберсениз код, я щас починю', offsetMin: 8 },
  ],
  [
    { sender: 'Dana', text: 'Who stayed up past 2 AM again?', offsetMin: 0 },
    { sender: 'Timur', text: 'Не знаю о чем ты, я просто смотрел один туториал', offsetMin: 4 },
    { sender: 'Timur', text: 'And suddenly it was 03:40 and I knew how compilers work', offsetMin: 5 },
    { sender: 'Alisher', text: 'ахахах дым таныс ситуация 🤣', offsetMin: 6, replyOffset: -1 },
    { sender: 'Dana', text: 'Кулдим, классический ночной рейд по ютубу', offsetMin: 8, replyOffset: -2 },
    { sender: 'Alisher', text: 'Давайте спать пораньше сегодня, кк екен отдых', offsetMin: 11 },
  ],
  [
    { sender: 'Timur', text: 'Кофе или лагман на ужин?', offsetMin: 0 },
    { sender: 'Alisher', text: 'Лагман конечно, даже не вопрос', offsetMin: 2 },
    { sender: 'Dana', text: 'Both? Coffee after lagman sounds dangerous though', offsetMin: 5 },
    { sender: 'Timur', text: 'If I drink coffee at 9 PM I can debug time travel', offsetMin: 6 },
    { sender: 'Alisher', text: 'хахахахахахах 😂', offsetMin: 7, replyOffset: -1 },
    { sender: 'Dana', text: 'Жарылдым lol save that energy for exams', offsetMin: 9, replyOffset: -2 },
  ],
  [
    { sender: 'Alisher', text: 'Did anyone finish the presentation slides yet?', offsetMin: 0 },
    { sender: 'Dana', text: 'Я почти закончила графики, осталось два слайда', offsetMin: 4, media: 'voice_message' },
    { sender: 'Timur', text: 'I picked the font and felt extremely productive for 45 minutes', offsetMin: 7 },
    { sender: 'Dana', text: 'Ахахах это мой главный талант тоже', offsetMin: 8, replyOffset: -1 },
    { sender: 'Alisher', text: 'Ржу)))) скидывай хотя бы обложку', offsetMin: 10, replyOffset: -2 },
    { sender: 'Timur', text: 'Бугин кешке тууырланды ма? I will push the rest tonight', offsetMin: 13 },
  ],
  [
    { sender: 'Dana', text: 'Found a great lo-fi playlist for coding nights', offsetMin: 0 },
    { sender: 'Alisher', text: 'https://example.com/playlist вот сюда кидай еще треки', offsetMin: 3 },
    { sender: 'Timur', text: 'Nice, downloading for the road trip', offsetMin: 6 },
    { sender: 'Dana', text: 'Мы на выходные точно едем? Кто берет термос?', offsetMin: 9 },
    { sender: 'Alisher', text: 'Мен аламан термос и печенье', offsetMin: 11 },
    { sender: 'Timur', text: 'I bring the aux cable and questionable music taste', offsetMin: 12 },
    { sender: 'Dana', text: 'хахаха только без ремиксов в 7 утра 😂', offsetMin: 13, replyOffset: -1 },
  ],
  [
    { sender: 'Alisher', text: 'Қалайсыңдар? Кто смотрел новый фильм вчера?', offsetMin: 0 },
    { sender: 'Timur', text: 'Ауа, дым жаксы кино! Саундтрек просто огонь 🔥', offsetMin: 5 },
    { sender: 'Dana', text: 'Не спойлерите пожалуйста, я еще не успела', offsetMin: 6 },
    { sender: 'Timur', text: 'Okay no spoilers, only that the toaster was the villain', offsetMin: 8 },
    { sender: 'Dana', text: 'Ахахахах 💀 я теперь буду подозревать кухню', offsetMin: 9, replyOffset: -1 },
    { sender: 'Alisher', text: 'lmao best plot twist ever', offsetMin: 10, replyOffset: -2 },
  ],
  [
    { sender: 'Timur', text: 'WAIT DID EVERYONE SEE THAT GROUP PHOTO?', offsetMin: 0, media: 'photo' },
    { sender: 'Alisher', text: 'хахахах у меня глаза закрыты на каждом кадре', offsetMin: 2, replyOffset: -1 },
    { sender: 'Dana', text: 'Мен просто моргнула в момент вспышки 😂', offsetMin: 3 },
    { sender: 'Timur', text: 'Classic group photo energy', offsetMin: 5, media: 'sticker', stickerEmoji: '💀' },
    { sender: 'Alisher', text: 'Следующий раз берем штатив и делаем 50 дублей', offsetMin: 8 },
  ],
];

function createLocalIso(date: Date): string {
  return date.toISOString();
}

export function buildDemoTelegramJson(): string {
  const messages: DemoRawMessage[] = [];
  let nextId = 1;
  // Start 5 months ago for realistic monthly bars
  const baseStart = new Date(2026, 7, 2, 11, 0, 0).getTime();

  // Add 46 sessions across ~140 days with one deliberate 6-day drought
  let cursorMs = baseStart;
  const hourChoices = [9, 12, 14, 18, 20, 21, 22, 23, 1, 2, 19, 17];

  for (let s = 0; s < 46; s += 1) {
    if (s === 24) {
      // Deliberate 6-day quiet drought
      cursorMs += 6 * 86_400_000;
    } else if (s > 0) {
      const gapDays = s % 3 === 0 ? 1 : 2 + (s % 2);
      const targetHour = hourChoices[s % hourChoices.length];
      const d = new Date(cursorMs + gapDays * 86_400_000);
      d.setHours(targetHour, 10 + ((s * 13) % 45), 0, 0);
      cursorMs = d.getTime();
    }

    const template = SESSION_TEMPLATES[s % SESSION_TEMPLATES.length];
    const sessionIds: number[] = [];

    for (let i = 0; i < template.length; i += 1) {
      const line = template[i];
      const tsMs = cursorMs + line.offsetMin * 60_000 + (s % 4) * 15_000;
      const dt = new Date(tsMs);
      const id = nextId;
      nextId += 1;
      sessionIds.push(id);

      const entry: DemoRawMessage = {
        id,
        type: 'message',
        date: createLocalIso(dt),
        date_unixtime: String(Math.floor(tsMs / 1000)),
        from: line.sender,
        text: line.text,
      };

      if (line.replyOffset !== undefined) {
        const targetIdx = i + line.replyOffset;
        if (targetIdx >= 0 && sessionIds[targetIdx] !== undefined) {
          entry.reply_to_message_id = sessionIds[targetIdx];
        }
      }

      if (line.media === 'voice_message' || line.media === 'sticker') {
        entry.media_type = line.media;
        if (line.stickerEmoji) {
          entry.sticker_emoji = line.stickerEmoji;
        }
      } else if (line.media === 'photo') {
        entry.photo = `photo_${id}.jpg`;
      }

      messages.push(entry);
    }

    // Add occasional extra night-owl chat from Timur
    if (s % 4 === 0) {
      const lateMs = cursorMs + 42 * 60_000;
      const lateDate = new Date(lateMs);
      lateDate.setHours(2, 15 + (s % 25), 0, 0);
      if (lateDate.getTime() > cursorMs + 15 * 60_000) {
        const id = nextId;
        nextId += 1;
        messages.push({
          id,
          type: 'message',
          date: createLocalIso(lateDate),
          date_unixtime: String(Math.floor(lateDate.getTime() / 1000)),
          from: 'Timur',
          text: s % 8 === 0 ? 'Quick reminder: sleep is a myth, shipping code now 🚀' : 'Still awake reading docs, ауа кк екен ☕',
        });
      }
    }
  }

  return JSON.stringify(
    {
      name: 'Nukus & Beyond',
      type: 'private_group',
      id: 99001122,
      messages,
    },
    null,
    2,
  );
}

export function createDemoExportFile(): RawUploadFile {
  return {
    name: 'sample-friends-chat.json',
    content: buildDemoTelegramJson(),
  };
}
