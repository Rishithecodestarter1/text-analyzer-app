# Technical Audit — Projects, GitHub & Portfolio

**Audit Date:** 2026-12-24  
**Scope:** Primary active workspace (`c:\Users\kumar\Documents\Task_tech`) plus authorized local & GitHub repositories (`BillCraft`, `QueueLess`, `rishi-vanilla-portfolio`, `InternShala-Youtube-Project`, `Shoppyglobe`, `junior-developer-training-coach`, `ev-charging-booking`, `career-guidance-app`, `Intervue_QA_Task`, `job-ready-dev-projects`, and legacy/stub repos).  
**Status Scale:** `Excellent` · `Good` · `Needs improvement` · `Incomplete` · `Not implemented` · `Unable to verify`

---

## 1. Executive Scorecard

| Audit Domain | `Task_tech` (Active Workspace) | `BillCraft` (Flagship Candidate) | `QueueLess` (Paused Candidate) | `rishi-vanilla-portfolio` (Portfolio) | Other GitHub Repos (Combined) |
|---|---|---|---|---|---|
| **Frontend** | **Good** | **Incomplete** (Week 1 shell) | **Incomplete** (Week 1 shell) | **Good** | **Needs improvement** |
| **Backend** | **Good** | **Incomplete** (Week 1 foundation) | **Incomplete** (Health/smoke only) | N/A (Static site) | **Needs improvement** |
| **Database** | **Excellent** | **Good** (Schema ready, auth/core pending) | **Not implemented** (Mongo planned) | N/A | **Needs improvement** |
| **Engineering** | **Needs improvement** (missing TS, lint, CI, Docker) | **Good** (TS, Vitest, CI active) | **Incomplete** | **Good** | **Needs improvement** |
| **GitHub** | **Incomplete** (no remote, no CI, no PR workflow) | **Good** (private repo, CI, clean commits) | **Not implemented** (local only) | **Good** (Pages live, clean commits) | **Needs improvement** (stubs, empty repos, 1 `.env` leak) |
| **Portfolio** | **Needs improvement** (not yet deployed or linked) | **Incomplete** (in Week 1 of 6) | **Incomplete** | **Needs improvement** (0 live app demos) | **Needs improvement** |

---

## 2. Detailed Audit: `Task_tech` (`Techmiss3 Text Analyzer App`)

### A. Frontend — **Good**
- **Application Structure:** Clean separation under `frontend/src/` (`api/`, `components/`, `context/`, `pages/`, `utils/`).
- **React Implementation & Components:** Functional components with hooks (`useState`, `useMemo`, `useEffect`, `useCallback`, `useRef`); well-scoped components (`TextBoxCard`, `AnalysisCard`, `Layout`, `ProtectedRoute`).
- **State Management & Routing:** React Context (`AuthContext`) + React Router 7 protected routes. Works cleanly for this scope; lacks Redux Toolkit (used in `BillCraft`/`Shoppyglobe`).
- **Responsive Design & Accessibility:** Verified `375x812` zero horizontal overflow in Playwright; uses `<label>`, `role="alert"`, `role="status"`, `aria-labelledby`. **Gap:** `.btn`, `.nav-link`, and `.jump-pill` lack explicit `:focus-visible` outlines in `frontend/src/index.css`.
- **Loading & Error States:** Explicit spinners, disabled buttons during submission/retry, per-card validation messages, inline error/success banners, zero `alert()` calls.

### B. Backend — **Good**
- **API Architecture, Controllers & Routes:** Layered `routes -> controllers -> services -> db/pool` (`auth`, `submissions`, `health`). OpenAPI 3.0 served at `/api-docs` and `/api-docs.json`.
- **Validation & Business Logic:** Canonical `countWords` and `validateTextsSubmission` reject invalid arrays and out-of-range passages (`<150` or `>250` words) with field-level `position` details. 3-layer `<=100`-word AI output enforcement (prompt, condensation retry, deterministic `enforceWordLimit`).
- **Authentication & Authorization:** `bcryptjs` (12 rounds), signed JWT with `jti` stored in `revoked_tokens` on logout, `req.user.id` query scoping and explicit `403 Forbidden` cross-user check.
- **Error Handling & Security:** Centralized `errorHandler`, Helmet, origin-checked CORS, `express-rate-limit` (30/15m auth, 12/1m submissions). **Gaps:** `retryFailedSubmission` does not block retrying a record currently in `'processing'` state; no ESLint/static checks; live Groq/Gemini API call was **Unable to verify** locally without an active API key (verified via `createAIService` mocks).

### C. Database — **Excellent**
- **Schema & Relationships:** Normalized 3NF PostgreSQL tables (`users`, `revoked_tokens`, `submissions`, `submission_texts`, `analyses`) with UUID PKs and `ON DELETE CASCADE`.
- **Validation & Indexing:** DB-level `CHECK` constraints (`position BETWEEN 1 AND 10`, `word_count BETWEEN 150 AND 250`, `word_count BETWEEN 1 AND 100`), `UNIQUE (submission_id, position)`, `UNIQUE (submission_id)` on `analyses`, and targeted indexes (`idx_submissions_user_created`, `idx_submission_texts_submission_id`, `idx_revoked_tokens_jti`).
- **Migrations & Transactions:** Idempotent SQL migration runner (`backend/migrations/run.js`) wrapped in transactions; `createSubmission` atomically persists all 10 texts before AI invocation; PGlite fallback enables zero-setup local/CI testing.
- **Security Note:** `createPgPool` sets `ssl: { rejectUnauthorized: false }` when SSL is detected — acceptable for managed free tiers with explicit config, worth documenting and making configurable via env var.

### D. Engineering — **Needs improvement**
- **Type Safety:** Written in plain JavaScript (`.js`/`.jsx`) rather than TypeScript (`tsc --noEmit` not used).
- **Testing:** **Good** — `11/11` backend tests (`node:test` + `supertest`), `2/2` frontend unit tests, `1/1` Playwright E2E test, and Vite build all pass cleanly on `2026-12-24`; `npm audit --omit=dev` shows `0` vulnerabilities.
- **CI/CD & Containers:** **Not implemented** — no `.github/workflows/ci.yml`, no ESLint script, no `Dockerfile` or `docker-compose.yml`.
- **Documentation & Deployment Readiness:** Has `README.md`, `render.yaml`, `frontend/vercel.json`, `.env.example`, and `docs/*`, but lacks root `PRD.md`, `API.md`, `DATABASE.md`, `SECURITY.md`, `TESTING.md`, `DEPLOYMENT.md`, `PORTFOLIO_CASE_STUDY.md`, and live deployment URLs.

### E. GitHub (for `Task_tech`) — **Incomplete**
- 4 clean local commits on `main` (`c020583` through `4c627e1`), clean working tree before this session.
- **Gap:** No `origin` remote configured on GitHub yet; no branch/PR workflow or Actions CI yet.

---

## 3. Audit of `BillCraft`, `QueueLess`, `rishi-vanilla-portfolio` & Other Repos

### `BillCraft` (`Rishithecodestarter1/billcraft`)
- **Frontend:** **Incomplete** (Week 1 shell + GST preview working, 3 RTL tests pass).
- **Backend:** **Incomplete** (Week 1 Express TS + Zod + `domain/money.ts` + `/api/health` + `/api/domain/preview-tax`, 13 Vitest/Supertest tests pass; auth/invoices/payments scheduled for Weeks 2–5).
- **Database:** **Good** (Normalized `001_initial_schema.sql` with integer paise, workspace RBAC, invoice counters, idempotency table; migrations pass in PGlite).
- **Engineering & GitHub:** **Good** (Strict TypeScript, `.github/workflows/ci.yml`, Conventional Commits, comprehensive PRD/Architecture/DB/API/Security specs, private repo).

### `QueueLess` (`C:\Users\kumar\Documents\All_Docs_Projects\queueless`)
- **Overall:** **Incomplete** (Week 1 skeleton only: 6 backend smoke tests pass, frontend Vite build passes; MongoDB, auth, booking, Socket.IO, GitHub remote, and CI **Not implemented**).

### `rishi-vanilla-portfolio` (`Rishithecodestarter1/rishi-vanilla-portfolio`)
- **Frontend & Accessibility:** **Good** (Semantic HTML, light/dark theme persistence, category filtering, search, verified live GitHub Pages HTTP 200).
- **Portfolio Content:** **Needs improvement** — zero coding projects currently have live deployed demo URLs (`liveDemo: ""`); displays a "Planned" card (`BhashaSub`); lacks `Techmiss3 Text Analyzer` and `BillCraft`; GitHub profile (`Rishithecodestarter1`) lacks `bio`, `blog` (portfolio link), profile README, and pinned project strategy.

### Supporting & Legacy GitHub Repositories
- **`InternShala-Youtube-Project`:** Backend/Frontend **Good** (16 seeded videos, auth, CRUD, runtime check script), Engineering **Needs improvement** (0 automated unit/integration tests, no CI, no live demo).
- **`Shoppyglobe`:** Local directory **Needs improvement** (duplicate nested `shoppyglobe-backend/shoppyglobe-backend/` and leftover `work/*.txt` logs; GitHub repo missing frontend, automated tests, and CI).
- **`junior-developer-training-coach`:** Working MERN MVP, Engineering **Needs improvement** (0 automated tests, no CI, no live demo).
- **`job-ready-dev-projects` (Private):** **Critical Security Finding** — `.env` is committed directly in repo root and `.gitignore` omits `.env`! Must purge/rotate any credentials inside it and scrub/archive the repo.
- **Empty / Stub Public Repos (`ebus-management-system`, `MY_Projects`, `local-projects`, `My_new_repo`, `Internship_Projects`, `upgrad-eshop`, `career_guidance`, `ev-recharge-bunk`):** Hurt recruiter profile quality — should be archived, cleaned, or set private after Rishi's confirmation.

---

## 4. Prioritized Implementation Plan

1. **Standardize Engineering Workflow (Immediate — `Task_tech`):** Create reusable `.agents/skills/portfolio-career-engineer/` + `AGENTS.md`, `INDIA_JOB_MARKET_RESEARCH.md`, `CAREER_ROADMAP.md`, and session tracking logs.
2. **Harden & Containerize `Task_tech` (Immediate Safe Actions):**
   - Fix `retryFailedSubmission` concurrent `'processing'` guard + add regression test.
   - Add `:focus-visible` keyboard focus rings in `frontend/src/index.css`.
   - Add ESLint config + `npm run lint` scripts for backend & frontend.
   - Add `backend/Dockerfile`, `frontend/Dockerfile`, `docker-compose.yml`, `.dockerignore`.
   - Add `.github/workflows/ci.yml` running lint, backend tests, frontend unit tests, build, and Playwright E2E.
   - Add complete project docs (`PRD.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, `SECURITY.md`, `TESTING.md`, `DEPLOYMENT.md`, `PORTFOLIO_CASE_STUDY.md`, `LEARNING_GUIDE.md`, `INDEPENDENT_CODING_EXERCISES.md`, `JOB_PREPARATION.md`, `INTERVIEW_PROGRESS.md`).
   - Re-run all tests, verify zero regressions, and commit on a clean branch/commit workflow.
3. **Authorize Deployment & GitHub Cleanup (With Rishi's Approval):**
   - Confirm pushing `Task_tech` to GitHub (private first or public) and deploying `Task_tech` live to Neon + Render + Vercel.
   - Confirm pausing `QueueLess`, continuing 6-week Flagship `BillCraft` from Week 2, fixing `job-ready-dev-projects` `.env` exposure, archiving empty GitHub repos, and updating `Rishithecodestarter1` GitHub profile + `rishi-vanilla-portfolio`.
