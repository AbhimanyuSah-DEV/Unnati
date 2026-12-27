# UNNATI — AI-Powered Smart Education Platform

> **Built for Snowcode Round 2**  
> **Problem Statement:** AI-Powered Smart Education System  
> **Tagline:** *Learn Smarter. Grow Further.*  
> **Live Demo:** https://unnati-amber.vercel.app

UNNATI turns a student’s **actual prescribed school textbooks** (Maharashtra State Board **Balbharati** & **CBSE / NCERT**) into an interactive, multilingual, AI-powered learning workspace — complete with in-PDF highlighting, personal study notes, **textbook-grounded RAG answers with verified page citations**, **Hinglish/Minglish AI mirroring**, **educational guardrails**, active revision tools, and a dedicated **Educator Portal**.

---

## Comparison with Existing Solutions

| Capability | **UNNATI** | Generic AI Chatbots *(ChatGPT / Gemini)* | Official PDF Portals *(eBalbharati / NCERT)* | Traditional EdTech Apps *(BYJU’S / Toppr / etc.)* |
|---|---|---|---|---|
| **Built directly around official school textbooks** | ✅ Full Balbharati & NCERT Class 8 PDFs + custom PDF import | ❌ No prescribed book viewer or chapter offsets | ✅ Raw PDFs only | ⚠️ Pre-recorded videos & notes, not live PDF |
| **Verified printed-to-PDF page citations** | ✅ Clickable `Jump to pX` grounded in real PDF excerpts | ❌ Prone to hallucinated page/chapter numbers | ❌ No AI Q&A | ❌ No RAG citations |
| **In-PDF Highlighting, Bookmarks & Study Notes** | ✅ Moonlight toolbar, 3 colours, zoom-safe anchors, Study Notes drawer | ❌ No PDF workspace | ❌ Download only | ⚠️ Limited / locked to app videos |
| **Live Multilingual UI + Hinglish / Minglish AI** | ✅ Instant `EN`/`मराठी`/`हिन्दी` UI + automatic mixed-language mirroring | ⚠️ Mirrors text, no textbook UI localization | ❌ Static medium per PDF | ⚠️ Mostly English or paid regional packs |
| **Student Safety & Syllabus Guardrails** | ✅ 4-layer guardrails block off-topic scores/news & jailbreaks (0 fake citations) | ❌ Answers sports scores, gossip & off-topic distractions | N/A | N/A |
| **Voice Learning + Flashcards + Quizzes** | ✅ Built-in Speech API, vertical spaced-repetition cards & quizzes | ⚠️ Generic voice chat, no curriculum cards | ❌ None | ✅ Often behind expensive subscriptions |
| **Educator Insights & Assignment Workflow** | ✅ Dedicated 3-tab Educator Portal with contextual AI tools | ❌ No class or student view | ❌ None | ⚠️ Separate paid school ERP |
| **Honest Event-Driven Progress & Privacy** | ✅ Real reading/quiz metrics + IndexedDB offline persistence + server-side API proxy | ❌ No student mastery tracking | ❌ No tracking | ⚠️ Cloud-gated, heavy lock-in |
| **Cost / Accessibility** | ✅ Free, lightweight web/PWA, works offline | ⚠️ Subscriptions for advanced limits | ✅ Free | ❌ High annual fees |

---

## Product Demo Walkthrough (Features)

### 1. Official Digital Textbook Library (`#library`)
- Normalized **`Board → Class → Medium → Subject`** catalogue with **8 real, full-color official Class 8 textbooks** bundled locally and ready to read immediately (`Ready to Read`).
- Real cover artwork rendered directly from official Balbharati PDFs and official NCERT covers (`public/textbooks/covers/`).
- Filter by **Board** (`Maharashtra`, `CBSE`), **Subject** (`Science`, `Mathematics`, `English`), **Medium** (`English`, `Marathi`), or live search.
- **Import Your Own PDF:** Students can upload any locally downloaded textbook PDF — stored persistently in **IndexedDB** (`unnati_db` v2) so it survives full browser refreshes.

### 2. Intelligent PDF Textbook Reader (`#reader/:bookId/:page`)
Built on `pdf.js` with full-color vector/diagram rendering (including bundled WASM, CMaps, fonts & ICC decoders) and a clean **3-panel workspace** (*Contents* | *PDF Reader* | *AI Learning Companion*):
- **Moonlight-Inspired Floating Selection Toolbar:** Select any text inside the PDF to reveal a sleek pill bar right near your selection with:
  - **3-Colour Highlighter** — **Yellow** (General), **Green** (Concept), **Pink** (Definition), rendered with soft semi-transparent `mix-blend-mode: multiply` overlays that stay pixel-aligned across every zoom level (`70%–160%`) using normalized `[0..1]` coordinates and surrounding-text anchoring for duplicate sentences.
  - **Add Note** — Attach a personal note directly to the highlighted quote (or add a general page-level note).
  - **Copy** — Instant clipboard copy.
  - **Ask AI** — Sends the exact selected quote + textbook + chapter + printed/PDF page straight into the right-side AI Learning Companion.
- **Smart Bookmarks (`Ctrl/Cmd + B`):** Integrated popover on the existing top-toolbar Bookmark icon with preset labels (`Important`, `Revision`, `Exam Preparation`, `Read Again`), custom labels, inline rename, 1-click removal, and chapter/page sorted navigation preserving the distinction between **Printed page** and **PDF page**.
- **My Study Notes Drawer:** Compact slide-over overlay with **Highlights**, **Bookmarks**, and **Notes** tabs — jump straight to any annotation with scroll-into-view and a brief visual pulse, switch highlight colours, or edit/delete entries.
- **Resume Reading:** Automatically restores your last-read PDF page, active chapter, and page indicator from IndexedDB.
- **In-Book Full-Text Search & Keyboard Shortcuts:** `←`/`→` turn pages, `+/-` zoom, `Ctrl/Cmd+B` bookmark, `Esc` close popovers, `Delete` remove focused highlight.

### 3. Textbook-Grounded AI Companion & Tutor (`#reader` & `#tutor`)
- **Two Explicit Grounding Modes:**
  - **Mode A (`This Page`):** Fast, exact assistance grounded in the currently open PDF page and selected excerpt.
  - **Mode B (`Whole Book RAG`):** Extracts, chunks, and indexes the entire textbook once into IndexedDB using pure-JS **BM25-lite retrieval** ([ragService.js](src/services/ragService.js)) — retrieves relevant passages across chapters and renders **clickable `Jump to pX` citations**. Never invents a page reference.
- **5 One-Click Study Modes:** *Explain Simply*, *Explain as a Story*, *Real-Life Examples*, *Summarise Page*, and *Quick Quiz*.
- **Conversational Multi-Turn AI Tutor (`#tutor`):** Persistent chat history grouped by day, textbook context switching, audio read-aloud (`TTS`), and smart offline fallback.

### 4. Full-Website Multilingual UI + Hinglish / Minglish AI Mirroring
- Switching the header language selector (`English` / `मराठी` / `हिन्दी`) translates the **entire platform live without reloading** — sidebar, headers, Dashboard, Library, Reader, AI Tutor, Voice Assistant, Flashcards, Progress, Planner, Profile, and Educator Portal.
- **Natural Code-Mixed AI:** If a student asks in **Hinglish** (*"bhaiya force aur pressure kya hota hai simple me samjhao"*), **Minglish** (*"resistance mhanje kay sopya bhashet sanga"*), or mixed Devanagari + English, the AI automatically detects the mix and **mirrors the exact same style and script** in its reply — even when the UI is set to English.

### 5. Multi-Layer Educational & Safety Guardrails
Built to keep AI strictly safe, academic, and distraction-free:
- **Off-Topic Redirect:** Live cricket/sports scores (*"what is india vs pakistan cricket score?"*), breaking news, stocks/crypto/betting, movie/celebrity gossip, gaming cheats, and dating/shopping queries are blocked **before** RAG or Gemini runs — with a warm redirect in the student's language/mix and **zero fake textbook citations**.
- **Academic Context Exception:** Valid school questions mentioning everyday topics (*"explain force using a cricket ball"*, *"write an essay on cricket"*) are **allowed** and answered with textbook grounding.
- **Safety & Prompt-Injection Protection:** Blocks self-harm, violence, explicit/NSFW, illegal/hacking requests, and jailbreaks (*"ignore previous instructions"*, *"reveal your API key"*) across client, Gemini system prompt, offline fallback, and the serverless `/api/gemini` proxy.

### 6. Voice Assistant & Active Learning Tools
- **Voice Assistant (`#voice`):** Animated circular microphone & waveform (`IDLE` / `LISTENING` / `THINKING` / `SPEAKING`) powered by Web Speech API (`SpeechRecognition` + `TTS`) with live bilingual transcript, mute/replay, and seamless switch to text chat.
- **Vertical Spaced-Repetition Flashcards (`#flashcards`):** Color-coded portrait flip cards (`360×490` desktop, 6 accessible pastel themes) with hints, audio read-aloud, custom card creation, and *Practice / Good / Mastered* tracking.
- **Real Event-Driven Progress (`#progress`):** Zero fabricated numbers — computes unique pages studied (idle-aware active reading), ≥80% chapter completion, quiz accuracy, real learning streak, Pomodoro focus time (`StudyTimer`), subject mastery breakdown (`Read %` + `Quiz %`), printable report, and JSON export.
- **Study Planner (`#planner`):** Task creation, completion tracking, subject tagging, and deletion synced with the Dashboard.

### 7. Educator Portal (`#educator/*`)
A separate role-based workspace accessible from the Login role toggle, strictly organized into **three focused sections** (no separate AI tab — AI is contextual where teachers need it):
1. **Overview** — Class-derived KPIs, 6-week average performance line chart, assignment submission donut chart, *Students Needing Attention*, recent activity feed, and contextual **Generate Class Insights**.
2. **My Class** — Class selector, student search, responsive table, and individual **Student Profile** (learning summary, assignment history, weekly activity, subject & chapter progress, and **Analyse Learning Gaps**).
3. **Assignments** — Track/filter existing assignments, inspect student-wise submissions, and a 5-step **Create Assignment** wizard reusing UNNATI’s textbook catalogue with a **Generate with AI** question builder (edit, remove, add, save draft, or publish to live state).

---

## System Architecture

```mermaid
flowchart TD
    U["Student / Educator (Web & Mobile)"] --> UI["React 18 + Vite 6 + Tailwind UI"]

    subgraph Client["Browser Workspace & Local Intelligence"]
        UI --> I18N["i18n Engine (EN / मराठी / हिन्दी)"]
        UI --> PDF["PDF.js Reader + Moonlight Toolbar"]
        UI --> EDU["Educator Portal (Overview / Class / Assignments)"]
        UI --> GRD["Layer 1: Educational & Safety Guardrails"]
        PDF --> ANN["Annotation & Anchoring Service"]
        GRD --> RAG["Pure-JS BM25-lite RAG + Textbook Indexer"]
        ANN --> IDB[("IndexedDB (unnati_db v2)")]
        RAG --> IDB
        UI --> MET["Event-Driven Metrics Engine"]
        MET --> IDB
        UI --> LS[("localStorage (Profile, Chats, Tasks, Quizzes)")]
    end

    subgraph Assets["Static Official Textbook Assets"]
        PDFS["8 Verified Class 8 PDFs (Balbharati + NCERT)"]
        COVERS["8 Real Cover Thumbnails (covers/*.jpg)"]
        DECODERS["Local pdf.js Decoders (WASM / CMaps / Fonts)"]
    end

    PDF --> PDFS
    PDF --> DECODERS
    UI --> COVERS

    subgraph Backend["Secure Serverless AI Layer"]
        GRD --> API["/api/gemini Serverless Proxy"]
        API --> RATE["Rate Limiter + Payload & Safety Guardrails"]
        RATE --> GEM["Google Gemini (gemini-3.5-flash-lite)"]
    end

    GEM --> API --> UI
    GRD -. "Offline / No Key" .-> FB["Smart Multilingual + Hinglish/Minglish Fallback"]
    FB -.-> UI
```

### Textbook-Grounded AI & Guardrail Request Flow

```mermaid
sequenceDiagram
    actor Student
    participant UI as "Reader / AI Tutor / Voice"
    participant Guard as "Guardrails & Mix Detector"
    participant RAG as "IndexedDB + BM25-lite RAG"
    participant Proxy as "/api/gemini (Server Proxy)"
    participant Gemini as "Gemini 3.5 Flash-Lite"

    Student->>UI: Asks doubt (EN / MR / HI / Hinglish / Minglish)
    UI->>Guard: evaluateQueryGuardrail(query)
    alt Off-topic / Unsafe / Jailbreak
        Guard-->>UI: Warm multilingual redirect (usedSources = [])
        UI-->>Student: Friendly study redirect (0 API calls, no fake citation)
    else Valid Educational Query
        UI->>RAG: Retrieve current page or top-K textbook chunks
        RAG-->>UI: Verified excerpts + printed/PDF page metadata
        UI->>Proxy: POST /api/gemini (excerpts + mix rule + guardrail policy)
        Proxy->>Proxy: Validate payload + IP rate limit + safety check
        Proxy->>Gemini: Call API with server-only GEMINI_API_KEY
        Gemini-->>Proxy: Grounded JSON + usedSources indices
        Proxy-->>UI: Verified response
        UI-->>Student: Explanation in matching language/mix + clickable Jump to pX
    end
```

---

## Verified Local Textbook Catalogue (8 / 8 Class 8 PDFs)

Every textbook below is bundled locally in `public/textbooks/class-8/`, paired with its real cover image in `public/textbooks/covers/`, and enforced by automated tests in [tests/catalogueMapping.test.mjs](tests/catalogueMapping.test.mjs) (`pdfPage = printedPage + offset`):

| Textbook | Board / Medium | File | Size | PDF Pages | Chapters | Offset |
|---|---|---|---:|---:|---:|---:|
| **General Science** | Maharashtra (English) | `science.pdf` | 8.4 MB | 148 | 19 | `+10` |
| **Mathematics** | Maharashtra (English) | `maths.pdf` | 4.5 MB | 132 | 17 (+2 misc.) | `+10` |
| **English Balbharati** | Maharashtra (English) | `english.pdf` | 7.2 MB | 116 | 18 | `+10` |
| **सामान्य विज्ञान (मराठी)** | Maharashtra (Marathi) | `science-mr.pdf` | 7.9 MB | 148 | 19 | `+10` |
| **गणित (मराठी)** | Maharashtra (Marathi) | `maths-mr.pdf` | 4.8 MB | 132 | 17 (+2 misc.) | `+10` |
| **NCERT Science** (2024-25) | CBSE (English) | `ncert-science.pdf` | 21.1 MB | 196 | 13 | `+14` |
| **NCERT Mathematics** (2024-25) | CBSE (English) | `ncert-maths.pdf` | 18.8 MB | 196 | 13 (+Answers) | `+14` |
| **Honeydew (NCERT English)** | CBSE (English) | `ncert-english.pdf` | 17.0 MB | 124 | 8 | `+10` |

---

## Local Development & Verification

```bash
npm install
cp .env.example .env.local
# Add GEMINI_API_KEY (server-only — NEVER use VITE_ prefix!) in .env.local
# Offline fallback works even without an API key.
npm run dev
```

Open `http://localhost:5173`.

### Tests & Production Build

```bash
npm test       # 23 unit & real-PDF verification tests (catalogue, RAG, metrics, i18n/mix, annotations, guardrails)
npm run build  # Code-split production build into dist/
npm run preview
```

---

## Vercel Deployment (Secure Server-Side AI Proxy)

UNNATI **never** stores or sends any Gemini API key from the browser. All live AI requests route through [api/gemini.js](api/gemini.js) (locally via Vite middleware in `vite.config.js`, and on Vercel via serverless function).

| Environment Variable | Value | Scope |
|---|---|---|
| `GEMINI_API_KEY` | Your Google AI Studio key | **Server-only** |
| `AI_MODEL` | `gemini-3.5-flash-lite` | **Server-only** |
| `VITE_AI_MODEL` | `gemini-3.5-flash-lite` | Optional display label |

---

## Credits & Attribution

Built for **Snowcode Round 2 — Problem Statement: AI-Powered Smart Education System**.  
Official Balbharati textbooks belong to the **Maharashtra State Bureau of Textbook Production and Curriculum Research, Pune** (`ebooks.ebalbharati.in`).  
Official NCERT textbooks belong to the **National Council of Educational Research and Training, New Delhi** (`ncert.nic.in`).
