# Entity-Relationship Diagram — Techmiss3 Text Analyzer App

## Visual ER Diagram

```mermaid
erDiagram
    USERS ||--o{ SUBMISSIONS : "submits (1:N)"
    SUBMISSIONS ||--|{ SUBMISSION_TEXTS : "contains exactly 10 (1:10)"
    SUBMISSIONS ||--o| ANALYSES : "produces (1:1)"

    USERS {
        uuid id PK "gen_random_uuid()"
        varchar name "NOT NULL"
        varchar email UK "NOT NULL, UNIQUE"
        text password_hash "NOT NULL (bcrypt)"
        timestamptz created_at "DEFAULT NOW()"
    }

    SUBMISSIONS {
        uuid id PK "gen_random_uuid()"
        uuid user_id FK "REFERENCES users(id) ON DELETE CASCADE"
        varchar status "CHECK IN ('processing','completed','failed')"
        text error_message "Nullable failure details"
        timestamptz created_at "DEFAULT NOW()"
    }

    SUBMISSION_TEXTS {
        uuid id PK "gen_random_uuid()"
        uuid submission_id FK "REFERENCES submissions(id) ON DELETE CASCADE"
        integer position "CHECK BETWEEN 1 AND 10"
        text content "NOT NULL"
        integer word_count "CHECK BETWEEN 150 AND 250"
    }

    ANALYSES {
        uuid id PK "gen_random_uuid()"
        uuid submission_id FK,UK "UNIQUE REFERENCES submissions(id) ON DELETE CASCADE"
        text analysis_text "NOT NULL"
        integer word_count "CHECK BETWEEN 1 AND 100"
        varchar provider "e.g. groq or gemini"
        varchar model "e.g. openai/gpt-oss-120b"
        timestamptz created_at "DEFAULT NOW()"
    }

    REVOKED_TOKENS {
        uuid id PK "gen_random_uuid()"
        varchar jti UK "NOT NULL, UNIQUE JWT ID"
        timestamptz expires_at "NOT NULL"
        timestamptz created_at "DEFAULT NOW()"
    }
```

## Schema Design Highlights
1. **Normalization**: Text passages are stored in `submission_texts` rather than 10 separate columns (`text_1`..`text_10`), keeping the table in 3NF and preserving ordering via `position` (1–10).
2. **Uniqueness & Integrity**:
   - `UNIQUE (submission_id, position)` prevents duplicate box numbers within the same submission.
   - `UNIQUE (submission_id)` on `analyses` enforces a strict 1:1 relationship between a submission and its combined analysis.
   - `CHECK` constraints enforce domain rules at the database level: `position BETWEEN 1 AND 10`, `word_count BETWEEN 150 AND 250` on texts, and `word_count BETWEEN 1 AND 100` on analyses.
3. **Referential Integrity & Cascading**: Foreign keys with `ON DELETE CASCADE` ensure deleting a user or submission cleanly removes dependent texts and analyses without orphaned rows.
4. **Indexing**: Indexes on `submissions(user_id, created_at DESC)`, `submission_texts(submission_id)`, and `revoked_tokens(jti)` optimize user history queries and authentication checks.
