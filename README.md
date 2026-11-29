# Teachlora AI Prompt Generator Ultimate 2027

A production-ready educational prompt engineering studio built for teachers, educational publishers, students, homeschooling families, and digital product creators.

Constructs complete, publication-grade educational resource prompts locally at **$0.00 API cost** using a deterministic TypeScript template engine, with optional server-side AI provider adapters and a 500-template science & STEM catalog.

---

## Key Capabilities

- **15 Core Modules**: Scientific Visual Diagrams, Sketchnotes, Mind Maps, Doodle Notes, Educational Infographics, Worksheets, Flashcards, Quizzes, Science Games, STEM Activities, Assessments, Educational Posters, Interactive Books, Batch CSV Production, and Custom Template Builder.
- **16 Configurable Pedagogical & Visual Fields**: Subject, Topic, Resource Type, Curriculum Standard, Grade Level, Student Age, Content Language, 9 Visual Styles, 7 Color Palettes, Page Dimensions & Orientation, Explanation Complexity, Learning Objectives, Page Count, Teacher Guide, Separate Teacher Answer Key, Branding, Export Format, and Additional Instructions.
- **500-Template Educational Catalog**:
  - 200 Scientific Visual Diagrams (`TL-DIAG-001` – `TL-DIAG-200`)
  - 150 Science & STEM Activities (`TL-ACT-001` – `TL-ACT-150`)
  - 50 Science Quizzes (`TL-QUIZ-001` – `TL-QUIZ-050`)
  - 50 Educational Science Games (`TL-GAME-001` – `TL-GAME-050`)
  - 50 Science Assessments (`TL-ASMT-001` – `TL-ASMT-050`)
- **Multilingual & Full RTL Support**: English (`en`), French (`fr`), and Arabic (`ar` with automatic `dir="rtl"` mirrored layout).
- **Zero-Cost Development Mode (`MOCK` Default · `$0` Initial Monthly Budget)**: Persists favorites, history, projects, custom templates, template edits, and usage logs in `localStorage`. All external API keys are optional in `MOCK` mode and missing keys never block startup. Runs smoothly on **Windows 10 with 8 GB RAM** with zero Docker containers.
- **Explicit Connection Statuses (`MOCK` · `GEMINI` · `HYBRID`)**: Real zero-token server verification (`/api/providers/test`) with zero fabricated connection successes, strict Gemini free-tier RPM/RPD quota enforcement (`10 req/min`, `50 req/day`), automatic paid-provider blocking while monthly budget is `$0`, and an explicit Supabase Auth + verified RLS gate before Commercial Multi-Tenant Production.
- **Quality & Safety Guardrails**:
  - Zod input validation on both client and server
  - Strict separation between Student Pages and Teacher Answer Keys
  - Mandatory Scientific & Pedagogical Review checklists before commercial publishing
  - Duplicate detection via FNV-1a fingerprinting and token similarity
  - Explicit user approval confirmation before executing any external API call

---

## Local Setup (Windows 10 / macOS / Linux — 8 GB RAM Friendly)

### Prerequisites

- Node.js 20+ (LTS recommended)
- npm 10+

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment (Optional)

Copy `.env.example` to `.env`. For Zero-Cost Development Mode (`MOCK`), **no API keys are required**.

```bash
cp .env.example .env
```

Optional server-side variables (never exposed to the browser):

- `TEACHLORA_PROVIDER_MODE="mock"` (`mock` by default; also supports `gemini` and `hybrid`)
- `TEACHLORA_MONTHLY_BUDGET_USD="0"` (`0` by default — blocks paid providers automatically)
- `GEMINI_API_KEY` (optional, uses `@google/genai` server-side adapter with free-tier quota enforcement)
- `OPENAI_API_KEY` (optional paid adapter, blocked while monthly budget is `$0`)
- `OMNIROUTE_API_KEY` & `OMNIROUTE_BASE_URL` (optional public HTTPS router)
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `TEACHLORA_SUPABASE_RLS_VERIFIED` (optional locally; required before Commercial Multi-Tenant Production)

### 3. Run in Development Mode

```bash
npm run dev
```

Open `http://localhost:3000`.

### 4. Run Automated Tests & Typecheck

```bash
npm run lint
npm test
```

### 5. Production Build & Start

```bash
npm run build
NODE_ENV=production npm run start
```

---

## Cloud Integration Phase (Optional Incremental Upgrade)

When ready to scale beyond a single browser (`localStorage`) to multi-user schools or publishing teams:

1. Create a free-tier Supabase project (Auth + PostgreSQL + Private Storage).
2. Open **Provider Settings -> Cloud Integration Blueprint** in Teachlora and download `teachlora-supabase-rls-schema.sql`.
3. Apply the SQL schema in Supabase to enable strict tenant isolation via PostgreSQL Row-Level Security (`auth.uid() = user_id`).
4. Store student worksheets and teacher answer keys in separate private storage paths.
5. Configure `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in server environment variables.
