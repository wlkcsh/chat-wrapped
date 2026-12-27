# ChatWrapped

**Turn your chat history into a story worth sharing, without uploading a single message.**

ChatWrapped is a 100% client-side, privacy-first chat export analyzer built for sharing with friends or hosting on GitHub Pages, Vercel, or Netlify. Drop a JSON or TXT export and get both an interactive **Wrapped-style story deck (with PNG poster export)** and a **Deep-Dive Analytics Dashboard**.

## What it finds

- **Who texted first most** (with configurable silence gaps: 2h, 4h, 6h, 12h, or 24h) plus double-texting burst lengths.
- **Who jokes most** (attributed via explicit replies and laughs within a 3-minute sequential window, deduplicated against spam bursts) and **top laugh-sparking quotes**.
- **Who laughs most** (laugh counts, laugh rate %, favorite laugh style, and longest laugh run).
- **Most repeating words, two-word phrases, emojis, and signature words** per person (with automatic **English, Russian, and Karakalpak** stopword filtering).
- **Activity rhythm** (monthly volume bars, 7x24 day-by-hour heatmap, busiest day, longest daily streak, longest silence drought, Night Owl vs Early Bird).
- **Fastest replies** using true median response times so overnight sleep gaps never skew speed.
- **Grounded superlative awards** and **1080x1350 PNG card export** rendered locally via HTML5 Canvas.
- **Bilingual interface (`EN / RU`)** with instant switching in the header, automatic browser language detection, Russian pluralization, and 24-hour date/time formatting.

## Supported chat formats

| Platform | Export file | Notes |
| --- | --- | --- |
| **Telegram Desktop** | `result.json` | Supports single-chat and full-account exports (interactive chat picker) |
| **Instagram / Messenger** | `message_1.json` (+ `message_2.json`, ...) | Multi-file merge, deduplication, automatic UTF-8 mojibake fix |
| **Discord** | `channel.json` (DiscordChatExporter) | Preserves nicknames, reply references, and reaction counts |
| **WhatsApp** | `_chat.txt` | Android and iOS formats, multiline messages, media-omitted detection |
| **Generic JSON** | `*.json` | Array of `{ sender, text, timestamp }` objects |

## Multilingual support

Built from the ground up for mixed-language friend chats:
- **English**
- **Russian** (Cyrillic + Runet slang like `ахахах`, `ору`, `ржу`, `)))`)
- **Karakalpak** (official Cyrillic `ә, ғ, қ, ң, ө, ү, ў, ҳ`, everyday Russian-keyboard Cyrillic like `ауа`, `дым`, `менен`, `кк`, and Latin spellings with/without apostrophes)

## How to verify your data never leaves your browser

1. **Airplane Mode test:** After the page loads, turn off Wi-Fi completely, drop your chat export, and generate charts and PNG posters offline.
2. **Enforced Content-Security-Policy:** Production builds inject `connect-src 'none'`, meaning the browser itself blocks outbound network requests.
3. **DevTools Network tab:** Open Inspect Element -> Network, drop your file, and confirm zero requests are sent during parsing or card export.

## Local development

```bash
pnpm install
pnpm dev       # Start local dev server
pnpm test      # Run Vitest unit tests
pnpm typecheck # Run TypeScript strict typecheck
pnpm build     # Build production bundle into dist/
pnpm preview   # Preview production build with strict CSP active
```

## Deploying on Vercel

Import the repository in Vercel with default **Vite** settings (`pnpm build`, output directory `dist`). The included `vercel.json` serves HTTP-level privacy headers (`connect-src 'none'`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`) and immutable caching for built assets.

It also uses `base: './'`, so it works cleanly on GitHub Pages or Netlify if you ever self-host elsewhere.

## Feedback & Contact

- Telegram: [@wlkcsh](https://t.me/wlkcsh)
- GitHub: [@wlkcsh](https://github.com/wlkcsh)

## License

MIT
