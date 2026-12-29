# Learning Guide — Mastering Our Codebase Step by Step

**Developer:** Rishi Nandan Choudhary  
**Goal:** Understand every important piece of the systems we build so you can explain them in interviews and modify them independently.

---

## Module 1: How Coding Agents & Our Workspace Work (Onboarding)
- **Workspace (`c:\Users\kumar\Documents\Task_tech`):** Your project folder on disk. Every file edit happens here and is tracked by Git.
- **Agent (`AGENTS.md` + `.agents/skills/portfolio-career-engineer/`):** Your automated teammate that reads code, edits files, runs terminal commands, verifies changes in a real browser, and logs progress.
- **Terminal (PowerShell):** Runs local servers (`npm run dev`), database migrations (`npm run migrate`), tests (`npm test`), linters (`npm run lint`), and Git/GitHub CLI commands (`git`, `gh`).
- **Browser Automation (Playwright):** Launches a real headless Chrome browser, clicks buttons, fills forms, checks console errors (`0`), and verifies mobile layouts (`375x812`).
- **Git & GitHub (`gh` CLI authenticated as `Rishithecodestarter1`):** Tracks every change locally via branches/commits and syncs authorized repositories to GitHub.

---

## Module 2: Frontend <-> Backend <-> Database <-> AI Data Flow (`Task_tech`)

**Everyday Analogy:** Think of an exam review desk:
1. **Frontend (`frontend/src/pages/DashboardPage.jsx`):** Checks that all 10 answer sheets have 150–250 words before letting you submit.
2. **Auth Guard (`backend/src/middleware/auth.middleware.js`):** Checks your ID badge (JWT) and ensures it wasn't cancelled (`revoked_tokens`).
3. **Database Transaction (`backend/src/services/submission.service.js`):** Locks your 10 sheets into a filing cabinet (`submissions` + `submission_texts`) *before* calling the external analyst.
4. **AI Service (`backend/src/services/ai.service.js`):** Sends all 10 passages to Groq or Gemini with a 25-second stopwatch (`AbortController`). If the AI writes > 100 words, it asks for condensation and runs `enforceWordLimit(text, 100)` as a hard code guarantee.
5. **Failure Recovery:** If the AI API fails or times out, your 10 passages stay safely saved (`status = 'failed'`), so clicking **Retry AI Analysis** (`POST /api/submissions/:id/retry`) resumes without re-typing!

---

## Module 3: Key Engineering Concepts Learned Today
1. **Why ESLint Caught Real React Bugs:** Running `eslint` in `frontend/` caught an impure mutation inside `useMemo` (`DashboardPage.jsx`) and unsafe async `setState` patterns inside `useEffect` (`AuthContext.jsx`, `HistoryPage.jsx`, `SubmissionDetailPage.jsx`).
2. **Concurrency Guard on Retries (`409 Conflict`):** In `submission.service.js`, checking `if (existing.status === 'processing')` before calling the AI prevents double-clicks or parallel API calls from firing two expensive LLM requests for the same submission.
3. **Shared Validation Invariant:** `frontend/src/utils/wordCount.js` and `backend/src/utils/wordCount.js` use identical `text.trim().split(/\s+/).length` logic so the browser and server never disagree on word counts.
4. **Why PostgreSQL + `CHECK` Constraints:** Even if someone skips React and hits Express with `curl`, PostgreSQL (`001_initial_schema.sql`) enforces `word_count BETWEEN 150 AND 250` on texts and `word_count BETWEEN 1 AND 100` on analyses.
5. **Gemini Interactions API & Stateful Chaining (`2026-12-29`):** Instead of re-sending all 2,000 words on every follow-up question, `@google/genai` (`ai.interactions.create`) returns an `interaction.id` saved in `submissions.gemini_interaction_id`. Passing `previous_interaction_id` lets Gemini remember the 10 passages server-side, while `submission_followups` in PostgreSQL persists every Q&A turn and lets our backend automatically re-seed context if a Free-tier interaction expires after 24 hours.

---

## Module 4: Upcoming Flagship Concepts (`BillCraft`, Weeks 2–6)
As we progress through `BillCraft`, this guide will expand with concrete code walkthroughs for:
- Integer-paise GST math (`CGST + SGST` vs `IGST`) without floating-point drift
- Workspace multi-tenant RBAC (`owner`, `accountant`, `viewer`)
- Atomic sequential invoice numbering (`SELECT ... FOR UPDATE`)
- Idempotent payment recording (`Idempotency-Key`)
