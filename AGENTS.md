# AGENTS.md — ChatWrapped

Guide for AI coding agents working in this repository. Keep changes minimal, strictly typed, and 100% client-side.

## Project Overview

**ChatWrapped** is a 100% client-side, privacy-first chat export analyzer supporting:
- **Formats**: Telegram JSON (single chat & full-account picker), Instagram / Messenger JSON (multi-file merge & mojibake repair), DiscordChatExporter JSON, WhatsApp TXT (Android & iOS), and Generic JSON.
- **Languages**: Full UI localization in **English (`en`)**, **Russian (`ru`)**, and **Karakalpak (`kaa`)**; multilingual stopword, laughter, and diacritic-folded search analytics across all three.
- **Views**:
  - **Wrapped Story Deck**: Swipeable cards with dedicated **Duo head-to-head** layouts for 2-person private chats (`report.participants.length === 2`), plus 1080×1350 PNG export via HTML5 Canvas / Web Share API.
  - **Deep-Dive Bento Dashboard**: Overview sparkline, social podium, comedy quotes, stickers, reply chemistry, reactions, links, voice duration, group lore, inside-joke search, 4×6 grouped day/hour heatmap, sortable scoreboard, and superlative awards.

## Stack & Commands

- **Runtime**: React 19, TypeScript 7 (strict), Vite 8, Tailwind CSS v4, Vitest 5, `lucide-react` v1.96.
- **Package manager**: `pnpm` (respect `pnpm-lock.yaml`).

```bash
pnpm dev        # Local Vite dev server
pnpm typecheck  # tsc --noEmit (strict, noUnusedLocals, noUnusedParameters)
pnpm test       # Vitest unit tests (single run)
pnpm build      # typecheck + production bundle into dist/ (strict CSP injected)
pnpm preview    # Preview dist/ with CSP active
```

## Architecture Summary

```text
FileList / demo JSON
  -> src/worker/useChatAnalyzer.ts
  -> src/worker/analysisWorker.ts (Web Worker)
       -> src/parsers/detectAndParse.ts (normalizes to ParsedChat)
       -> src/analytics/analyzeChat.ts: prepareChat() [cached in worker]
       -> finalizeChatReport(prepared, options) -> ChatReport
       -> searchChatTerm(prepared, query)       -> WordSearchResult
  -> src/components/wrapped/WrappedDeck.tsx     (interactive story + PNG export)
  -> src/components/dashboard/DashboardView.tsx (12-column Bento dashboard)
```

For the full file-by-file codemap and extension checklists, read [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md).

## Non-Negotiable Invariants & Gotchas

1. **Zero-upload privacy (`connect-src 'none'`)**:
   - Production builds (`vite.config.ts`) and `vercel.json` enforce `connect-src 'none'`.
   - Never add `fetch`, external CDNs, remote fonts, or analytics scripts. Fonts are bundled locally via `@fontsource/inter` and `@fontsource/rubik`.
2. **Strict TypeScript**:
   - `tsconfig.json` enables `strict`, `noUnusedLocals`, and `noUnusedParameters`.
   - Zero `any`, zero unused imports/params (prefix intentionally unused params with `_`).
3. **`lucide-react` v1.96 icon rule**:
   - Brand icons (`Github`, `Twitter`, etc.) were removed in `lucide-react` v1. Use standard UI icons (`Send`, `GitBranch`, `Lock`, `Sun`, `Moon`, etc.).
4. **Theming & CSS discipline (`src/index.css`)**:
   - Support both Light (`:root`) and Obsidian Dark (`:root[data-theme="dark"]`) using semantic variables: `--color-canvas`, `--color-surface`, `--color-surface-subtle`, `--color-ink`, `--color-ink-muted`, `--color-border`, `--color-accent`, `--heat-0..4`.
   - Never hardcode light-only colors or use `transition-all` (specify explicit transition properties).
   - Theme switching uses an expanding circle **View Transition API** in `src/theme/ThemeContext.tsx` (`document.startViewTransition.bind(document)` + `flushSync`), respecting `prefers-reduced-motion`.
5. **Localization parity (`en` | `ru` | `kaa`)**:
   - Every user-facing string belongs in `src/i18n/types.ts`, `src/i18n/en.ts`, `src/i18n/ru.ts`, and `src/i18n/kaa.ts`. Look up dictionaries via `useI18n()` or `getDictionary(locale)` from `src/i18n/dictionaries.ts`.
   - Never call `Intl.DateTimeFormat('kaa')` — browsers fall back to English. Use the direct formatters in `src/analytics/format.ts`.
   - Keep Karakalpak copy in authentic Cyrillic Karakalpak (`менен`, `аўа`, `дым`, `усы`, `ислеў`, `қылыў`, `шекем`, `ҳәм`), avoiding Kazakh forms (`бенен`, `өте`, `істеу`, `дейін`, `жатыр`).
   - Avoid em-dashes in UI copy.
6. **Parser privacy & accuracy**:
   - Telegram `personal_chat` filters to the 2 real participants (`resolvePersonalChatAllowedIds` in `src/parsers/telegram.ts`), skipping third-party business/AI bots and system account `user777000`. Human inline-bot messages (`via_bot`) remain kept.
   - Discord skips `author.isBot === true`.
   - Telegram sticker durations are excluded from voice/video totals.
   - Never add real chat exports, real names, or personal URLs to tests or comments.

## Verification

Before finishing any code change, run:

```bash
pnpm typecheck && pnpm test && pnpm build
```
