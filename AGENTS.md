# AGENTS.md — Teachlora AI Prompt Generator Ultimate 2027

Engineering conventions, safety invariants, and verification workflow for contributors and coding agents working in this repository.

## Architecture Overview

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS v4 (`src/`)
- **Server**: Express full-stack entry point (`server.ts`) mounting Vite dev middleware in development and static `dist/` in production, serving `/api/providers/*` server-side routes.
- **Deterministic Prompt Engine**: `src/engine/promptEngine.ts` (zero paid API dependencies; pure TypeScript).
- **Duplicate Detector**: `src/engine/duplicateDetector.ts` (FNV-1a fingerprinting + Jaccard token similarity).
- **Batch CSV Processor**: `src/engine/csvBatch.ts` (RFC-4180 parser + Zod validation).
- **500-Template Catalog**: `src/data/templateCatalog.ts` (deterministic generation of 200 diagrams, 50 quizzes, 50 games, 150 activities, 50 assessments).
- **Localization**: `src/i18n/translations.ts` (English, French, and Arabic with full RTL layout support).

## Mandatory Safety & Quality Invariants

1. **No Secret Keys in Client Bundles**: Never expose `GEMINI_API_KEY`, `OPENAI_API_KEY`, `OMNIROUTE_API_KEY`, or database service keys in browser code or UI input fields. Keep all credentials strictly in server-side `process.env`.
2. **MOCK Mode by Default**: Never activate paid services or execute live external AI calls without explicit user confirmation (`userApprovedCost: true`).
3. **Never Fabricate AI Generation**: When a provider is unconfigured or in external-tool mode (e.g., Ideogram, Canva, Midjourney), present Copy Prompt + direct external website links instead of simulated outputs.
4. **Student vs. Teacher Separation**: Whenever `includeAnswerKey` is enabled, generated prompts and checklists must explicitly separate student-facing pages from teacher answer keys.
5. **Pedagogical & Scientific Review Gate**: Preserve pre-publication scientific and pedagogical review notices across the Generator Workspace, Template Inspector, and Projects views.
6. **Input Validation & SSRF Protection**: Validate all user inputs and imported JSON/CSV files with Zod (`src/types/teachlora.ts`). Validate any custom HTTPS router URL in `server.ts` to block loopback and private network ranges.
7. **Dark Mode & RTL Integrity**: Keep `@custom-variant dark (&:where(.dark, .dark *));` in `src/index.css` and use logical Tailwind spacing (`ps-`, `pe-`, `ms-`, `me-`, `text-start`, `border-e`) so Arabic RTL layouts remain aligned.

## Verification Commands

```bash
# TypeScript static verification
npm run lint

# Automated unit & integration tests (prompt engine, 500 catalog, CSV batch, i18n)
npm test

# Production bundle verification
npm run build
```
