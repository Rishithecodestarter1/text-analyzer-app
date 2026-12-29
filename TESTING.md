# Testing Strategy & Documentation — Techmiss3 Text Analyzer App

Detailed execution outputs are logged in [TEST_REPORT.md](TEST_REPORT.md).

## 1. Automated Test Layers
1. **Static Analysis (`npm run lint`):**
   - Backend: ESLint (`backend/eslint.config.js`) checking Node ES Modules.
   - Frontend: ESLint (`frontend/eslint.config.js`) with `eslint-plugin-react-hooks` and `eslint-plugin-react-refresh`.
2. **Unit Tests:**
   - `backend/tests/wordCount.test.js`: `countWords`, `validateTextsSubmission` (9, 10, 11 texts; 149, 150, 200, 250, 251 word boundaries), `enforceWordLimit`, `validateFollowUpQuestion`.
   - `backend/tests/ai.service.test.js`: mocked `createAIService` checking `<=100`-word output, condensation retry, deterministic truncation, empty response (`502`), `AbortController` timeout (`504`), `429` retry/exhaustion, `resolveGeminiThinkingLevel`, and `askFollowUp` (`previousInteractionId` chaining, automatic re-seed after expiry, `503` missing key).
   - `frontend/src/utils/wordCount.test.js`: UI word statuses, `SAMPLE_TEN_TEXTS` thresholds, and `validateFollowUpQuestion`.
3. **API Integration Tests (`backend/tests/api.integration.test.js`):**
   - Supertest against real Express app and in-memory `@electric-sql/pglite` running `001_initial_schema.sql` and `002_submission_followups.sql` migrations.
   - Covers `/api/health`, `/api-docs.json`, registration, `409` duplicate email, `401` invalid password/token, `400` passage/question validation, `201` submission creation, `502` failure preservation, `409` concurrent `'processing'` retry guard and incomplete follow-up guard, `200` retry recovery, `201` stateful Gemini follow-up Q&A turns (`previousInteractionId` chaining & persistence), `403` cross-user isolation, and `POST /api/auth/logout` token revocation.
4. **Production Build & Browser E2E (`frontend/e2e/app.spec.js`):**
   - `vite build` verifies bundle output.
   - Playwright runs Chromium against local Vite (`:5173`) and `backend/tests/e2eServer.js` (`:5000`) verifying redirect, registration, 149-word validation, sample load, `<=100`-word result, history persistence, mobile `375x812` zero overflow, logout/re-login, Swagger UI `/api-docs`, `0` console errors, and `0` 5xx responses.

## 2. Commands
```bash
cd backend && npm run lint && npm test
cd frontend && npm run lint && npm run test:unit && npm run build && npm run test:e2e
```
