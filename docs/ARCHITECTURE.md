# ChatWrapped Architecture & Codemap

Reference map of files, data flow, and extension checklists. For agent rules and invariants, see [`AGENTS.md`](../AGENTS.md).

## Repository Map

### Root & Config
- `index.html`: Favicon, dual light/dark `theme-color`, anti-FOUC inline theme init, Open Graph & Twitter `summary_large_image` tags pointing to `public/og-image.jpg`.
- `vite.config.ts`: `base: './'`, ES Web Worker config, build-only `strictPrivacyCspPlugin` injecting `connect-src 'none'`.
- `vercel.json`: HTTP CSP (`connect-src 'none'`), `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`, `must-revalidate` on `/` and `/index.html`, immutable `/assets/*`.
- `tsconfig.json`: Strict ES2022 TypeScript (`noUnusedLocals`, `noUnusedParameters`).
- `vitest.config.ts`: Vitest configuration.
- `public/favicon.svg`, `public/og-image.jpg`: App icon and 16:9 Telegram/social preview card.

### Types
- `src/types/chat.ts`: Core normalized data models (`NormalizedMessage`, `ParsedChat`, `ChatFormat`, `MediaKind`, `MessageReaction`, `GroupLoreSummary`), analytics outputs (`ChatReport`, `StartersSummary`, `LaughterSummary`, `ComedySummary`, `VocabularySummary`, `TimingSummary`, `StickersSummary`, `SocialExtrasSummary`, `AwardItem`, `WordSearchResult`), and `FORMAT_LABELS`.

### Parsers (`src/parsers/`)
- `detectAndParse.ts`: Entry router detecting export format from uploaded JSON/TXT files.
- `telegram.ts`: Single-chat & full-account picker (`select-chat`), stable `from_id` name resolution, reactions with reactors, stickers (`media_type` + `sticker_emoji` fallback), safe voice/video durations, `groupLore` service events, and `personal_chat` bot/system (`user777000`) filtering.
- `instagram.ts`: Multi-file merge & deduplication for Meta exports.
- `mojibake.ts`: UTF-8-as-Latin-1 repair for Meta exports.
- `discord.ts`: DiscordChatExporter JSON parser (skips `author.isBot === true`).
- `whatsapp.ts`: Android/iOS TXT parser with multiline messages and EN/RU omitted-media detection (including stickers).
- `genericJson.ts`: Fallback array-of-messages parser.

### Analytics (`src/analytics/`)
- `analyzeChat.ts`: Two-phase pipeline — `prepareChat()` (single-pass tokenization, laughter, comedy, timing, extras) and `finalizeChatReport()` (recomputes gap-dependent starters, stopword-dependent vocab, participant summaries, and awards).
- `karakalpak.ts`: Fast-path apostrophe normalization (`’`, `‘`, `ʻ`, `ʼ`, `` ` `` → `'`), Karakalpak Cyrillic/Latin diacritic folding, and search folding.
- `stopwords.ts`: EN, RU (+ colloquial chat slang), Karakalpak Cyrillic & Latin, and laugh stopwords with folded lookup.
- `tokenizer.ts`: URL stripping, `Intl.Segmenter` emoji extraction, stretched-filler collapsing, keysmash laugh filtering, diacritic-merged word/bigram/signature counts picking the most common surface form.
- `laughter.ts`: EN/RU/KAA laugh detection, Runet keysmash detector, and `isPureLaughReaction`.
- `comedy.ts`: Explicit reply laugh attribution, laughing emoji reaction attribution, and 3-minute sequential lookback deduplicated per reactor.
- `starters.ts`: Configurable silence-gap session detection and double-text burst tracking.
- `timing.ts`: Hourly/monthly totals, 7×24 heatmap, busiest day, longest streak, longest silence drought, night owl/early bird, median reply times.
- `extras.ts`: Reply chemistry pairs, reactions spotlight, link platform curator, voice/video durations (excluding stickers), perfectionist edits/typo fixes, stickers leaderboard & moods, group lore.
- `wordSearch.ts`: Local inside-joke search with diacritic folding, RU/KAA stem prefix matching (`>= 3` chars), 2-char exact matching, phrases, and emojis.
- `awards.ts`: 13 localized (`en` | `ru` | `kaa`) gender-neutral awards grounded in real metrics.
- `format.ts`: Locale-aware durations, 12h/24h hours, weekdays, months, dates (direct `MONTH_NAMES_KAA` formatting for `kaa`), numbers, and `<0.1%` share formatting.

### Worker (`src/worker/`)
- `analysisWorker.ts`: Web Worker caching `cachedFiles` and `cachedPrepared` so toggling silence gap, stopwords, or searching words never re-parses raw files.
- `useChatAnalyzer.ts`: React hook managing worker lifecycle, `requestId` ordering, and dedicated `searchRequestIdRef` for instant word search.

### i18n & Theme
- `src/i18n/types.ts`: `Locale = 'en' | 'ru' | 'kaa'`, `ruPlural`, and `TranslationDictionary`.
- `src/i18n/en.ts`, `src/i18n/ru.ts`, `src/i18n/kaa.ts`: Complete translation dictionaries.
- `src/i18n/dictionaries.ts`: Shared `DICTIONARIES` map and `getDictionary(locale)`.
- `src/i18n/I18nContext.tsx`: Auto-detects `navigator.languages` (`kaa` -> `ru` -> `en`), persists manual toggles only, updates `document.documentElement.lang` and `document.title`.
- `src/theme/ThemeContext.tsx`: Light / Obsidian Dark state, OS preference listener, and expanding circle View Transition animation.

### Export (`src/export/`)
- `renderStoryCardPng.ts`: 1080×1350 HTML5 Canvas PNG exporter supporting both group ranked rows and 1-on-1 Duo head-to-head layouts, using Web Share API on touch devices with `<a download>` fallback.

### Components (`src/components/`)
- Shell & upload: `Header.tsx`, `Footer.tsx` (Telegram/GitHub feedback pills), `UploadStage.tsx`, `ExportGuideSection.tsx`, `ReportHeader.tsx`, `CustomSelect.tsx`, `PrivacyModal.tsx`, `ChatPickerModal.tsx`, `ui/TactileButtons.tsx`.
- Wrapped deck (`wrapped/`): `buildStorySlides.ts` (`StorySlide` + `StorySlideDuo` for 2-person chats), `StorySlideView.tsx`, `WrappedDeck.tsx`, `StoryChapterBar.tsx`, `useFluidCarousel.ts` (1:1 pointer drag, momentum projection, rubber-banding).
- Bento dashboard (`dashboard/`): `DashboardView.tsx`, `DashboardFilterBar.tsx` (section links + participant spotlight filter), `participantPalette.tsx`, `OverviewStrip.tsx`, `StartersSection.tsx`, `ComedySection.tsx`, `ExtrasBentoSection.tsx`, `StickersBentoCard.tsx`, `VocabularySection.tsx`, `WordSearchSection.tsx`, `RhythmSection.tsx` (4×6 time-band heatmap, `sqrt` color scale, tooltip, tap-to-pin), `LeaderboardTable.tsx`, `AwardsGrid.tsx`.

### Data & Tests
- `src/data/demoChat.ts`: Fictional multilingual sample chat export (`Alisher`, `Dana`, `Timur`).
- `src/__tests__/`: `parsers.test.ts`, `analytics.test.ts`, `i18n.test.ts`, `wordSearch.test.ts`, `realDataFixes.test.ts`, `karakalpak.test.ts`.

## Extension Checklists

### Adding a New Metric
1. Extend types in `src/types/chat.ts`.
2. Compute in `src/analytics/extras.ts` (or a new focused module wired into `prepareChat()`).
3. Add localized strings to `src/i18n/{types,en,ru,kaa}.ts`.
4. Render in `src/components/dashboard/` (respecting `spotlightSender` dimming and CSS theme tokens) and optionally `src/analytics/awards.ts` / `LeaderboardTable.tsx`.
5. Add unit tests under `src/__tests__/`.

### Adding or Updating a Wrapped Slide
1. Add slide strings to `src/i18n/{types,en,ru,kaa}.ts`.
2. Build slide data in `src/components/wrapped/buildStorySlides.ts` (include `duo` variant if relevant for 2-person chats).
3. Verify visual layout in both `StorySlideView.tsx` and `src/export/renderStoryCardPng.ts`.

### Adding a New Chat Format Parser
1. Create `src/parsers/<format>.ts` returning `ParseResult` (`NormalizedMessage[]`).
2. Add format key to `ChatFormat` and `FORMAT_LABELS` in `src/types/chat.ts`, plus `formats` in `src/i18n/{en,ru,kaa}.ts`.
3. Register detection in `src/parsers/detectAndParse.ts` and add parser tests in `src/__tests__/parsers.test.ts`.
4. Add export instructions to `src/i18n/{types,en,ru,kaa}.ts` (`exportGuide.platforms`) if user-facing.

### Adding a New UI Language
1. Extend `Locale` in `src/i18n/types.ts`.
2. Add `src/i18n/<code>.ts` implementing `TranslationDictionary` and register in `src/i18n/dictionaries.ts`.
3. Update `detectBrowserLocale` / `readSavedLocale` in `src/i18n/I18nContext.tsx`, `LOCALES` in `src/components/Header.tsx`, `src/analytics/format.ts`, and `src/analytics/awards.ts`.
4. Add localization assertions to `src/__tests__/i18n.test.ts`.
