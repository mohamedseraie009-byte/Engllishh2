# LinguaKids AI

An interactive, AI-powered English learning web application aligned with the **Algerian Ministry of National Education Competency-Based Approach (CBA)** across all educational cycles — from **Primary (3AP–5AP)**, **Middle School (1AM–4AM / BEM)**, **Secondary (1AS–3AS / Baccalaureate)**, to **Professional Workplace English (CEFR B1–C1)**.

---

## Curriculum Structure (`/curriculum`)

Content is organized strictly in CBA hierarchy:

`Cycle -> Level JSON -> Sequences -> Sections -> Learning Situations + Formative Assessment`

- **Primary (`3AP`, `4AP`, `5AP`)**: Aligned with the official Algerian CNP Didactic Guides (`OFFICIAL_CNP_GUIDE_2023` for 3AP & 4AP; `OFFICIAL_CNP_GUIDE_2024` for 5AP), featuring oral-first pacing, phonics, stroke-family handwriting guidance, listening scripts, and reading texts.
- **Middle (`1AM–4AM`), Secondary (`1AS–3AS`), & Professional (`PRO`)**: Each level JSON preserves an explicit `officialSyllabusPlaceholder` block (`PLACEHOLDER_FOR_OFFICIAL_MEN_SYLLABUS`) ready for pasting official Ministry of National Education directives without invented claims.

See [`curriculum/README.md`](./curriculum/README.md) for schema details.

---

## Core Learning Modules

1. **Lessons & Spaced-Repetition Review (`src/components/lessons/`)**
   - 4-step CBA lesson flow: *Words & Sounds* → *Listen & Read* → *Guided Practice* → *Mini-Check & Exit Ticket*.
   - **SM-2 Spaced Repetition (`SpacedRepetitionReview`)** with Due Queue, interval previews, and Easy/Good/Hard scheduling.
2. **Interactive Games & Rewards (`src/components/games/`)**
   - 7 mini-games adapted per level & sequence: Matching, Memory Cards, Drag & Drop, Spelling Builder, Listening Quiz, Sentence Scramble, and 45s Timed Challenge.
   - Gamified progression: Stars, XP, Streaks, 12 Achievement Badges, and 6 Unlockable Avatars (`src/constants/rewards.ts`).
3. **Draw & Color with AI (`src/components/draw/`)**
   - HTML5 Canvas featuring **Brush**, **Flood-Fill Bucket**, **Eraser**, **Undo**, and spoken English color swatches.
   - **Primary**: Guided Color challenges (*"Color the apple red"*) with local + AI checking, plus Free-Draw Gemini Vision recognition teaching the English word and a short spoken sentence.
   - **Middle / Secondary / Professional**: Curated scene prompts with written picture descriptions evaluated by Gemini AI.
4. **AI Voice Conversation (`src/components/conversation/`)**
   - Web Speech API (`SpeechRecognition` STT + `SpeechSynthesis` TTS supporting `en-GB` & `en-US`) paired with text chat.
   - Cycle-specific roleplay scenarios (greetings, school, shop, airport, eco-debate, job interview, status meeting) with gentle recast corrections and optional brief Arabic tips.
   - Level-specific child-safe system prompts defined in `src/constants/tutorPrompts.ts`.
5. **Progress & Parent/Teacher Dashboard (`src/components/progress/`)**
   - Safe local learner profile, avatar selector, quick placement check, sequence mastery progress bars, and SRS retention metrics.
   - Arithmetic-gated **Parent & Teacher View** showing activity counts, lesson Exit Ticket reflections, daily study goal controls, offline curriculum caching, and print-ready summary support.

---

## Child Safety, Privacy & Offline Support

- **Local-First Storage**: All learner progress, XP, SRS schedules, and preferences are stored locally in `localStorage` and `IndexedDB` (`src/services/progressService.ts`). Zero personal data is collected or transmitted externally.
- **Server-Side AI Proxy**: All `@google/genai` calls (`gemini-4-hydrogen` via `/api/tutor/chat` and `/api/vision/analyze`) execute strictly on the Express backend (`server.ts`).
- **Offline Graceful Mode**: Cached lessons, flashcards, games, and canvas coloring continue working offline while AI chat/vision pause gracefully until connectivity returns.
- **Trilingual RTL/LTR UX**: Full Arabic RTL, French, and English interfaces with strict LTR isolation (`<LtrText>`) for English learning content.

---

## Local Development & Scripts

Configure `.env` based on `.env.example`:

```bash
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
```

Run commands:

```bash
npm install
npm run dev      # Starts Express + Vite middleware on port 3000
npm run lint     # TypeScript typecheck (tsc --noEmit)
npm run build    # Production Vite client bundle -> dist/
npm run start    # Serves production bundle & /api/* routes
```

---

## Android APK via GitHub Actions (Capacitor)

This repository includes Capacitor (`capacitor.config.ts` + `android/`) and a GitHub Actions workflow (`.github/workflows/build-apk.yml`) to build an installable Android `.apk` automatically:

1. Push the repository to GitHub (`main` or `master` branch), or trigger **Actions → Build Android APK → Run workflow**.
2. Once the workflow finishes, download **`LinguaKids-AI-APK`** (`LinguaKids-AI.apk`) from the workflow run's **Artifacts** section (or from **Releases** when pushing a `v*` tag like `v1.0.0`).
3. Optional: To enable live Gemini AI Chat & Drawing Vision inside the standalone APK, set a GitHub repository variable or secret named `VITE_API_BASE_URL` pointing to your hosted server URL (all lessons, TTS speech, flashcards, games, coloring, and local profiles work 100% offline without it).

