# Product Requirements Document (PRD) — Techmiss3 Text Analyzer App

## 1. Problem Statement
Users reviewing multiple long-form excerpts (articles, essays, reports, or interview notes) often struggle to extract high-level commonalities quickly while ensuring consistent input size and strictly bounded summaries from Large Language Models (LLMs), which frequently exceed word limits when instructed by prompt alone.

## 2. Target Users
- **Authenticated User:** Registers/logs in, writes or loads 10 passages (`150–250` words each), submits them for combined synthesis, retries failed AI runs without losing text, and reviews personal analysis history.

## 3. Core Functional Requirements
1. **Authentication & Session Security:**
   - User registration (`name`, `email`, `password` >= 8 chars), login, and logout.
   - Server-side JWT revocation on logout (`revoked_tokens`) and per-user data isolation.
2. **10-Passage Workspace:**
   - Exactly `10` text inputs with live word counts, target guidance (`~200` words), boundary enforcement (`150–250` words), and quick-jump indicators.
3. **Combined AI Synthesis (≤ 100 Words):**
   - Synthesizes all 10 passages together covering **Common Themes**, **Overall Tone**, and **Key Takeaways**.
   - Guarantees output `1 <= wordCount <= 100` in backend application code and SQL schema constraints.
4. **Resilience & History:**
   - Preserves all 10 validated texts in PostgreSQL if the upstream LLM times out or fails (`status = 'failed'`), supporting one-click retry (`POST /api/submissions/:id/retry`).
   - Persists submission history per user (`GET /api/submissions`, `GET /api/submissions/:id`).
5. **Stateful Gemini Follow-Up Q&A:**
   - Allows authenticated owners of a completed submission to ask follow-up questions (`3–500` chars) grounded in their 10 passages via the Gemini Interactions API (`previous_interaction_id` chaining + PostgreSQL persistence).

## 4. Non-Goals (Current Scope)
- Multi-user team sharing or public anonymous submissions.
- File upload parsing (`.pdf`/`.docx`) or multi-language translation.

## 5. Acceptance Criteria
- Unauthenticated routes redirect to `/login`; protected APIs return `401`.
- Cross-user submission reads/retries return `403`.
- Passing automated unit, Supertest integration, ESLint, Vite production build, and Playwright E2E checks.
