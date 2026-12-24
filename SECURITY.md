# Security Posture & Controls — Techmiss3 Text Analyzer App

## 1. Implemented Security Controls
- **Password Storage:** `bcryptjs` with cost factor `12` (`backend/src/services/auth.service.js`). `password_hash` is excluded from all API responses.
- **Session & Token Revocation:** JWTs include a UUID `jti` claim. Logout (`POST /api/auth/logout`) inserts `{ jti, expires_at }` into `revoked_tokens` and cleans expired entries. Auth middleware blocks any revoked `jti`.
- **Production Secret Guard:** `backend/src/config/env.js` throws at startup if `NODE_ENV=production` and `JWT_SECRET` is missing or shorter than 32 characters.
- **Authorization & Isolation:** All submission queries filter by `req.user.id` from the verified JWT; single-item endpoints enforce `row.user_id === req.user.id` (`403 Forbidden` otherwise).
- **HTTP Hardening & Rate Limiting:** `helmet()` middleware, allowlisted `cors` origins (`CORS_ORIGIN`), `express.json({ limit: '1mb' })`, and `express-rate-limit` on `/api/auth/register`, `/api/auth/login`, `/api/submissions`, and `/api/submissions/:id/retry`.
- **Parameterized SQL:** All database queries use parameterized placeholders (`$1, $2, ...`) preventing SQL injection.
- **Secret Hygiene:** `.gitignore` and `.dockerignore` exclude `.env`, `.pglite/`, and logs. `.env.example` contains placeholders only.

## 2. Dependency Audit
- `cd backend && npm audit --omit=dev` -> `0 vulnerabilities` (checked `2026-12-24`).
- `cd frontend && npm audit --omit=dev` -> `0 vulnerabilities` (checked `2026-12-24`).

## 3. Known Limitations & Hardening Notes
- **Swagger UI CSP:** `helmet({ contentSecurityPolicy: false })` is set on the Express app to allow Swagger UI assets at `/api-docs`.
- **PostgreSQL SSL Verification:** Controlled via `DATABASE_SSL_REJECT_UNAUTHORIZED` (`false` default for free-tier hosted DB compatibility; set `true` when custom/verified CA enforcement is desired).
- **Live LLM Keys:** Never expose `GROQ_API_KEY` or `GEMINI_API_KEY` in `frontend/` (`VITE_*` variables are bundled into browser code).
