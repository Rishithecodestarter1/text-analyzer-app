# Techmiss3 Text Analyzer App

A full-stack AI-powered text analysis web application built with **React + Vite**, **Node.js + Express**, **PostgreSQL (`pg`)**, and **Groq / Google Gemini LLM APIs**.

Users register and log in securely, enter **10 text passages (150–250 words each, targeting ~200 words)** with live word counters, submit them for a **single combined AI analysis** (covering common themes, overall tone, and key takeaways) strictly capped at **≤ 100 words** in backend code, and review their personal submission history.

---

## Features

- **Authentication & Security:** Registration, login, server-side JWT revocation on logout (`revoked_tokens`), `bcryptjs` password hashing (12 rounds), protected API endpoints, Helmet headers, CORS, and rate limiting.
- **10-Passage Submission Workspace:** Exactly 10 numbered textareas with live word counters, color-coded validation badges (`Empty`, `Short`, `Valid`, `Valid • On Target`, `Over`), progress bars, quick-jump indicators, and an optional sample-data loader for quick demonstrations.
- **Strict Cross-Stack Validation:** Shared `countWords` utility enforces 10 non-empty passages of 150–250 words each on both frontend and backend.
- **Real AI Synthesis & ≤ 100-Word Enforcement:** Supports **Groq (`openai/gpt-oss-120b`)** and **Google Gemini (`gemini-3.5-flash-lite`)** via official SDKs (`@google/genai` Interactions API), with timeout protection, 429 retry handling, automatic condensation retry if the model exceeds 100 words, and a deterministic `enforceWordLimit(text, 100)` safeguard.
- **Stateful Gemini Follow-Up Q&A:** After receiving the 100-word synthesis, users can ask follow-up questions about their 10 passages (`POST /api/submissions/:id/followups`) powered by Gemini Interactions API (`previous_interaction_id` chaining + automatic PostgreSQL context re-seeding if an interaction expires) with persisted conversation history.
- **Failure Preservation & Retry:** If an upstream AI call fails, all 10 validated texts are preserved in PostgreSQL (`status = 'failed'`) and can be retried with one click (`POST /api/submissions/:id/retry`).
- **User-Isolated History:** Normalized PostgreSQL schema with `ON DELETE CASCADE`, `UNIQUE`, and `CHECK` constraints; users can only view or retry their own submissions.
- **Interactive API Docs:** Complete OpenAPI 3.0 specification served via Swagger UI at `/api-docs`.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 6, JavaScript, React Router 7, Vanilla CSS |
| Backend | Node.js 24, Express 4, `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit` |
| Database | PostgreSQL (`pg`) with SQL migrations; embedded `@electric-sql/pglite` fallback for zero-setup local dev/testing |
| AI Providers | `groq-sdk` (`openai/gpt-oss-120b`) and `@google/genai` (`^3.12.0`, Interactions API with `gemini-3.5-flash-lite`) |
| API Docs | OpenAPI 3.0 + `swagger-ui-express` (`/api-docs`) |
| Testing | Node.js `node:test`, `supertest`, and Playwright |
| Quality & Ops | ESLint, GitHub Actions CI (`.github/workflows/ci.yml`), Docker & Docker Compose |
| Deployment | Vercel (Frontend), Render (Backend), Neon (PostgreSQL) |

---

## Architecture & Project Structure

```text
Task_tech/
├── backend/
│   ├── migrations/              # SQL schema & idempotent migration runner
│   ├── src/
│   │   ├── config/env.js        # Environment validation
│   │   ├── controllers/         # HTTP request/response handlers
│   │   ├── db/pool.js           # PostgreSQL pool (pg) + PGlite local fallback
│   │   ├── docs/openapi.js      # OpenAPI 3.0 specification
│   │   ├── middleware/          # JWT auth, rate limiting, centralized error handler
│   │   ├── routes/              # Auth, submissions, health routers
│   │   ├── services/            # Business logic & AI provider integration
│   │   ├── utils/               # Error classes & canonical word-count helpers
│   │   ├── app.js               # Express app configuration
│   │   └── server.js            # Server entrypoint
│   ├── tests/                   # Unit & Supertest integration tests
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/client.js        # Fetch wrapper with JWT & timeout handling
│   │   ├── components/          # Layout, ProtectedRoute, TextBoxCard, AnalysisCard
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/               # Login, Register, Dashboard, History, SubmissionDetail
│   │   └── utils/               # Shared wordCount logic & sample texts
│   ├── e2e/                     # Playwright end-to-end tests
│   ├── vercel.json
│   └── .env.example
├── docs/
│   ├── PROJECT_PLAN.md
│   ├── REQUIREMENTS_CHECKLIST.md
│   ├── ER_DIAGRAM.md
│   ├── BEGINNER_GUIDE.md
│   ├── INTERVIEW_PREPARATION.md
│   ├── ASSUMPTIONS.md
│   ├── FINAL_TEST_REPORT.md
│   └── screenshots/
├── render.yaml
├── .env.example
└── README.md
```

---

## Installation & Local Setup

### 1. Clone and install dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure environment variables
Copy the example env files:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Edit `backend/.env`:
- Set `JWT_SECRET` to a random string (at least 32 characters).
- Set either `GROQ_API_KEY` (recommended free tier, `AI_PROVIDER=groq`, `GROQ_MODEL=openai/gpt-oss-120b`) or `GEMINI_API_KEY` (`AI_PROVIDER=gemini`, `GEMINI_MODEL=gemini-3.5-flash-lite`). Set `GEMINI_API_KEY` alongside Groq if you want both Groq synthesis and Gemini Interactive Follow-Up Q&A enabled.
- **Database:** Set `DATABASE_URL` to your PostgreSQL / Neon connection string, **or leave `DATABASE_URL` empty** during local development to automatically use the built-in `@electric-sql/pglite` PostgreSQL engine.

### 3. Run database migrations (optional — also runs automatically on server start)
```bash
cd backend
npm run migrate
```

### 4. Start backend and frontend
In terminal 1:
```bash
cd backend
npm run dev
```
Backend runs at `http://localhost:5000` and Swagger UI at `http://localhost:5000/api-docs`.

In terminal 2:
```bash
cd frontend
npm run dev
```
Frontend runs at `http://localhost:5173`.

---

## Commands Reference

| Scope | Command | Purpose |
|---|---|---|
| Backend | `npm run dev` | Start backend with watch mode |
| Backend | `npm start` | Start backend in production mode |
| Backend | `npm run migrate` | Apply SQL migrations |
| Backend | `npm run lint` | Run ESLint checks on backend code & tests |
| Backend | `npm test` | Run unit & Supertest API integration tests |
| Frontend | `npm run dev` | Start Vite dev server |
| Frontend | `npm run lint` | Run ESLint & React Hooks checks |
| Frontend | `npm run build` | Build production bundle (`frontend/dist`) |
| Frontend | `npm run test:unit` | Run frontend utility unit tests |
| Frontend | `npm run test:e2e` | Run Playwright browser end-to-end tests |

---

## API Documentation

Interactive Swagger/OpenAPI documentation is available at `/api-docs` (and raw JSON at `/api-docs.json`).

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server and database connectivity check |
| `POST` | `/api/auth/register` | Public | Create account and receive JWT |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT |
| `POST` | `/api/auth/logout` | Bearer | Revoke current JWT `jti` |
| `GET` | `/api/auth/me` | Bearer | Get authenticated user profile |
| `POST` | `/api/submissions` | Bearer | Validate 10 texts, generate ≤100-word AI analysis, save & return |
| `GET` | `/api/submissions` | Bearer | List authenticated user's submission history |
| `GET` | `/api/submissions/:id` | Bearer | View one submission's 10 texts and analysis |
| `POST` | `/api/submissions/:id/retry` | Bearer | Retry AI analysis for a failed submission |
| `POST` | `/api/submissions/:id/followups` | Bearer | Ask a stateful Gemini Interactions API follow-up question about a completed submission |

---

## Deployment Guide (Free Tier)

1. **PostgreSQL (Neon):** Create a free Neon project and copy the pooled or direct `DATABASE_URL` (`?sslmode=require`).
2. **Backend (Render):**
   - Connect your GitHub repository using `render.yaml` (root directory: `backend`, build: `npm install`, start: `npm start`).
   - Add env vars: `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN=https://<your-vercel-domain>`, and `GROQ_API_KEY` (or `GEMINI_API_KEY`).
   - Note: Render's free web service spins down after 15 minutes of inactivity (~30–50s cold start on the first request).
3. **Frontend (Vercel):**
   - Import the repository in Vercel with Root Directory set to `frontend` (`frontend/vercel.json` handles React Router SPA rewrites).
   - Set `VITE_API_URL=https://<your-render-backend-url>`.
   - Deploy and update `CORS_ORIGIN` on Render to match your Vercel URL.

---

## Documentation Index

- [PRD](PRD.md) | [Architecture](ARCHITECTURE.md) | [Database](DATABASE.md) | [API Reference](API.md)
- [Security](SECURITY.md) | [Testing](TESTING.md) | [Test Report](TEST_REPORT.md) | [Deployment](DEPLOYMENT.md)
- [Portfolio Case Study](PORTFOLIO_CASE_STUDY.md) | [Contributing](CONTRIBUTING.md)
- [Beginner's Guide](docs/BEGINNER_GUIDE.md) | [Learning Guide](LEARNING_GUIDE.md) | [Exercises](INDEPENDENT_CODING_EXERCISES.md)
- [Interview Prep](INTERVIEW_PREPARATION.md) | [Career Roadmap](CAREER_ROADMAP.md) | [Job Market Research](INDIA_JOB_MARKET_RESEARCH.md) | [Autonomous Engineer Prompt](PROMPT_MASTER.md)
- Detailed Specs: [Project Plan](docs/PROJECT_PLAN.md) | [Requirements](docs/REQUIREMENTS_CHECKLIST.md) | [ER Diagram](docs/ER_DIAGRAM.md) | [Assumptions](docs/ASSUMPTIONS.md)
