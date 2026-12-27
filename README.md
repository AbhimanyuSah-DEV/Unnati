# UNNATI — AI-Powered Smart Education Platform

> **Learn Smarter. Grow Further.**

UNNATI is an AI-powered learning companion designed for school students to read directly from their prescribed textbooks, ask doubts in their preferred language (**English**, **मराठी**, **हिन्दी**), practice actively with quizzes and flashcards, and track genuine learning progress.

---

## The Five Pillars

1. **Official Textbook Library** — Normalized `Board → Class → Medium → Subject` catalogue ([src/data/catalogue.js](src/data/catalogue.js)) with verified **Maharashtra State Board (Balbharati) Class 8** PDFs (`General Science`: 148 PDF pages, 19 lessons; `Mathematics`: 132 PDF pages, 17 chapters + 2 Misc. Exercises), official portal links for **CBSE / NCERT Class 8**, and **persistent IndexedDB PDF import**.
2. **Intelligent Reading (`pdf.js`)** — Crisp HTML5 canvas PDF rendering with bundled local worker, selectable text layer, floating *Highlight-to-Ask*, full-text in-book search, bookmarks, keyboard shortcuts (`←`/`→`, `+`/`-`, `B`), and **exact printed-to-PDF `+10` offset mapping**.
3. **Textbook-Grounded AI (RAG)** — Two explicit modes:
   - **Mode A (`This Page`)**: extracts text from the open PDF page + any highlighted excerpt.
   - **Mode B (`Whole Book RAG`)**: extracts, chunks, and indexes the entire textbook once into IndexedDB using BM25-lite retrieval ([src/services/ragService.js](src/services/ragService.js)), passes only real retrieved excerpts to **Gemini (`gemini-3.5-flash-lite`)**, and renders **clickable verified `Jump to pX` citations**.
4. **Active Learning** — Chapter quizzes, spaced-repetition flashcards (`#flashcards`), multi-turn AI Tutor chat (`#tutor`), animated Voice Assistant (`#voice` with Web Speech API), and Study Planner (`#planner`).
5. **Learning Intelligence** — 100% event-driven progress metrics ([src/services/metricsService.js](src/services/metricsService.js)) with idle-aware active reading tracking, unique page deduplication, ≥80% chapter completion threshold, real streaks, Pomodoro focus timer, and printable / JSON progress report export.

---

## Verified Balbharati PDF Mapping (`+10` Offset)

Both bundled Class 8 PDFs contain 10 front-matter pages before Printed Page 1 (`pdfPage = printedPage + 10`), enforced by automated tests in [tests/catalogueMapping.test.mjs](tests/catalogueMapping.test.mjs):

| Textbook | File | PDF Pages | Printed Pages | Offset | Verified Example |
|---|---|---:|---:|---:|---|
| General Science | `public/textbooks/class-8/science.pdf` | 148 | 1–138 (19 lessons) | `+10` | Printed p28 = PDF p38 (*Inside the Atom*) |
| Mathematics | `public/textbooks/class-8/maths.pdf` | 132 | 1–120 (17 ch. + 2 misc.) | `+10` | Printed p19 = PDF p29 (*Altitudes and Medians of a triangle*); Ch. 12 = *Equations in one variable* (p75–80) |

---

## Local Development

```bash
npm install
cp .env.example .env.local
# Add your Gemini API key in .env.local (optional — offline fallback works without a key)
npm run dev
```

Open `http://localhost:5173`.

### Run Automated Tests & Production Build

```bash
npm test       # Runs 10 unit & real-PDF verification tests (node --test)
npm run build  # Code-split production build into dist/
npm run preview
```

---

## Deploying to Vercel (Production-Secure AI Proxy)

UNNATI includes a ready-to-deploy serverless Gemini proxy at [api/gemini.js](api/gemini.js) and routing/security headers in [vercel.json](vercel.json).

### 1. Push repository to GitHub
Ensure `.env.local` is **not** committed (already excluded by `.gitignore`).

### 2. Import project in Vercel
- Framework Preset: **Vite**
- Build Command: `npm run build`
- Output Directory: `dist`

### 3. Configure Environment Variables in Vercel → Project Settings → Environment Variables

| Variable | Value | Scope |
|---|---|---|
| `GEMINI_API_KEY` | Your Google AI Studio key | **Server-only** (never exposed to browser) |
| `AI_MODEL` | `gemini-3.5-flash-lite` | Server-only |
| `VITE_USE_API_PROXY` | `true` | Frontend build flag (routes requests to `/api/gemini`) |
| `VITE_AI_MODEL` | `gemini-3.5-flash-lite` | Frontend display label |

> [!IMPORTANT]
> Do **not** set `VITE_GEMINI_API_KEY` in Vercel production! Using `GEMINI_API_KEY` + `VITE_USE_API_PROXY=true` keeps your key strictly inside the serverless proxy (`api/gemini.js`) with input validation, payload limits, and per-IP rate limiting (20 req/min).

### 4. Deploy & Verify
After deployment:
1. Open `#profile` and click **Test** — confirm *"Connected via secure /api/gemini proxy (gemini-3.5-flash-lite)!"*
2. Open `#reader/sci-8/11`, switch to **Whole Book RAG**, and ask *"contact and non contact forces pressure"* — verify it retrieves `Force and Pressure (p14)` with a clickable `Jump to p14` citation.
3. Verify browser DevTools network requests call `/api/gemini` with **no `?key=` query string** visible.

---

## Architecture

```text
api/
  gemini.js                 # Vercel serverless Gemini proxy (rate-limited, server key)
public/
  favicon.svg               # Brand icon
  manifest.webmanifest      # Installable PWA manifest
  textbooks/class-8/        # Bundled Balbharati Class 8 Maths & Science PDFs
src/
  components/               # AppShell, PdfViewer (pdf.js), StudyTimer, BookCover, UnnatiLogo
  data/
    catalogue.js            # Normalized Board -> Class -> Medium -> Subject + verified TOCs
    unnatiData.js           # Re-exports, languages, sample onboarding/fallback content
  pages/                    # Landing, Auth, Dashboard, Library, Reader, Tutor, Voice, Flashcards, Progress, Planner, Profile
  services/
    indexedDbService.js     # Persistent PDF Blobs, extracted pages, RAG chunks, reading events
    textbookIndexService.js # One-time pdf.js extraction & indexing into IndexedDB
    ragService.js           # Pure-JS overlapping chunking + BM25-lite retrieval
    metricsService.js       # Pure-JS event-driven learning analytics
    geminiClient.js         # Proxy/BYO-key client with strict verified citation rules
    aiService.js            # Smart offline fallback & chapter quiz bank
    storageService.js       # localStorage preferences/tasks/chats/quizzes
    voiceService.js         # Web Speech API (TTS + SpeechRecognition)
tests/
  catalogueMapping.test.mjs # Verifies offsets, ranges & real PDF headings
  ragAndMetrics.test.mjs    # Verifies chunking, BM25-lite RAG & real metrics math
vercel.json                 # Vercel build, API rewrites, CSP/security & cache headers
```

---

## License

Built for educational demonstration and hackathon presentation. Official Balbharati textbooks belong to the Maharashtra State Bureau of Textbook Production and Curriculum Research, Pune (`ebooks.ebalbharati.in`). NCERT textbooks belong to NCERT, New Delhi (`ncert.nic.in`).
