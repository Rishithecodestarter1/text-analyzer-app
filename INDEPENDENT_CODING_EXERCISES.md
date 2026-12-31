# Independent Coding Exercises

Complete these small, bounded tasks yourself so you build independent engineering muscle without relying on AI to write every line.

---

## Exercise 1 (Beginner — `Task_tech` Frontend): Minimum & Maximum Word Helpers
- **Goal:** Understand shared validation utilities and unit testing.
- **Files to Inspect:**
  - `frontend/src/utils/wordCount.js`
  - `frontend/src/utils/wordCount.test.js`
- **Your Task:**
  1. Write a small helper function `getWordsRemainingToTarget(wordCount)` in `frontend/src/utils/wordCount.js` that returns how many words remain to reach `TARGET_WORDS_PER_TEXT` (`200`), returning `0` if already at or above `200`.
  2. Add 3 assertions in `frontend/src/utils/wordCount.test.js` testing `0`, `150`, and `220` words.
  3. Run `cd frontend && npm run test:unit && npm run lint` and verify it passes.

---

## Exercise 2 (Beginner-Intermediate — `Task_tech` Backend): Error Code & Status Mapping
- **Goal:** Understand custom `AppError` classes and centralized Express error middleware.
- **Files to Inspect:**
  - `backend/src/utils/errors.js`
  - `backend/src/middleware/error.middleware.js`
  - `backend/tests/wordCount.test.js`
- **Your Task:**
  1. Inspect how `ConflictError` maps to HTTP `409` and `ValidationError` maps to HTTP `400`.
  2. Add a unit test in `backend/tests/wordCount.test.js` verifying `validateTextsSubmission` returns exact `position: 2` when only the 2nd passage is empty (`""`) while the other 9 passages have `200` words.
  3. Run `cd backend && npm test` and verify all tests pass.

---

## Exercise 3 (Intermediate — `BillCraft` Week 1 Prep): Paise & GST Rate Sanity Check
- **Goal:** Practice strict TypeScript and integer currency arithmetic before Week 2.
- **Files to Inspect (in `C:\Users\kumar\Documents\All_Docs_Projects\billcraft`):**
  - `backend/src/domain/money.ts`
  - `backend/tests/money.test.ts`
- **Your Task:**
  1. Read `calculateLineTotals` and `formatPaiseToInr` in `money.ts`.
  2. Add one unit test case in `backend/tests/money.test.ts` for a `12%` GST (`1200` bps) inter-state line item and verify `igstPaise === totalTaxPaise` and `cgstPaise === 0`.
  3. Run `cd C:\Users\kumar\Documents\All_Docs_Projects\billcraft\backend && npm run typecheck && npm test`.

---

## Exercise 4 (SQL Fundamentals — Daily Practice)
Write SQL queries (on paper or in `psql`/PGlite) to answer:
1. List the 5 most recent `completed` submissions for a specific `user_id` along with their `analysis_text` word count.
2. Count how many `failed` vs `completed` submissions each user has (`GROUP BY user_id, status`).

---

## Exercise 5 (`BillCraft` Week 4): Indian Financial Year Boundary Check
- **Goal:** Practice pure domain date logic and deterministic unit testing without database dependencies.
- **Files to Inspect (in `C:\Users\kumar\Documents\All_Docs_Projects\billcraft`):**
  - `backend/src/domain/fiscalYear.ts`
  - `backend/tests/fiscalYear.test.ts`
- **Your Task:**
  1. Read `computeIndianFiscalYear` in `backend/src/domain/fiscalYear.ts` and see why we split `'YYYY-MM-DD'` instead of calling `new Date(dateStr).getMonth()` directly.
  2. Add one unit test case in `backend/tests/fiscalYear.test.ts` verifying the New Year's Eve boundary (`'2025-12-31'` -> `'FY25-26'`) and New Year's Day (`'2026-01-01'` -> `'FY25-26'`).
  3. Run `cd C:\Users\kumar\Documents\All_Docs_Projects\billcraft\backend && npm test` and verify all specs pass.
