# Daily Progress Log

## 2026-12-24 — Onboarding, Audit, Market Research & `Task_tech` Hardening
- **Tools & Workspace Verified:** Node `v24.15.0`, npm, Git (`main`), `gh` CLI authenticated as `Rishithecodestarter1`, Playwright + Chromium. (`docker` CLI not installed locally.)
- **Projects Inspected:** `Task_tech` (active), `billcraft`, `queueless`, `rishi-vanilla-portfolio`, `Shoppyglobe`, and 21 GitHub repositories.
- **Documents Created:** `PROJECT_INVENTORY.md`, `TECHNICAL_AUDIT.md`, `INDIA_JOB_MARKET_RESEARCH.md`, `CAREER_ROADMAP.md`, `AGENTS.md`, `.agents/skills/portfolio-career-engineer/` (SKILL + 10 references), `PRD.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, `SECURITY.md`, `TESTING.md`, `DEPLOYMENT.md`, `PORTFOLIO_CASE_STUDY.md`, `CONTRIBUTING.md`, `LEARNING_GUIDE.md`, `INDEPENDENT_CODING_EXERCISES.md`, `JOB_PREPARATION.md`, `INTERVIEW_PROGRESS.md`, `PROJECT_STATE.md`, `TASK_TRACKER.md`, `NEXT_STEPS.md`, `TECHNICAL_DECISIONS.md`.
- **Code & Ops Improvements Executed (`Task_tech`):**
  - Added `409 Conflict` guard in `submission.service.js` preventing concurrent duplicate retries on `'processing'` submissions + Supertest regression test.
  - Added configurable `DATABASE_SSL_REJECT_UNAUTHORIZED` in `env.js` and `pool.js`.
  - Added `:focus-visible` outlines in `frontend/src/index.css`.
  - Added ESLint configs (`backend/eslint.config.js`, `frontend/eslint.config.js`), fixed impure `useMemo` mutation in `DashboardPage.jsx`, split `useAuth.js` from `AuthContext.jsx`, and refactored `useEffect` async fetchers in `AuthContext.jsx`, `HistoryPage.jsx`, and `SubmissionDetailPage.jsx`.
  - Added Dockerfiles, `nginx.conf`, `docker-compose.yml`, `.dockerignore`, and `.github/workflows/ci.yml`.
- **Verification Executed:** Backend lint (`0` errors), backend unit+integration (`11/11` passed), backend audit (`0` vulnerabilities), frontend lint (`0` errors/warnings), frontend unit (`2/2` passed), Vite build (`752ms`), frontend audit (`0` vulnerabilities), Playwright E2E (`1/1` passed, `0` console errors, `0` 5xx responses). Branch `chore/hardening-ci-and-docs` committed cleanly and merged to `main`.

## 2026-12-27 — GitHub Publishing, Account Cleanup, Portfolio Upgrade & `BillCraft` Week 2 Auth
- **`Task_tech` GitHub & CI:** Published `https://github.com/Rishithecodestarter1/text-analyzer-app`; GitHub Actions run `52129740903` passed across Backend Lint & Tests, Frontend Lint/Unit/Build, and Playwright E2E (`1m 4s`).
- **GitHub Hygiene:** Created `Rishithecodestarter1/Rishithecodestarter1` Profile README; hid & archived 10 empty/stub/duplicate repos (`ebus-management-system`, `MY_Projects`, `local-projects`, `My_new_repo`, `Internship_Projects`, `career_guidance`, `ev-recharge-bunk`, `upgrad-eshop`, `Scoreboard`, `To---Do-New`); scrubbed `.env` from all 59 commits of `job-ready-dev-projects` and archived it; added descriptions/topics to all active public repos. Note: `gh` CLI token lacked `user` scope for editing profile `bio`/`blog` via API.
- **Portfolio Upgrade (`rishi-vanilla-portfolio`):** Added `Techmiss3 Text Analyzer App` and `BillCraft`, removed `BhashaSub` planned card, updated skill cards (`PostgreSQL`, `Playwright E2E`, `Docker & CI`, `TypeScript`), verified in real Chromium (`0` console errors, `0` >=400 requests, `375x812` zero overflow), and pushed to `origin main`.
- **`BillCraft` Week 2 Auth:** Implemented backend auth (`auth.service.ts`, `auth.middleware.ts`, `rateLimit.middleware.ts`, `auth.controller.ts`, `auth.routes.ts`) and frontend auth (`authSlice.ts`, `ProtectedRoute.tsx`, `AppShell.tsx`, `LoginPage.tsx`, `RegisterPage.tsx`, `OverviewPage.tsx`, `App.tsx`). Verified `tsc` (`0` errors), 14 backend tests, 6 frontend RTL tests, builds, `0` prod `npm audit` vulnerabilities, and full browser flow (`0` console errors, `0` HTTP `>=400`, `375x812` zero overflow).
- **Cloud Deploy Check:** Confirmed no local Vercel, Render, or Neon CLI auth sessions exist yet (`~/.vercel`, `~/.render`, `~/.config/neonctl` absent). Live deployment awaits Rishi's account login and LLM API key.

## 2026-12-29 — `Task_tech` Gemini Interactions API Upgrade & Stateful Follow-Up Q&A
- **SDK & API Modernization:** Upgraded `@google/genai` in `backend/package.json` from `^1.0.0` (`1.52.0`) to `^3.12.0` (`3.12.0`), updated default `GEMINI_MODEL` to the documented GA model `gemini-3.5-flash-lite` (replacing `gemini-helium` after verifying official Gemini API Models documentation), and migrated Gemini synthesis in `backend/src/services/ai.service.js` from `models.generateContent` to `interactions.create` with `resolveGeminiThinkingLevel`.
- **New Feature Built:** Added **Stateful Gemini Follow-Up Q&A** on completed 10-passage submissions:
  - Database migration `backend/migrations/002_submission_followups.sql` (`submissions.gemini_interaction_id`, `submission_followups` table).
  - Backend endpoint `POST /api/submissions/:id/followups` (`submission.service.js`, `submission.controller.js`, `submission.routes.js`, `openapi.js`), chaining `previous_interaction_id` and auto re-seeding from PostgreSQL if Free-tier interactions expire after 24h.
  - Shared `validateFollowUpQuestion` (`3–500` chars) in `backend/src/utils/wordCount.js` and `frontend/src/utils/wordCount.js`.
  - Frontend `FollowUpPanel.jsx` integrated into `DashboardPage.jsx`, `SubmissionDetailPage.jsx`, `HistoryPage.jsx` (`followupCount` badge), and `index.css`.
- **Verification Executed (Mocked AI Doubles, Real PGlite + Browser):** Backend lint (`0` errors), backend unit+integration (`17/17` passed, `2.58s`), backend prod audit (`0` vulnerabilities), frontend lint (`0` errors), frontend unit (`3/3` passed, `81ms`), Vite build (`803ms`), frontend prod audit (`0` vulnerabilities), Playwright E2E (`1/1` passed in `8.5s`, `0` console errors, `0` 5xx responses, `375x812` zero overflow).

## 2026-12-29 (Session 2) — Self-Audit Fixes, `rishi-vanilla-portfolio` Polish & `BillCraft` Week 4
- **Audit & Corrections Found & Fixed:**
  - Verified `@google/genai@^3.12.0` request options (`{ timeout_ms, signal }`) and `interaction.output_text` against bundled `.d.ts` and runtime `.mjs`; replaced undocumented `gemini-helium` default with official GA `gemini-3.5-flash-lite` across `.env.example`, `env.js`, `openapi.js`, and tests; updated `resolveGeminiThinkingLevel` for `gemini-3.5-flash-lite` / `gemini-3.6-flash` vs `gemini-3.8-flash` / `gemini-4-*`.
  - Committed and pushed all `Task_tech` Gemini Interactions API changes (`94d90b8`, `7486b19`) that were previously left uncommitted on `main`.
  - Fixed stale `rishi-vanilla-portfolio/README.md`, tightened wrapping mobile `.availability-pill` (`33.9px`) and desktop `.photo-caption` (`19.8px`), and updated featured cards for `text-analyzer-app` and `BillCraft`.
- **`BillCraft` Week 4 Implemented & Merged (`a5b6466`):**
  - Backend: `fiscalYear.ts` (`FYxx-yy` + padded formatter), `invoices.service.ts` (draft CRUD, server GST recomputation, `409` post-issue freeze, concurrent `FOR UPDATE` + `invoice_counters` issuance, `Idempotency-Key` payment deduplication/conflict checks, Owner voiding, `invoice_events`, unauthenticated public share portal, dashboard summary), `invoices.controller.ts`, `invoices.routes.ts`, OpenAPI `v0.4.0`.
  - Frontend: `utils/money.ts`, `utils/invoiceLabels.ts`, `invoicesSlice.ts`, `InvoicesPage.tsx`, `InvoiceDetailPage.tsx`, `PublicInvoicePage.tsx` (with print CSS), `OverviewPage.tsx` KPI strip, `AppShell.tsx` nav link.
  - Verified (`BillCraft` `feat/invoicing-payments` -> `main`): Backend `tsc` (`0` errors), `19/19` Vitest specs, backend build & `0` prod audit vulns; frontend `tsc` (`0` errors), `13/13` RTL specs, Vite build (`67` modules, `1.25s`), `0` prod audit vulns; Playwright E2E (`1 passed` in `7.3s`, `0` console/page/HTTP errors, `375x812` mobile zero overflow).

## 2026-12-31 — Persistent Engineering Agent, Daily Automation & Week 5 Deployment Prep
- **Audit & Fixes:** Caught and fixed `Task_tech/render.yaml` still listing legacy `gemini-4-hydrogen` (updated to `gemini-3.5-flash-lite`); caught and fixed missing `trust proxy`, `frontend/vercel.json`, `migrate:prod` compiled script, `DATABASE_SSL_REJECT_UNAUTHORIZED` toggle, and public portal rate limiter in `BillCraft`.
- **Agent & Scheduled Automation:** Created global Antigravity plugin `career-engineering-team` (`rishi-career-engineer` agent, `end-to-end-career-workflow` skill, always-on `rules/AGENTS.md`) and `Daily Career Engineer` daily 9:00 AM IST automation (`CRON_TZ=Asia/Kolkata 0 9 * * *`, continuing thread).
- **Verified Checks Run During Test Execution:** `Task_tech` (`17/17` BE, `3/3` FE, ESLint `0`, Vite `856ms`) and `BillCraft` (`20/20` BE `2.80s`, `13/13` FE `1.71s`, Vite `1.07s`, Playwright E2E `6.9s`).
