# Portfolio Case Study — Techmiss3 Text Analyzer App

## 1. Project Identity
- **Project Name:** Techmiss3 Text Analyzer App
- **Role:** Full-Stack Developer (Supporting Portfolio Project #1 — AI & PostgreSQL)
- **Status:** Verified Working MVP (CI/Docker added; live deployment pending user cloud authorization)

## 2. Real-World Problem & Solution
- **Problem:** When sending large batches of text to LLMs, prompts alone frequently fail word-count caps, and network timeouts can cause users to lose carefully drafted inputs.
- **Solution:** A full-stack web workspace enforcing exact 10-passage (`150–250` words each) validation across React and Express, transactional PostgreSQL storage prior to AI calls, 3-layer programmatic `<= 100`-word enforcement, and automatic one-click failure recovery.

## 3. Technology Stack
- **Frontend:** React 19, Vite 6, React Router 7, Vanilla CSS (responsive + `:focus-visible`)
- **Backend:** Node.js 24, Express 4, `jsonwebtoken` (with `jti` revocation), `bcryptjs`, Helmet, CORS, Rate Limiting, OpenAPI 3.0 Swagger UI
- **Database:** PostgreSQL (`pg` + SQL migrations + `@electric-sql/pglite` embedded engine)
- **AI Integration:** `groq-sdk` / `@google/genai` with `AbortController` timeouts and HTTP 429 retry
- **Quality & Ops:** ESLint, `node:test`, Supertest, Playwright E2E, Docker + Compose, GitHub Actions CI

## 4. Key Engineering Highlights & Bugs Fixed
1. **3-Layer Output Guarantee:** Prompt target (`75–90` words) + LLM condensation retry + deterministic sentence-boundary truncation (`enforceWordLimit`) + SQL `CHECK (word_count BETWEEN 1 AND 100)`.
2. **Failure Preservation:** Persisting `submissions` (`status = 'processing'`) and 10 `submission_texts` before calling the external AI API allows retrying failed analyses without re-typing ~2,000 words.
3. **Real Bugs Caught by Tests:** Fixed PGlite `rowCount` reporting on `SELECT` queries (`pool.js`), corrected sample passage #8 word count from `149` to `161`, eliminated `/favicon.ico` 404 console noise, and added a `409 Conflict` guard against concurrent duplicate retry requests.

## 5. Screenshots & Verification
- Verified UI screenshots stored in `docs/screenshots/` (`01_login.png` through `06_swagger_docs.png`).
- Automated test suites verified (`node:test` + Supertest + Playwright E2E + Vite build + ESLint).
