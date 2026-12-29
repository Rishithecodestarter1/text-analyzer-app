# REST API Reference — Techmiss3 Text Analyzer App

Interactive Swagger UI is served at `/api-docs` and the OpenAPI 3.0 JSON specification at `/api-docs.json` (`backend/src/docs/openapi.js`).

## Response Envelope
- **Success:** `{ "success": true, "data": { ... } }`
- **Error:** `{ "success": false, "error": { "code": "ERROR_CODE", "message": "...", "details": [...], "submissionId": "uuid" } }`

## Endpoints Summary

| Method | Path | Auth | Rate Limit | Status Codes | Purpose |
|---|---|---|---|---|---|
| `GET` | `/api/health` | Public | None | `200`, `500` | Server & database connectivity check |
| `POST` | `/api/auth/register` | Public | 30 / 15 min | `201`, `400`, `409`, `429` | Create user, hash password, issue JWT |
| `POST` | `/api/auth/login` | Public | 30 / 15 min | `200`, `400`, `401`, `429` | Verify credentials, issue JWT |
| `POST` | `/api/auth/logout` | Bearer JWT | None | `200`, `401` | Revoke JWT `jti` in `revoked_tokens` |
| `GET` | `/api/auth/me` | Bearer JWT | None | `200`, `401` | Return authenticated user profile |
| `POST` | `/api/submissions` | Bearer JWT | 12 / 1 min | `201`, `400`, `401`, `429`, `502`, `503`, `504` | Validate 10 texts (`150–250` words), store, generate `<=100` word analysis |
| `GET` | `/api/submissions` | Bearer JWT | None | `200`, `401` | List user's submissions (newest first) |
| `GET` | `/api/submissions/:id` | Bearer JWT | None | `200`, `401`, `403`, `404` | Fetch single submission + 10 passages + analysis (owner only) |
| `POST` | `/api/submissions/:id/retry` | Bearer JWT | 12 / 1 min | `200`, `401`, `403`, `404`, `409`, `502`, `504` | Retry AI analysis on a `failed` submission (rejects `409` if `processing`) |
| `POST` | `/api/submissions/:id/followups` | Bearer JWT | 12 / 1 min | `201`, `400`, `401`, `403`, `404`, `409`, `429`, `502`, `503`, `504` | Ask a stateful Gemini Interactions API follow-up question (`3–500` chars) about a completed submission |
