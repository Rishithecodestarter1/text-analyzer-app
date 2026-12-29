# Database Design — Techmiss3 Text Analyzer App

## 1. Schema Overview & ER Diagram
See also [docs/ER_DIAGRAM.md](docs/ER_DIAGRAM.md).

```mermaid
erDiagram
    USERS ||--o{ SUBMISSIONS : "owns"
    SUBMISSIONS ||--|{ SUBMISSION_TEXTS : "stores 1..10"
    SUBMISSIONS ||--o| ANALYSES : "stores 0..1"
    SUBMISSIONS ||--o{ SUBMISSION_FOLLOWUPS : "stores 0..N"
```

## 2. Tables & Integrity Constraints (`backend/migrations/001_initial_schema.sql`)

| Table | Purpose | Key Constraints | Indexes |
|---|---|---|---|
| `users` | Account credentials | `id UUID PK`, `email UNIQUE NOT NULL`, `password_hash NOT NULL` | `email` unique index |
| `revoked_tokens` | Server-side JWT logout blacklist | `id UUID PK`, `jti VARCHAR(128) UNIQUE NOT NULL`, `expires_at TIMESTAMPTZ NOT NULL` | `idx_revoked_tokens_jti`, `idx_revoked_tokens_expires_at` |
| `submissions` | Submission lifecycle record + Gemini chain ID | `user_id FK -> users(id) ON DELETE CASCADE`, `status CHECK IN ('processing','completed','failed')`, nullable `gemini_interaction_id` | `idx_submissions_user_created (user_id, created_at DESC)` |
| `submission_texts` | Normalized 10 passages | `submission_id FK ON DELETE CASCADE`, `position CHECK (1..10)`, `word_count CHECK (150..250)`, `UNIQUE (submission_id, position)` | `idx_submission_texts_submission_id` |
| `analyses` | Combined AI output | `submission_id UNIQUE FK ON DELETE CASCADE`, `word_count CHECK (1..100)` | `submission_id` unique index |
| `submission_followups` | Stateful Gemini Q&A turns (`002_submission_followups.sql`) | `submission_id FK ON DELETE CASCADE`, `question CHECK (3..500 chars)`, `answer CHECK (>=1 char)`, `interaction_id` | `idx_submission_followups_submission_created (submission_id, created_at ASC)` |

## 3. Migrations & Transactions
- **Migration Runner (`backend/migrations/run.js`):** Tracks applied `.sql` files in `schema_migrations` inside `BEGIN ... COMMIT / ROLLBACK` transactions.
- **Transactional Write Strategy:** `createSubmission` persists `submissions` (`status = 'processing'`) and all 10 `submission_texts` rows atomically in one transaction *before* calling the AI provider. A separate transaction inserts `analyses` and updates `submissions.status = 'completed'`.
