# Techmiss3 Text Analyzer App — Project Architecture & Development Plan

## 1. Overview
The **Techmiss3 Text Analyzer App** is a full-stack web application that enables authenticated users to submit exactly **10 text passages** (each 150–250 words, targeting ~200 words), processes them collectively through a real Large Language Model (Groq API or Google Gemini API) to produce a **single combined analysis** (covering common themes, overall tone, and key takeaways) strictly capped at **≤ 100 words**, and persists submissions, texts, and analyses in PostgreSQL with full user-specific history.

---

## 2. Technology Stack
| Layer | Technology | Rationale |
|---|---|---|
| **Frontend** | React, Vite, JavaScript, React Router, Vanilla CSS | Matches developer familiarity (`useState`, components, fetch) with responsive design |
| **Backend** | Node.js 24, Express.js, Helmet, CORS, Express Rate Limit | Clean REST API architecture with layered separation of concerns |
| **Auth & Security** | JWT (`jsonwebtoken`), `bcryptjs`, server-side `revoked_tokens` table | Secure password hashing, stateless JWT with real logout invalidation |
| **Database** | PostgreSQL (Neon) + `pg` (`node-postgres`) + SQL migrations | Real parameterized SQL, transactions, foreign keys, `UNIQUE` and `CHECK` constraints |
| **Local Dev/Test DB** | `@electric-sql/pglite` fallback when `DATABASE_URL` is omitted | Runs real PostgreSQL SQL locally without requiring Docker or external Postgres |
| **AI Integration** | Groq API (`openai/gpt-oss-120b`) + Google Gemini (`@google/genai`, `gemini-4-hydrogen`) | Fast free-tier LLM integration with automatic fallback & 100-word enforcement |
| **API Docs** | OpenAPI 3.0 + `swagger-ui-express` at `/api-docs` | Interactive API testing and complete contract documentation |
| **Testing** | Node built-in test runner (`node:test`) + Supertest + Playwright | Unit, integration, and real browser end-to-end verification |
| **Deployment** | Vercel (Frontend), Render (Backend Web Service), Neon (Serverless PostgreSQL) | Free-tier cloud hosting with HTTPS and managed PostgreSQL |

---

## 3. Repository & Folder Structure
```text
Task_tech/
├── backend/
│   ├── migrations/
│   │   ├── 001_initial_schema.sql # Normalized PostgreSQL tables, indexes & CHECK constraints
│   │   └── run.js                 # Idempotent SQL migration runner
│   ├── src/
│   │   ├── config/
│   │   │   └── env.js             # Environment variable loading & validation
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   └── submission.controller.js
│   │   ├── db/
│   │   │   └── pool.js            # pg.Pool (PostgreSQL) + PGlite local dev/test adapter
│   │   ├── docs/
│   │   │   └── openapi.js         # Complete OpenAPI 3.0 specification
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js # JWT verification & revoked_tokens check
│   │   │   ├── error.middleware.js# Centralized error handler
│   │   │   └── rateLimit.middleware.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── submission.routes.js
│   │   │   └── health.routes.js
│   │   ├── services/
│   │   │   ├── ai.service.js      # Groq/Gemini integration, timeouts, retries, ≤100-word enforcer
│   │   │   ├── auth.service.js
│   │   │   └── submission.service.js
│   │   ├── utils/
│   │   │   ├── errors.js          # Custom AppError classes
│   │   │   └── wordCount.js       # Canonical countWords & enforceWordLimit helpers
│   │   ├── app.js                 # Express app wiring
│   │   └── server.js              # HTTP server bootstrap & migrations check
│   ├── tests/                     # Unit & Supertest integration tests
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js          # Fetch wrapper with JWT header & error normalization
│   │   ├── components/
│   │   │   ├── Layout.jsx         # Navbar, navigation links, user menu, logout
│   │   │   ├── ProtectedRoute.jsx # Route guard redirecting unauthenticated users
│   │   │   ├── TextBoxCard.jsx    # Individual text box with live word counter & status badge
│   │   │   └── AnalysisCard.jsx   # Formatted analysis view with word count meter & metadata
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # Auth state, token persistence, login/register/logout
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── DashboardPage.jsx  # 10-text submission workspace + immediate result display
│   │   │   ├── HistoryPage.jsx    # User's past submissions
│   │   │   └── SubmissionDetailPage.jsx # Full detail view (analysis + all 10 texts + retry)
│   │   ├── utils/
│   │   │   └── wordCount.js       # Identical word-count logic matching backend
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css              # Modern responsive design system
│   ├── e2e/                       # Playwright end-to-end tests
│   ├── .env.example
│   ├── vite.config.js
│   └── package.json
├── docs/
│   ├── PROJECT_PLAN.md
│   ├── REQUIREMENTS_CHECKLIST.md
│   ├── ER_DIAGRAM.md
│   ├── BEGINNER_GUIDE.md
│   ├── INTERVIEW_PREPARATION.md
│   ├── ASSUMPTIONS.md
│   ├── FINAL_TEST_REPORT.md
│   └── screenshots/
├── render.yaml                    # Render deployment blueprint
├── vercel.json                    # Vercel SPA routing config
├── .env.example
├── .gitignore
└── README.md
```

---

## 4. Database Schema & Entity Relationships
- **users**: `id` (UUID PK), `name`, `email` (UNIQUE), `password_hash`, `created_at`
- **revoked_tokens**: `id` (UUID PK), `jti` (UNIQUE), `expires_at`, `created_at`
- **submissions**: `id` (UUID PK), `user_id` (FK -> `users.id` ON DELETE CASCADE, indexed), `status` (`CHECK (status IN ('processing', 'completed', 'failed'))`), `error_message` (nullable), `created_at`
- **submission_texts**: `id` (UUID PK), `submission_id` (FK -> `submissions.id` ON DELETE CASCADE, indexed), `position` (`INTEGER CHECK (position BETWEEN 1 AND 10)`), `content` (`TEXT NOT NULL`), `word_count` (`INTEGER CHECK (word_count BETWEEN 150 AND 250)`), `UNIQUE (submission_id, position)`
- **analyses**: `id` (UUID PK), `submission_id` (UNIQUE FK -> `submissions.id` ON DELETE CASCADE), `analysis_text` (`TEXT NOT NULL`), `word_count` (`INTEGER CHECK (word_count BETWEEN 1 AND 100)`), `provider`, `model`, `created_at`

---

## 5. API Endpoint Structure
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | Health check (server + DB connectivity) |
| `POST` | `/api/auth/register` | Public | Register user, hash password, issue JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user, issue JWT |
| `POST` | `/api/auth/logout` | Bearer | Revoke current JWT `jti` in database |
| `GET` | `/api/auth/me` | Bearer | Return authenticated user's profile |
| `POST` | `/api/submissions` | Bearer | Validate 10 texts (150–250 words each), store texts, call LLM, enforce ≤100-word analysis, save & return |
| `GET` | `/api/submissions` | Bearer | List authenticated user's submission history (newest first) |
| `GET` | `/api/submissions/:id` | Bearer | Fetch single submission with all 10 texts & analysis (owner only) |
| `POST` | `/api/submissions/:id/retry` | Bearer | Retry AI analysis for a `failed` submission belonging to the user |
| `GET` | `/api-docs` | Public | Interactive Swagger/OpenAPI documentation |

---

## 6. Deployment Plan
1. **Database**: Neon Serverless PostgreSQL (`DATABASE_URL` with SSL). Migrations run automatically on startup or via `npm run migrate`.
2. **Backend**: Render Web Service (`backend/` root, `npm install`, `npm start`) with `DATABASE_URL`, `JWT_SECRET`, `GROQ_API_KEY` / `GEMINI_API_KEY`, `CORS_ORIGIN`.
3. **Frontend**: Vercel Static/Vite deployment (`frontend/` root, `npm run build`, output `dist`) with `VITE_API_URL` pointing to the Render backend URL and `vercel.json` rewrite for React Router.
