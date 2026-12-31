# Test & Verification Report — Techmiss3 Text Analyzer App

**Executed:** 2026-12-31 (after `backend/package-lock.json` `ws` security patch via `npm audit fix`)  
**Branch:** `main`

---

## 1. Execution Matrix (All Observed Results)

| Check | Command | Doubles / Environment | Result |
|---|---|---|---|
| **Backend ESLint** | `npm --prefix backend run lint` | Node `v24.15.0` + ESLint (`backend/eslint.config.js`) | **Passed** (`0` errors, `0` warnings) |
| **Backend Unit & API Integration** | `npm --prefix backend test` | `node:test`, `supertest`, in-memory `@electric-sql/pglite` (`001` + `002` migrations), mocked AI doubles (`createAIService`) | **Passed (`17 / 17`, `0` failed, `1886.76ms`)** |
| **Backend Production Audit** | `npm --prefix backend audit --audit-level=high --omit=dev` | npm registry audit after `npm audit fix` (`ws 8.23.1 => 8.23.4`, `minimatch 11.0.22 => 11.0.31`) | **Passed** (`0` vulnerabilities) |
| **Frontend ESLint** | `npm --prefix frontend run lint` | ESLint + `eslint-plugin-react-hooks` + `eslint-plugin-react-refresh` | **Passed** (`0` errors, `0` warnings) |
| **Frontend Unit Tests** | `npm --prefix frontend run test:unit` | `node:test` (`src/utils/wordCount.test.js`) | **Passed (`3 / 3`, `0` failed, `61.61ms`)** |
| **Frontend Production Build** | `npm --prefix frontend run build` | Vite `6.4.6` (`dist/`, 56 modules) | **Passed** (`567ms`) |
| **Frontend Production Audit** | `npm --prefix frontend audit --audit-level=high --omit=dev` | npm registry audit | **Passed** (`0` vulnerabilities) |
| **Playwright Browser E2E** | `npm --prefix frontend run test:e2e` | Chromium headless against local Vite (`:5173`) & `e2eServer.js` (`:5000`, PGlite, mocked AI + Gemini Interactions doubles) | **Passed (`1 / 1`, `8.1s` wrapper / `3.2s` spec, `0` console errors, `0` 5xx responses, `375x812` zero overflow)** |

---

## 2. Issues Discovered & Guardrails Verified (`2026-12-29`)

1. **Outdated `@google/genai` SDK (`1.52.0`) Lacked Interactions API:** Upgraded `backend` to `@google/genai@^3.12.0` (`3.12.0`), replaced legacy `ai.models.generateContent` (`gemini-4-hydrogen`, deprecated `temperature`) with `ai.interactions.create` (default `GEMINI_MODEL=gemini-3.5-flash-lite`), and verified request options (`{ timeout_ms, signal }`) and `interaction.output_text` against the installed `@google/genai` TypeScript declarations and runtime bundle.
2. **Model-Aware `thinking_level` Guard:** Added `resolveGeminiThinkingLevel` in `backend/src/services/ai.service.js` so documented `minimal`-capable models (`gemini-3.5-flash-lite`, `gemini-3.6-flash`, `gemini-3.1-flash-lite`, `gemini-3-flash-preview`) use `'minimal'` while `gemini-3.8-flash` and `gemini-4-*` models fall back to `'low'` cleanly without `400` errors.
3. **Free-Tier Interaction Retention Recovery:** Free-tier Gemini Interactions expire after 1 day. `askFollowUp` catches expired/not-found `previous_interaction_id` errors and automatically re-seeds context from PostgreSQL (`submission_texts`, `analyses`, and `submission_followups`).

---

## 3. Unverified / External Dependencies (Honest Limitations)

- **Live Gemini / Groq Upstream API Calls:** Verified deterministically using injected `createAIService` doubles (`callProvider` and `callGeminiInteraction`); live network requests to `generativelanguage.googleapis.com` require setting a valid `GEMINI_API_KEY` in `backend/.env` or production environment variables (no `.env` file with live API keys is configured locally).
- **Docker Compose Runtime Execution:** `docker` CLI is not installed on this local Windows machine, so container execution remains unverified locally.
- **Live Cloud Deployment:** Render, Vercel, and Neon deployment configs are documented; live cloud deployment awaits Rishi's account connection and approval.
