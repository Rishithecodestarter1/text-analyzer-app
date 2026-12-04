# Technical Interview Preparation Guide — Techmiss3 Text Analyzer App

Use these questions and answers to explain your architecture, database design, security decisions, and edge-case handling clearly during your engineering interview.

---

### Q1. Walk me through what happens from the moment a user clicks "Analyze All 10 Texts" to seeing the result.
**Answer:**
1. On the frontend (`DashboardPage.jsx`), React checks `countWords` across all 10 textareas (`150–250` words each) and sends `POST /api/submissions` with the JWT in the `Authorization: Bearer <token>` header.
2. On the backend, `auth.middleware.js` verifies the JWT signature, confirms the token's `jti` is not in `revoked_tokens`, and loads `req.user`.
3. `submission.service.js` runs `validateTextsSubmission` to enforce exactly 10 strings, each 150–250 words.
4. Inside a PostgreSQL transaction (`BEGIN ... COMMIT`), the backend inserts one `submissions` row (`status = 'processing'`) and 10 `submission_texts` rows.
5. `ai.service.js` sends all 10 passages to Groq (`openai/gpt-oss-120b`) or Gemini (`gemini-4-hydrogen`) with a 25s timeout.
6. The backend checks `countWords(analysis)`. If it exceeds 100 words, it performs a condensation call and finally runs `enforceWordLimit(text, 100)` so the saved output is strictly ≤ 100 words.
7. The analysis is inserted into `analyses`, `submissions.status` updates to `'completed'`, and the complete submission object is returned as `201 Created`.

---

### Q2. Why didn't you just put `text_1` through `text_10` as 10 columns in the `submissions` table?
**Answer:**
Putting 10 numbered columns (`text_1`, `text_2`, ..., `text_10`) violates First Normal Form (1NF) and makes ordering, querying, and constraining word counts repetitive. By normalizing into `submissions` (1) → `submission_texts` (N) with a `position` column (`CHECK (position BETWEEN 1 AND 10)`), a `UNIQUE (submission_id, position)` constraint, and `CHECK (word_count BETWEEN 150 AND 250)`, PostgreSQL guarantees both uniqueness and valid word counts at the schema level.

---

### Q3. How do you guarantee the AI analysis never exceeds 100 words?
**Answer:**
LLMs cannot be trusted to obey length prompts 100% of the time. We enforce the 100-word limit at three layers:
1. **Prompt engineering:** Instruct the model to output 75–90 words covering Common Themes, Overall Tone, and Key Takeaways.
2. **Condensation retry:** In `ai.service.js`, if `countWords(rawAnalysis) > 100`, we make a follow-up LLM call asking it to condense the draft below 90 words.
3. **Deterministic backend guard + DB constraint:** `enforceWordLimit(text, 100)` truncates cleanly at a sentence/word boundary so `countWords <= 100` is guaranteed in code, and PostgreSQL's `CHECK (word_count BETWEEN 1 AND 100)` constraint on `analyses` acts as a final safety net.

---

### Q4. How do you keep frontend and backend word counts identical?
**Answer:**
Both `frontend/src/utils/wordCount.js` and `backend/src/utils/wordCount.js` use the exact same algorithm: `text.trim().split(/\s+/).length` (returning `0` if empty). Because both sides treat consecutive spaces, tabs, and newlines identically, a 150-word passage in React is always 150 words on Express.

---

### Q5. How does your app handle AI timeouts, rate limits, or failures without losing the user's 2,000 words of input?
**Answer:**
We persist the `submissions` row (`status = 'processing'`) and all 10 `submission_texts` inside a transaction *before* calling the AI API. In `ai.service.js`, calls use an `AbortController` timeout (`504 AI_TIMEOUT`) and one automatic backoff retry on HTTP `429` rate limits (`429 AI_RATE_LIMIT`). If the AI call still fails, we update `submissions.status = 'failed'` with `error_message` and return `submissionId` in the error JSON. The user can click **Retry AI Analysis** (`POST /api/submissions/:id/retry`) right on the dashboard or history page without re-entering any text.

---

### Q6. How did you implement real logout with stateless JWTs, and how do you prevent users from reading each other's data?
**Answer:**
- **Logout:** Each JWT includes a unique `jti` (UUID). Calling `POST /api/auth/logout` stores `{ jti, expires_at }` in the `revoked_tokens` PostgreSQL table. `auth.middleware.js` rejects any token whose `jti` exists in `revoked_tokens` with `401 Unauthorized`.
- **User Isolation:** `GET /api/submissions` filters `WHERE s.user_id = $1` using `req.user.id` from the verified JWT. `GET /api/submissions/:id` and `POST /api/submissions/:id/retry` verify `row.user_id === req.user.id` and throw `403 Forbidden` if another user attempts to access it.

---

### Q7. How did you test this application locally and end to end?
**Answer:**
We structured testing in three layers:
1. **Unit tests (`node:test`):** Verify `countWords`, `validateTextsSubmission` (boundary counts 149, 150, 200, 250, 251), `enforceWordLimit`, and `ai.service.js` (>100-word condensation, deterministic truncation, empty response, timeout, and 429 retry).
2. **HTTP Integration tests (`Supertest` + embedded PostgreSQL `PGlite`):** Exercise real SQL migrations, `CHECK`/`UNIQUE` constraints, registration, duplicate emails (`409`), wrong password (`401`), logout token revocation (`401`), failed AI preservation + retry, and cross-user `403` isolation.
3. **Browser E2E tests (`Playwright`):** Drive Chromium through registration, 10-box validation, submission, ≤100-word result display, history inspection, logout redirect, re-login persistence, mobile responsiveness, and Swagger `/api-docs`.
