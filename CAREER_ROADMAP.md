# Career Roadmap & Project Portfolio Strategy

**Developer:** Rishi Nandan Choudhary (B.Tech CSE, 2020)  
**Target Market:** India (Bengaluru, Hyderabad, Pune, Chennai, NCR, Remote India)  
**Created:** 2026-12-24  

---

## 1. Primary Career Direction (Consistent Target)

**Primary Role Target:** **Full-Stack Developer (TypeScript, React, Node.js, PostgreSQL)**  
**Secondary / Adjacent Roles to Apply For:**
1. **Junior Software Engineer / Associate Software Engineer / SDE-1** (Full-stack / Backend-leaning JS/TS + SQL)
2. **React Frontend Developer** (React + Redux Toolkit + TypeScript)
3. **SDET / QA Automation Engineer (TypeScript/JavaScript + Playwright + API/SQL)** — strong bridge leveraging QSpiders QA training + real Playwright/Supertest automation built in our projects.

### Why This Direction Fits Best (No Flip-Flopping)
- **Matches your existing base:** You already know JavaScript, React, Redux Toolkit, Node.js, Express, MongoDB, SQL basics, Git/GitHub, and manual/API testing.
- **Matches India's highest-demand junior intersection:** Market research (`INDIA_JOB_MARKET_RESEARCH.md`) shows TypeScript (#1 on GitHub Octoverse), React, Node.js, PostgreSQL/SQL, automated testing, Docker, and Git/CI are consistently listed across startup (Wellfound, Ashby, Cutshort), GCC, and mid-size SaaS hiring (`Zerodha`, `Razorpay`, `Freshworks`, `Rankwatch`, `AiPrise`, `Plane`).
- **Consistency Rule:** Do **not** pivot to unrelated tracks (e.g., pure data science, Android, Java Spring Boot from scratch) while completing this 6–8 week roadmap. Build deep mastery in **TypeScript + React/Redux + Node/Express + PostgreSQL + Automated Testing + Docker/CI**.

---

## 2. Portfolio Project Strategy (One Flagship + 2 Supporting Projects)

Too many partial assignments dilute credibility. We will focus strictly on **1 flagship** and **2 supporting projects** plus your live portfolio site:

| Slot | Project | Decision | Why This Decision |
|---|---|---|---|
| **Flagship (6–8 Weeks)** | **BillCraft** (`Rishithecodestarter1/billcraft`) | **Complete & Expand (Primary Priority)** | Solves a real Indian B2B fintech/business operations problem (GST `CGST+SGST` vs `IGST`, integer-paise arithmetic, `FOR UPDATE` sequential invoice numbers, idempotent UPI/NEFT payments, multi-tenant RBAC). Uses **TypeScript end-to-end + React + Redux Toolkit + Express + PostgreSQL + CI** — matching top employer expectations. Currently cleanly scaffolded at Week 1 Day 1. |
| **Supporting #1 (Quick Win)** | **Techmiss3 Text Analyzer App** (`Task_tech`, active workspace) | **Harden, Containerize, Deploy Live** | Already passes 11 backend tests, 2 frontend unit tests, Vite build, and Playwright E2E. Adding ESLint, CI, Docker, and deploying live (Neon + Render + Vercel) gives you a **verified AI + PostgreSQL full-stack live demo within days** without delaying `BillCraft`. |
| **Supporting #2 (MERN Breadth)** | **MERN YouTube Clone** (`InternShala-Youtube-Project`) *or refactored* `ShoppyGlobe` | **Maintain & Add Minimal Automated Tests** | Demonstrates MongoDB + Mongoose + React + JWT breadth alongside PostgreSQL. Prefer `InternShala-Youtube-Project` (cleaner repo structure & docs) or clean `Shoppyglobe` if preferred. |
| **Portfolio Hub** | **rishi-vanilla-portfolio** (`rishi-vanilla-portfolio`) + GitHub Profile | **Upgrade Iteratively** | Live at GitHub Pages; update once `Task_tech` and `BillCraft` are deployed so every featured card has a real live demo link. |
| **Paused / Archived** | **QueueLess**, **BhashaSub**, `ebus-management-system`, `MY_Projects`, `local-projects`, `My_new_repo`, `job-ready-dev-projects` | **Pause / Clean Up (With Approval)** | Pausing `QueueLess` prevents splitting effort across two 6-week projects. Archiving/hiding empty public repos removes recruiter noise. Remediating `.env` in `job-ready-dev-projects` eliminates security exposure. |

---

## 3. Phased 8-Week Execution & Learning Roadmap

### Phase 0 (Days 1–3): Onboarding, Stabilization & Quick Live Win (`Task_tech`)
- [x] Complete project inventory, technical audit, India market research, and reusable `portfolio-career-engineer` skill.
- [ ] Harden `Task_tech` (ESLint, CI, Docker/Compose, focus styles, retry concurrency guard, docs) — executing safe tasks right now.
- [ ] With Rishi's approval: push `Task_tech` to GitHub, deploy live to Neon + Render + Vercel, verify live endpoints + E2E.
- [ ] Rishi completes onboarding exercise & code walkthrough of `Task_tech`.

### Phase 1 (Weeks 2–4): Core Engineering on Flagship `BillCraft` + Daily DSA/SQL
- **Week 2:** `BillCraft` Auth (`register`, `login`, `logout` with `jti` revocation, `authSlice`, protected routes, Supertest auth suite).
- **Week 3:** Multi-tenant Workspaces, RBAC (`owner`/`accountant`/`viewer`), Client CRUD, OpenAPI `/api-docs`.
- **Week 4:** Draft Invoices, Atomic Sequential Issuance (`SELECT ... FOR UPDATE`), Idempotent Payments (`Idempotency-Key`), Voiding & Audit Log, Public Share Token View.
- **Parallel Habit (45 mins/day):** Solve 2–3 foundational DSA problems/day (Arrays, Strings, HashMaps, Two Pointers, Sliding Window, Binary Search, Trees/BFS-DFS) + 3 SQL queries/day (`JOIN`, `GROUP BY`, CTEs, Window functions).

### Phase 2 (Weeks 5–6): Verification, Deployment, Portfolio & Applications Begin
- **Week 5:** `BillCraft` Playwright E2E, security hardening, `npm audit`, live deployment (Neon + Render + Vercel) after approval.
- **Week 6:** Refactoring, Rishi's independent feature challenge on `BillCraft`, live screenshots, `PORTFOLIO_CASE_STUDY.md`.
- **Update Portfolio & GitHub:** Add live demos for `BillCraft` and `Task_tech` to `rishi-vanilla-portfolio`, create `Rishithecodestarter1` Profile README, pin top 4 repos, clean up stub repos (with approval).
- **Start Job Applications (at MVP milestone):** Apply to 15–25 targeted roles/week across Wellfound, LinkedIn, Naukri, Instahyre, Cutshort, and company portals (`Zerodha`, `Razorpay`, `Zoho`, `Freshworks`, startups).

### Phase 3 (Weeks 7–8): Supporting Project Polish, Mock Interviews & Active Hiring Loop
- Add Supertest/CI checks to `InternShala-Youtube-Project` (or `Shoppyglobe`) and deploy live if useful.
- Complete 4 structured mock interviews (Architecture/Project Defense, JS/TS/React, Node/SQL/System Design, Live Debugging + DSA).
- Iterate on resume, recruiter outreach, and interview feedback until hired.

---

## 4. Measurable Job-Readiness Criteria ("Ready to Apply")
You do **not** wait for perfection—start applying as soon as:
1. `Task_tech` is live-deployed, tested, and linked on your portfolio (Phase 0).
2. `BillCraft` reaches working MVP (Auth + Workspace + Client + Invoice Issue + Payment) with passing tests and live demo (Week 5).
3. You can explain auth (`bcrypt` + JWT `jti`), SQL transactions (`BEGIN/COMMIT/FOR UPDATE`), word/money validation, and bug fixes clearly without reading notes.
