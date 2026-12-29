# Master Task Tracker

## Phase 0 — Onboarding, Audit, Market Research, GitHub Cleanup & Portfolio Upgrade
- [x] Inspect local toolchain, `Task_tech`, local projects, and 21 GitHub repositories
- [x] Create `PROJECT_INVENTORY.md`, `TECHNICAL_AUDIT.md`, `INDIA_JOB_MARKET_RESEARCH.md`, `CAREER_ROADMAP.md`
- [x] Create `AGENTS.md` and reusable `.agents/skills/portfolio-career-engineer/` skill + 10 reference manuals
- [x] Harden `Task_tech` (`409` retry guard, ESLint, React 19 fixes, `:focus-visible`, Docker/Compose, CI) & verify all checks
- [x] Upgrade `Task_tech` to `@google/genai@^3.12.0` Interactions API (`gemini-3.5-flash-lite`) + add Stateful Follow-Up Q&A (`002_submission_followups.sql`, `FollowUpPanel.jsx`, `17` BE + `3` FE + Playwright E2E verified locally)
- [x] Push `Task_tech` to `https://github.com/Rishithecodestarter1/text-analyzer-app` and verify GitHub Actions CI passes
- [x] Create `Rishithecodestarter1/Rishithecodestarter1` Profile README, make private/archive 10 empty/stub repos, scrub `.env` from `job-ready-dev-projects`
- [x] Update `rishi-vanilla-portfolio` with `text-analyzer-app`, `BillCraft`, updated skills, browser-verify, and push live
- [ ] Rishi updates GitHub profile `bio` & `blog` link (requires GitHub Settings or `gh auth refresh -s user`)
- [ ] Rishi completes Onboarding Question #1 + Exercise 1 (`INDEPENDENT_CODING_EXERCISES.md`)
- [ ] Rishi signs into Neon + Render + Vercel (and sets Groq/Gemini API key) to deploy `text-analyzer-app` live

## Phase 1 — Flagship `BillCraft` Build (Weeks 2–4)
- [x] Pause `QueueLess` cleanly and complete `BillCraft` Week 2 Auth (`register`, `login`, `logout` `jti` revocation, `me`, `authSlice`, `ProtectedRoute`, `LoginPage`, `RegisterPage`, 14 BE + 6 FE tests + browser check)
- [x] Week 3: Multi-tenant Workspaces, RBAC (`owner`/`accountant`/`viewer`), Client Directory, OpenAPI `/api-docs`
- [x] Week 4: Draft Invoices, Atomic Sequential Issuance (`FOR UPDATE`), Idempotent Payments, Audit Events, Public Share Portal, Financial Summary (`19` BE + `13` FE + Playwright E2E merged to `main`)

## Phase 2 — Verification, Deployment, Portfolio & Job Applications (Weeks 5–8)
- [ ] `BillCraft` Playwright E2E, security audit, and live deployment (Neon + Render + Vercel)
- [ ] Add live deployed URLs to `rishi-vanilla-portfolio`
- [ ] Launch targeted India job applications (15–25/week) + 4 mock technical interviews
