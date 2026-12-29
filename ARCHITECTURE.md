# System Architecture — Techmiss3 Text Analyzer App

## 1. High-Level Architecture

```mermaid
flowchart LR
    U["Browser (React 19 + Vite)"] -->|"HTTPS / JSON + Bearer JWT"| API["Express 4 REST API"]
    API -->|"Routes -> Controllers -> Services"| DB[("PostgreSQL / Embedded PGlite")]
    API -->|"Prompt + 10 Passages (AbortController)"| LLM["Groq SDK / Google GenAI SDK"]
    API -->|"/api-docs"| SWAGGER["OpenAPI 3.0 Swagger UI"]
```

## 2. Layered Backend Structure (`backend/src/`)
1. **`routes/`** (`auth.routes.js`, `submission.routes.js`, `health.routes.js`): Express routers, auth middleware attachment, and route-specific rate limiters.
2. **`controllers/`** (`auth.controller.js`, `submission.controller.js`): Parses HTTP request bodies/params, calls service layer, returns `{ success: true, data }`, delegates exceptions via `next(err)`.
3. **`services/`**:
   - `auth.service.js`: Password hashing (`bcryptjs` 12 rounds), JWT signing with `jti`, token revocation (`revoked_tokens`).
   - `submission.service.js`: Transactional creation (`submissions` + 10 `submission_texts`), AI invocation, failure preservation (`status = 'failed'`), concurrency-guarded retry, stateful Gemini follow-up persistence (`submission_followups`), and ownership checks (`403`).
   - `ai.service.js`: Multi-provider abstraction (`groq-sdk` / `@google/genai` Interactions API with `gemini-3.5-flash-lite`), `previous_interaction_id` multi-turn follow-up chaining with automatic PostgreSQL context re-seeding, `AbortController` timeout (`504`), HTTP `429` retry with backoff, condensation retry, and deterministic `enforceWordLimit(text, 100)`.
4. **`utils/wordCount.js`**: Pure canonical word-counting and boundary rules shared identically with `frontend/src/utils/wordCount.js`.
5. **`db/pool.js` & `migrations/run.js`**: Connection pool supporting external PostgreSQL (`DATABASE_URL`) and zero-setup embedded `@electric-sql/pglite`.

## 3. Frontend Architecture (`frontend/src/`)
- **`api/client.js`**: Centralized `fetch` wrapper injecting `Authorization: Bearer <token>`, 65s timeout handling (cold-start aware), and typed `ApiError`.
- **`context/AuthContext.jsx` & `ProtectedRoute.jsx`**: Restores `/api/auth/me` on mount and guards authenticated views.
- **`pages/` & `components/`**: `DashboardPage` (10 `TextBoxCard`s + `AnalysisCard` + `FollowUpPanel`), `HistoryPage`, `SubmissionDetailPage`, `LoginPage`, `RegisterPage`, `Layout`.

## 4. Key Architectural Decisions
- **Why PostgreSQL + Embedded PGlite fallback?** Enforces relational foreign keys (`ON DELETE CASCADE`) and schema-level `CHECK` constraints locally and in CI without requiring an external DB server.
- **Why save texts before calling the LLM?** Prevents losing ~2,000 words of validated user input when an external AI provider times out or rate-limits.
- **Why duplicate `countWords` cleanly vs complex monorepo?** Keeps backend and frontend builds independently deployable on Render and Vercel while guaranteeing identical behavior via unit tests.
