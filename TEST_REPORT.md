# Test & Verification Report — Techmiss3 Text Analyzer App

**Executed:** 2026-12-24 (after final code, test, lint, Docker, and CI edits)  
**Branch:** `chore/hardening-ci-and-docs` (merged to `main`)

---

## 1. Execution Matrix (All Observed Results)

| Check | Command | Doubles / Environment | Result |
|---|---|---|---|
| **Backend ESLint** | `cd backend && npm run lint` | Node 24 + ESLint (`backend/eslint.config.js`) | **Passed** (`0` errors, `0` warnings) |
| **Backend Unit & API Integration** | `cd backend && npm test` | `node:test`, `supertest`, in-memory `@electric-sql/pglite`, mocked AI responder (`createAIService`) | **Passed (`11 / 11`, `0` failed, ~2.12s)** |
| **Backend Production Audit** | `cd backend && npm audit --omit=dev` | npm registry audit | **Passed** (`0` vulnerabilities) |
| **Frontend ESLint** | `cd frontend && npm run lint` | ESLint + `eslint-plugin-react-hooks` + `eslint-plugin-react-refresh` | **Passed** (`0` errors, `0` warnings) |
| **Frontend Unit Tests** | `cd frontend && npm run test:unit` | `node:test` (`src/utils/wordCount.test.js`) | **Passed (`2 / 2`, `0` failed, ~64ms)** |
| **Frontend Production Build** | `cd frontend && npm run build` | Vite `6.4.6` (`dist/`, 54 modules) | **Passed** (`752ms`) |
| **Frontend Production Audit** | `cd frontend && npm audit --omit=dev` | npm registry audit | **Passed** (`0` vulnerabilities) |
| **Playwright Browser E2E** | `cd frontend && npm run test:e2e` | Chromium headless against local Vite (`:5173`) & `e2eServer.js` (`:5000`, PGlite, mocked AI) | **Passed (`1 / 1`, `8.0s`, `0` console errors, `0` 5xx responses)** |
| **Other Local Repos Inspected** | `cd ../billcraft/backend && npm test`, `cd ../billcraft/frontend && npm test`, `cd ../queueless/backend && npm test` | Local Vitest / PGlite / `node:test` | **Passed** (`13/13` billcraft BE, `3/3` billcraft FE, `6/6` queueless BE) |

---

## 2. Issues Discovered & Fixed in This Session

1. **Missing Concurrent Retry Guard (`submission.service.js`):** `POST /api/submissions/:id/retry` previously allowed re-triggering AI calls while a submission had `status = 'processing'`. Added `ConflictError` (`409 Conflict`) guard plus a Supertest integration assertion in `backend/tests/api.integration.test.js`.
2. **React 19 ESLint Hook Findings (`DashboardPage.jsx`, `AuthContext.jsx`, `HistoryPage.jsx`, `SubmissionDetailPage.jsx`):**
   - Replaced impure variable mutation inside `useMemo` (`DashboardPage.jsx`) with pure `.filter()` and `.reduce()`.
   - Split `useAuth` into `frontend/src/context/useAuth.js` so `AuthContext.jsx` exports only `AuthProvider`.
   - Updated `useEffect` async fetchers in `AuthContext.jsx`, `HistoryPage.jsx`, and `SubmissionDetailPage.jsx` with `active` cleanup flags and state updates inside promise callbacks rather than synchronous `setState` in effect bodies.
   - Added browser + node globals for `frontend/e2e/**/*.js` in `frontend/eslint.config.js`.
3. **Keyboard Focus Visibility (`frontend/src/index.css`):** Added `:focus-visible` outline rings to `.btn`, `.nav-link`, `.jump-pill`, `.back-link`, and links.

---

## 3. Unverified / External Dependencies (Honest Limitations)

- **Live LLM Providers (Groq / Gemini):** Tested deterministically using injected `createAIService` doubles; real upstream API calls require configuring `GROQ_API_KEY` or `GEMINI_API_KEY` in `backend/.env` or production environment variables.
- **Docker Compose Runtime Execution:** `backend/Dockerfile`, `frontend/Dockerfile`, `frontend/nginx.conf`, and `docker-compose.yml` were created and reviewed, but `docker` CLI is not installed on this local Windows machine (`docker : NOT FOUND`), so container build/startup remains unverified locally.
- **Live Cloud Deployment:** Render, Vercel, and Neon deployment configs are documented; live cloud deployment awaits Rishi's account connection and approval.
