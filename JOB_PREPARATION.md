# Job Preparation Guide — Junior / Full-Stack Developer (India)

**Target Roles:** Full-Stack Developer (TypeScript/React/Node/SQL), Junior Software Engineer / SDE-1, React Developer, SDET / QA Automation Engineer  
**Target Compensation Band (0–2 Years Market Data):** ₹3.5–5.5 LPA baseline; ₹6–12 LPA at product startups & GCCs

---

## 1. Resume-Ready Project Descriptions (100% Honest & Verified)

### Flagship Project (In Active Build — Add to Resume at Week 5 MVP)
**BillCraft — GST-Aware B2B Invoicing & Payment Reconciliation Platform** *(TypeScript, React, Redux Toolkit, Node.js, Express, PostgreSQL, Vitest, GitHub Actions)*
- *Current verified progress (Week 1):* Designed normalized PostgreSQL schema for multi-tenant workspaces, sequential invoice counters, and payment ledger; implemented integer-paise GST (`CGST+SGST` vs `IGST`) domain engine and Zod-validated Express API with 16 passing unit/integration/UI tests and GitHub Actions CI. *(Do not list Weeks 2–6 features on resume until actually built and tested.)*

### Supporting Project #1 (Verified MVP — Ready to Polish & Deploy)
**Techmiss3 Text Analyzer — Full-Stack AI Multi-Passage Synthesis App** *(React 19, Vite, Node.js, Express, PostgreSQL/PGlite, JWT, Groq/Gemini APIs, Playwright, Docker)*
- Built a full-stack REST API and React workspace validating 10 passages (150–250 words each) across client and server with live word-count telemetry.
- Implemented 3-layer programmatic `<= 100`-word AI output enforcement (prompt constraints, automatic LLM condensation retry, and deterministic sentence-boundary capping) backed by PostgreSQL `CHECK` constraints.
- Engineered JWT authentication with server-side `jti` token revocation (`revoked_tokens`), `403` cross-user isolation, failure-preserving transactions with one-click retry, OpenAPI Swagger docs (`/api-docs`), ESLint, Docker Compose, GitHub Actions CI, and Playwright E2E tests.

### Supporting Project #2 (MERN Breadth)
**YouTube Clone Full-Stack Web App (`InternShala-Youtube-Project`)** *(React 19, Vite, React Router, Axios, Node.js, Express, MongoDB, Mongoose, JWT)*
- Built a MERN video platform supporting JWT auth, seeded multi-category video catalog, search/filtering, likes/dislikes, comment CRUD, and channel video management.

---

## 2. LinkedIn Project Pitch Template (For `Task_tech`)
> Just wrapped up engineering hardening on my **AI Multi-Passage Text Analyzer** full-stack app (React + Express + PostgreSQL + Groq/Gemini):
> - Shared client/server validation for 10 passages (150–250 words each)
> - Transactional PostgreSQL storage *before* external AI calls so failed requests never lose user text
> - Strict `<= 100`-word output enforcement in code + database `CHECK` constraints
> - JWT `jti` logout revocation, OpenAPI Swagger UI, Docker Compose, CI, and Playwright E2E checks.
> Happy to share the repo walkthrough and lessons learned on handling unreliable third-party AI APIs cleanly!

---

## 3. Core Technical Interview Questions & Crisp Answers

### JavaScript & TypeScript
1. **Why use `async/await` with `AbortController` when calling external APIs?**  
   External APIs can hang indefinitely; `AbortController` cancels stalled requests after a timeout (e.g., 25s -> HTTP `504`) instead of exhausting server connections.
2. **Why does TypeScript help when building full-stack apps with AI tools?**  
   Static types catch mismatched API payloads (`string` vs `number`, missing fields) at compile time instead of failing silently in production.

### React & State Management
3. **Why keep `useMemo` pure and avoid mutating variables or calling `setState` synchronously in `useEffect`?**  
   React expects render calculations to be pure for predictable re-renders and React StrictMode/Concurrent safety; effects should synchronize external async work with cleanup flags (`let active = true`).
4. **When do you use local `useState` vs React Context vs Redux Toolkit?**  
   `useState` for component-local form/UI inputs (`DashboardPage` textareas), Context for lightweight app-wide auth session (`AuthContext`), and Redux Toolkit for complex multi-screen cached domain state (`BillCraft` clients/invoices).

### Node.js, Express & REST APIs
5. **Why validate on both React and Express?**  
   Frontend validation improves UX immediately; backend validation protects data integrity against `curl`, Postman, or tampered clients.
6. **How did you implement real logout with stateless JWTs?**  
   Each JWT carries a unique `jti` UUID. `POST /api/auth/logout` stores that `jti` in PostgreSQL `revoked_tokens`, and `auth.middleware.js` rejects revoked tokens with `401`.

### SQL & Databases
7. **Why normalize `submission_texts` into 10 rows instead of columns `text_1`..`text_10`?**  
   Normalized rows obey 1NF, let a single `CHECK (word_count BETWEEN 150 AND 250)` constraint protect all 10 passages, and simplify ordering via `UNIQUE (submission_id, position)`.
8. **Why store money in integer paise instead of `FLOAT`/`DECIMAL` JS numbers?**  
   JavaScript IEEE-754 floats suffer rounding errors (`0.1 + 0.2 !== 0.3`). Integer paise (`Math.round` at boundaries) keep totals exact.

### Testing & DevOps
9. **How do you test AI features deterministically in CI without spending API credits?**  
   Inject a mock provider into `createAIService({ callProvider })` to test `<=100`-word condensation, deterministic truncation, empty responses (`502`), timeouts (`504`), and `429` retries reliably, then verify live keys separately.

---

## 4. Daily DSA & SQL Practice Plan (45 Minutes / Day)
- **Mon/Wed/Fri (DSA — 2 problems/day):** Arrays & Hashing -> Two Pointers -> Sliding Window -> Binary Search -> Stack/Queue -> Linked List -> Trees (BFS/DFS). Focus on explaining time/space complexity ($O(n)$, $O(\log n)$).
- **Tue/Thu (SQL — 3 queries/day):** `INNER`/`LEFT JOIN`, `GROUP BY` + `HAVING`, `COUNT/SUM`, CTEs (`WITH`), `ROW_NUMBER() OVER (PARTITION BY ...)`, and indexing basics.
- **Sat (Mock/Code Walkthrough):** Explain one file from `Task_tech` or `BillCraft` aloud in 3 minutes + 1 debugging drill.
