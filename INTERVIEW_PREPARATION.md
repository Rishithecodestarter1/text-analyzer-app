# Interview Preparation — Techmiss3 Text Analyzer & Career Track

For project-specific system walkthroughs and Q&As, see also [docs/INTERVIEW_PREPARATION.md](docs/INTERVIEW_PREPARATION.md) and [JOB_PREPARATION.md](JOB_PREPARATION.md).

## Additional Engineering Questions From Today's Hardening

### Q1. Why did we add a `409 Conflict` check on `POST /api/submissions/:id/retry`?
**Answer:** If a submission is currently `'processing'` (an AI request is already in flight) and a user double-clicks or sends a parallel retry request, firing a second LLM API call wastes quota and risks race conditions writing `analyses`. Returning `409 Conflict` keeps retries idempotent and safe (`backend/src/services/submission.service.js`).

### Q2. Why did ESLint flag `useMemo` and `useEffect` in React 19?
**Answer:** Mutating outer variables inside `useMemo` (`totalWords += words`) violates render purity, which can break under React Concurrent rendering or StrictMode double-invocation. Using `.filter()` and `.reduce()` keeps `useMemo` pure. Similarly, calling `setState` synchronously inside `useEffect` triggers extra cascading renders, so async effects should apply state inside `.then()/.catch()/.finally()` guarded by an `active` cleanup flag.

### Q3. Why add Dockerfiles and GitHub Actions CI even when free cloud tiers like Render and Vercel already build from Git?
**Answer:** CI catches lint, test, and build failures on every push/PR *before* deploying broken code, while Docker + `docker-compose.yml` ensures anyone (or an interviewer) can boot an identical PostgreSQL 16 + Express + Nginx stack anywhere with one command (`docker compose up --build`).
