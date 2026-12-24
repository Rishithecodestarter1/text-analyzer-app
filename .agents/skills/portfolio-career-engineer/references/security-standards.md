# Security Standards

## 1. Secret Management
- Never commit `.env` files, raw tokens, API keys, passwords, or private credentials to Git.
- Always maintain `.env.example` with safe placeholder values and verify `.gitignore` excludes `.env*` and local DB artifacts.
- Scan `git diff --cached` before every commit for accidental credential strings.
- Require `JWT_SECRET` length >= 32 characters in production startup validation (`config/env.*`).

## 2. Authentication & Session Controls
- Hash passwords with `bcryptjs` (cost factor >= 12). Never store or return `password_hash` in API payloads.
- Sign JWTs with explicit expiration (`expiresIn`) and a unique `jti` claim.
- Revoke active tokens server-side (`revoked_tokens` table) upon logout and reject revoked tokens in auth middleware.

## 3. Authorization & Multi-Tenant / User Isolation
- Derive the acting user strictly from the verified JWT (`req.user.id`), never from request body fields.
- Scope every list query with `WHERE user_id = $1` (or workspace membership check).
- Enforce explicit ownership/role checks on single-record `GET`, `PATCH`, `DELETE`, and action routes (`403 Forbidden` on unauthorized access).

## 4. Input Validation & Defense in Depth
- Validate all inputs (`body`, `params`, `query`) server-side even when the UI already validates them.
- Enforce DB-level `CHECK` and `UNIQUE` constraints and parameterized SQL queries (`$1, $2...`) — never string-concatenate SQL.
- Apply `helmet`, allowlisted `cors` origins, JSON payload size limits (`1mb`), and `express-rate-limit` on auth and expensive/AI endpoints.
- Never leak stack traces or internal DB details in production API error responses.
- Document security controls and known assumptions in `SECURITY.md`.
