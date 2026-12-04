# Final Test Report — Techmiss3 Text Analyzer App

## 1. Test Execution Summary

All automated unit, integration, build, and browser end-to-end suites were executed after the final code edit.

| Suite | Command | Environment / Doubles | Result |
|---|---|---|---|
| Backend Unit & API Integration | `cd backend && npm test` | Node 24 (`node:test`), Supertest, in-memory PGlite PostgreSQL, mocked AI responder (`createAIService`) | **11 / 11 Passed (0 Failed)** |
| Frontend Utility Unit Tests | `cd frontend && npm run test:unit` | Node 24 (`node:test`) | **2 / 2 Passed (0 Failed)** |
| Frontend Production Build | `cd frontend && npm run build` | Vite 6.4.6 | **Passed (54 modules, 578ms)** |
| Browser End-to-End & Visual | `cd frontend && npm run test:e2e` | Playwright 1.65.2 + headless Chrome, local Vite (`:5173`), local `e2eServer.js` (`:5000`, PGlite, mocked AI responder) | **1 / 1 Passed (6.8s, 0 console errors, 0 5xx responses)** |

---

## 2. Detailed Scenarios Verified

### A. Word Counting & Validation (`backend/tests/wordCount.test.js`, `frontend/src/utils/wordCount.test.js`)
- Empty, whitespace-only, multiline, and tab-delimited text counting.
- Boundary validation: `149` (rejected), `150` (accepted), `200` (accepted, `Valid • On Target`), `250` (accepted), `251` (rejected).
- Array count enforcement: `9` texts (rejected), `11` texts (rejected), `10` texts (accepted).
- All 10 demo passages in `SAMPLE_TEN_TEXTS` verified within `150–250` words.
- `enforceWordLimit(text, 100)` verified for `<= 100` preservation and `> 100` clean sentence-boundary truncation.

### B. AI Service Safeguards (`backend/tests/ai.service.test.js`)
- Valid `<= 100`-word response returned with provider & model metadata.
- Over-100-word response (`140` words) triggers automatic LLM condensation call and returns condensed output (`78` words).
- Persistent over-100-word response (`155` words) is deterministically capped `<= 100` words in code.
- Empty AI response throws `502 AI_EMPTY_RESPONSE`.
- Timed-out AI call (`AbortError`) throws `504 AI_TIMEOUT`.
- `429` rate limit retries once after backoff and succeeds when retry succeeds; throws `429 AI_RATE_LIMIT` if persistent.

### C. Full HTTP REST API & PostgreSQL Integration (`backend/tests/api.integration.test.js`)
- `GET /api/health` returns `200` and confirms DB connectivity.
- `GET /api-docs.json` returns complete OpenAPI 3.0 spec.
- `POST /api/auth/register` returns `201`, omits `passwordHash`, rejects duplicate emails with `409`.
- `POST /api/auth/login` rejects incorrect passwords with `401`.
- Unauthenticated or malformed JWT requests to protected routes return `401`.
- `POST /api/submissions` rejects invalid count / `149` / `251` words with `400` and exact `position` details.
- Valid submission stores `submission`, 10 `submission_texts`, and `<= 100`-word `analyses` row (`201`).
- Failed AI call marks submission `failed` (`502`) while preserving all 10 texts; `POST /api/submissions/:id/retry` recovers and completes (`200`).
- Cross-user isolation: User B receives `0` rows on `GET /api/submissions` and `403 Forbidden` on User A's `GET /api/submissions/:id`.
- `POST /api/auth/logout` revokes JWT `jti` in `revoked_tokens`; subsequent `GET /api/auth/me` with that token returns `401`.

### D. Browser End-to-End Verification (`frontend/e2e/app.spec.js`)
- Unauthenticated `/dashboard` and `/history` redirect to `/login`.
- Registration creates user and navigates to `/dashboard` with 10 empty text boxes.
- Typing `149` words in Passage 1 displays `149 / 250 words` and `Add at least 1 more word`, and blocks submit with an error alert.
- Loading 10 valid passages updates summary to `10 / 10` valid.
- Submitting generates analysis displayed on `/dashboard` with `<= 100` words badge.
- History lists completed submission; detail view shows analysis and all 10 saved passages.
- Mobile viewport (`375x812`) verified with zero horizontal overflow (`scrollWidth <= clientWidth`).
- Logout redirects to `/login`; re-login restores access to persisted history.
- Swagger UI at `/api-docs` loads cleanly in browser.
- Screenshots captured in `docs/screenshots/`.

---

## 3. Bugs Discovered & Fixed During Testing
1. **PGlite `rowCount` on `SELECT` queries:** `res.affectedRows` was `0` on `SELECT` queries in PGlite, causing duplicate email checks to report `rowCount === 0` and return `500` instead of `409`. Fixed `normalizeResult` in `backend/src/db/pool.js` to prioritize `res.rows.length` when rows are returned and added `23505` unique-violation handling in `auth.service.js`.
2. **Sample passage #8 word count:** Initial sample passage #8 had `149` words (`< 150`). Caught by `wordCount.test.js` and expanded to `161` words.
3. **Browser 404 console error for `/favicon.ico`:** Caught by Playwright console listener. Added inline SVG `<link rel="icon">` in `frontend/index.html` and `204` handler in `backend/src/app.js`.
4. **Dashboard scroll position after submit:** Submitting from the bottom of the 10-card grid left the newly rendered `AnalysisCard` above the viewport. Added automatic `scrollIntoView` in `DashboardPage.jsx`.

---

## 4. Remaining Verification / External Dependencies
- **Live LLM API Call:** Verified via unit/integration mocks (`createAIService`); live Groq/Gemini API execution requires setting `GROQ_API_KEY` or `GEMINI_API_KEY` in `backend/.env` / production environment variables.
- **Cloud Production Deployment:** Deployment configs (`render.yaml`, `frontend/vercel.json`, Neon `DATABASE_URL` support) are ready; live deployment to Neon, Render, and Vercel requires user account authentication and API keys.
