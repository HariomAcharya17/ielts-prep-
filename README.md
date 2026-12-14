# BandUp: free IELTS mock tests with an AI coach

BandUp is a free IELTS Academic practice platform. It has:

- **Mock tests for all four modules** in the official format: Reading (3 passages, 40 questions, 60 min), Listening (4 parts, 40 questions, read aloud in British, American and Australian voices), Writing (Task 1 chart + Task 2 essay) and Speaking (Parts 1–3 with a spoken examiner and speech-to-text).
- **Instant marking.** Reading and Listening are marked against answer keys and converted to bands with the published IELTS raw-score guides. Writing and Speaking are marked by an AI examiner on the four official criteria.
- **An AI coach agent** that uses tools to look up your scores, accuracy by question type and skill, recent mistakes and Writing/Speaking criteria. It then ranks your weak areas with evidence, writes a 7-day plan and links to the right tests and lessons.
- **Accent training.** Spoken conversation with a British (London) or an American (Chicago) tutor, plus shadowing drills that compare the two accents.
- **Full English dictionary.** 128,000 headwords and 185,000 senses with definitions, examples, synonyms, antonyms, British and American IPA and spoken pronunciation. It has autocomplete and finds inflected forms (ran → run, studies → study). It suggests corrections for misspellings (recieve → receive). Grammar words such as "the" and "of" come from Wiktionary.
- **IELTS vocabulary.** Topic words with examples, synonyms for paraphrasing and saved-word lists.
- **Grammar lessons** on what examiners reward, each with a quiz.

## Tech stack

| Part | Choice |
| --- | --- |
| App | Next.js 16 (App Router, Server Actions), React 19, Tailwind CSS 4 |
| Database | Neon Postgres, Drizzle ORM and migrations |
| AI | Groq (free tier, OpenAI-compatible API): `openai/gpt-oss-120b` for marking and the agent, `llama-3.3-70b-versatile` for live chat, with automatic fallbacks |
| Voice | Browser Web Speech API: `speechSynthesis` for the examiner and tutors, `SpeechRecognition` for answers (best in Chrome or Edge) |
| Dictionary | Open English WordNet 2026 in Neon (CC BY 4.0), with `pg_trgm` and `fuzzystrmatch` for search and spelling suggestions; Wiktionary via kaikki.org (CC BY-SA) for grammar words |
| Tests | Vitest |

## Setup

```bash
npm install
cp .env.example .env.local                 # then fill in the values
neon env pull -s postgres --file .env.local  # writes DATABASE_URL and DATABASE_URL_UNPOOLED
npm run db:migrate                         # create the tables
npm run db:seed                            # tests, answer keys, vocabulary, grammar
npm run db:import-essays                   # 8,000 band-scored essays from Hugging Face (a few minutes)
npm run db:import-dictionary               # 128,000-word English dictionary (about a minute)
npm run dev
```

Get a free Groq key at https://console.groq.com/keys and set `GROQ_API_KEY` in `.env.local`. Without it, Reading and Listening still work fully; Writing and Speaking get a rough estimate, and the coach uses rule-based analysis.

The folder is linked to the Neon project `ielts-prep` (`ancient-bird-05229942`) in `.neon`.

## Where the content comes from

Real IELTS papers are copyrighted by Cambridge, the British Council and IDP, so this project does not copy them.

- **Tests:** original material written for this project in the exact IELTS format, question types and timings. Answer keys sit in a separate table and are never sent to the browser. `npm test` checks every key: numbering, valid letters, and that gap answers appear in the passage.
- **Band conversion:** the published IELTS raw-score-to-band guides for Listening and Academic Reading (`src/lib/scoring.ts`).
- **Writing and Speaking criteria:** summaries, in our own words, of the public IELTS band descriptors (`src/lib/server/examiner.ts`).
- **Writing calibration:** [chillies/ielts-writing-task2-essays](https://huggingface.co/datasets/chillies/ielts-writing-task2-essays) (CC BY 4.0), 7,900+ Task 2 essays with band scores. Before marking, the AI examiner is shown excerpts at bands 5, 6.5 and 8 to anchor its scale. These scores come from Writing9's scorer, not from official examiners, so they are used only as calibration.

- **Dictionary:** [Open English WordNet](https://en-word.net) 2026 (CC BY 4.0), imported by `scripts/import-dictionary.mts`. WordNet leaves out grammar words (articles, pronouns, prepositions, conjunctions), so those are fetched at lookup time from the English Wiktionary extract at [kaikki.org](https://kaikki.org) (CC BY-SA).

All scores are estimates, as they are on every practice platform.

## How the AI coach agent works

`src/lib/server/coach.ts` runs a tool-calling loop (`aiAgent` in `src/lib/server/ai.ts`):

1. The model receives the student's target band and five tools: `get_profile`, `get_accuracy_breakdown`, `get_recent_mistakes`, `get_criteria_history`, `list_resources`.
2. It calls the tools it needs (up to 8 steps). Each call runs a SQL query on Neon and returns the result.
3. It returns a JSON report: overview, estimated band, weak areas with evidence and fixes, a 7-day plan and recommended links. The report is validated with Zod and saved in `coach_reports`.
4. If AI is unavailable, a rule-based analysis of the same data produces the report.

Every marked Reading and Listening answer is stored in `attempt_items` with its question type and skill tag. This lets the coach say, for example, "Writer's views and NOT GIVEN: 3/9 correct (33%)" rather than giving generic advice.

## Project structure

```
src/
  app/                 pages (tests, results, dashboard, coach, accent, vocabulary, grammar), server actions, API route
  components/          UI, test runners (Objective, Writing, Speaking), accent trainer, vocabulary browser
  content/             original tests, vocabulary and grammar (seed data) and shared types
  db/                  Drizzle schema and Neon connection
  lib/scoring.ts       marking, band conversion and rounding
  lib/speech.ts        browser text-to-speech and speech recognition hooks
  lib/server/          auth, Groq client and agent loop, AI examiner, coach agent
scripts/               migrate, seed, import-essays
tests/                 scoring and content-integrity tests
```

## Adding more tests

Add a `SeedTest` to `src/content/reading.ts`, `listening.ts` or `writing-speaking.ts`, then run `npm test` and `npm run db:seed`. Seeding is idempotent.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm test` | Unit and content tests |
| `npm run typecheck` | TypeScript check |
| `npm run db:generate` | Create a migration after changing `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations (direct Neon connection) |
| `npm run db:seed` | Load tests, vocabulary and grammar |
| `npm run db:import-essays` | Import the Hugging Face essay dataset |
| `npm run db:import-dictionary` | Import the full English dictionary |
