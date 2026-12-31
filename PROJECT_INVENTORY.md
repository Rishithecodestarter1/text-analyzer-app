# Project Inventory — Workspace & Authorized GitHub Repositories

**Prepared:** 2026-12-24  
**Developer:** Rishi Nandan Choudhary (`Rishithecodestarter1`)  
**Active Workspace Inspected:** `c:\Users\kumar\Documents\Task_tech`  
**Other Local Repositories Inspected (Read-Only):** `C:\Users\kumar\Documents\All_Docs_Projects\billcraft`, `C:\Users\kumar\Documents\All_Docs_Projects\queueless`, `C:\Users\kumar\Documents\All_Docs_Projects\rishi-vanilla-portfolio`, `C:\Users\kumar\Documents\All_Docs_Projects\Shoppyglobe`  
**Authorized GitHub Account:** `Rishithecodestarter1` (21 repositories inspected via `gh api`)

---

## 1. Summary Inventory Table

| # | Project / Repository | Location / Visibility | Primary Stack | Current Status | Portfolio Value | Recommended Action |
|---|---|---|---|---|---|---|
| 1 | **Task_tech** (`Techmiss3 Text Analyzer App`) | Local (`c:\Users\kumar\Documents\Task_tech`), No GitHub remote yet | React 19, Vite 6, JS, Express 4, PostgreSQL (`pg` + `PGlite`), Groq/Gemini SDKs, Playwright | Working & verified MVP (11 BE tests, 2 FE unit tests, 1 E2E test pass); lacks CI, Docker, TS, live deploy | **High** (strong AI + SQL supporting project) | Polish (CI, Docker, lint, tests), push with approval, deploy live as Supporting Project #1 |
| 2 | **BillCraft** | Local (`C:\Users\kumar\Documents\All_Docs_Projects\billcraft`) + GitHub Private | React 19, TypeScript, Vite, Redux Toolkit, Node/Express TS, Zod, PostgreSQL/`PGlite`, GitHub Actions | Weeks 5–6 Local MVP Complete (`bd8f1e3`, `24` BE + `14` FE + Playwright E2E CI) | **Highest** (flagship-grade real B2B fintech/ops problem) | **Primary 6–8 Week Flagship Project (Deploy Live Next)** |
| 3 | **QueueLess** | Local (`C:\Users\kumar\Documents\All_Docs_Projects\queueless`), No GitHub remote | React 19, TypeScript, Vite, Redux Toolkit, `createBrowserRouter`, Express, Socket.IO, planned MongoDB | Week 1 skeleton (health + queue summary smoke tests pass; DB/auth/booking/realtime not built) | Medium (good concept, duplicates BillCraft 6-week effort) | **Paused** to avoid splitting focus across two 6-week flagships |
| 4 | **rishi-vanilla-portfolio** | Local + GitHub Public + Live GitHub Pages (HTTP 200) | HTML5, CSS3, Vanilla JS, GitHub Pages | Live & clean, but all project cards say "Live Demo Coming Soon", outdated skill labels, missing BillCraft/Task_tech | **High** (live recruiter landing page) | Keep & upgrade iteratively once projects deploy; fix GitHub profile links |
| 5 | **InternShala-Youtube-Project** | GitHub Public | React 19, Vite 8, React Router 7, Axios, Express, MongoDB/Mongoose, JWT | Completed capstone with 16 seeded videos & runtime verification script; no automated test suite or live demo | **Medium-High** (shows MERN/MongoDB) | Keep as Supporting Project #2 (add tests/live demo or showcase MERN breadth) |
| 6 | **Shoppyglobe** | Local (`C:\Users\kumar\Documents\Shoppyglobe`) + GitHub Public | React 18, Redux Toolkit, Vite 8, Express 5, MongoDB/Mongoose, JWT | Local has messy nested folders & `work/*.txt` logs; GitHub repo has backend only, no automated tests or live demo | Medium (assignment overlap) | Refactor/clean structure OR keep secondary to `InternShala-Youtube-Project` |
| 7 | **junior-developer-training-coach** | GitHub Public | React, Vite, Tailwind CSS, Express, MongoDB/Mongoose, JWT | Working MERN MVP (tickets, bug logs, flashcards, 90-day roadmap); no automated tests or live demo | Medium | Optional supporting showcase or fold learning habits into workflow |
| 8 | **ev-charging-booking** | GitHub Public | HTML5, CSS3, JS ES Modules, Firebase Auth/Firestore/Storage, Google Maps | Template-ready static app; requires live Firebase config; no live demo | Low-Medium | Keep archived/secondary unless connected to live Firebase |
| 9 | **career-guidance-app** | GitHub Public | HTML5, CSS3, JS ES Modules, Firebase, GitHub Actions static check | Static pages + Firebase template + 20+ commits + static check CI; no live demo | Low-Medium | Keep secondary; older duplicate `career_guidance` can be archived |
| 10 | **Intervue_QA_Task** | GitHub Public | Python, Selenium-style CSS locators (`login_test.py`, `test_report.md`) | Small 3-file QA task | Low (superseded by Playwright E2E) | Keep as minor QA evidence or replace focus with Playwright + Supertest |
| 11 | **city-sky-navigator** | GitHub Private | React 18, TypeScript, Vite, Tailwind/shadcn-ui, Vitest (Lovable generated) | Frontend weather prototype | Low-Medium | Archive or keep private (AI-builder scaffold) |
| 12 | **job-ready-dev-projects** | GitHub Private | React 18, TypeScript, Vite, Supabase, Tailwind/shadcn-ui | Lovable portfolio prototype; **`.env` file committed directly in repo** | Low (**Security Risk**) | Remediate committed `.env` & archive (with approval) |
| 13 | **Legacy / Stub / Empty Repos** (`upgrad-eshop`, `club_dec_2025`, `ev-recharge-bunk`, `career_guidance`, `Internship_Projects`, `My_new_repo`, `local-projects`, `ebus-management-system`, `MY_Projects`, `Scoreboard`, `To---Do-New`) | GitHub Public & Private | Mixed / Empty | Empty repos (`ebus-management-system`, `MY_Projects`, `Scoreboard`, `To---Do-New`), README-only (`local-projects`), 2–4 file stubs (`My_new_repo`, `Internship_Projects`), 2024 CRA (`upgrad-eshop`), fork (`club_dec_2025`) | **Negative/Noise** on public profile | Clean up, archive, or make private (with Rishi's approval) |

---

## 2. Detailed 12-Point Inspection of Key Projects

### Project 1: `Task_tech` (`Techmiss3 Text Analyzer App`) — Active Workspace
1. **Purpose:** Allow authenticated users to submit 10 text passages (150–250 words each) for a single combined AI synthesis (Common Themes, Overall Tone, Key Takeaways) strictly capped at ≤ 100 words, with personal submission history.
2. **Problem Solved:** Enforces strict input validation across both browser and server, preserves large user inputs if an upstream LLM fails, and guarantees hard output length limits even when LLMs overshoot prompt instructions.
3. **Technologies:** React 19, Vite 6, JavaScript (JSX), React Router 7, Vanilla CSS, Node.js 24, Express 4, `pg`, `@electric-sql/pglite`, `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `groq-sdk`, `@google/genai`, `swagger-ui-express`, `node:test`, `supertest`, `@playwright/test`.
4. **Already Implemented:**
   - Normalized PostgreSQL schema (`users`, `revoked_tokens`, `submissions`, `submission_texts`, `analyses`) with UUID PKs, `ON DELETE CASCADE`, `UNIQUE`, and `CHECK` constraints (`backend/migrations/001_initial_schema.sql`).
   - JWT authentication with `jti` token revocation on logout (`auth.service.js`, `auth.middleware.js`).
   - Shared `countWords` logic (`150–250` words) and 3-layer `<= 100` word enforcement (prompt + condensation retry + `enforceWordLimit`).
   - Failed-submission preservation (`status = 'failed'`) and one-click retry (`POST /api/submissions/:id/retry`).
   - OpenAPI 3.0 Swagger docs (`/api-docs`), Playwright E2E suite (`1 passed`), 11 backend tests, 2 frontend unit tests, production Vite build, `0` prod `npm audit` vulnerabilities.
5. **Incomplete:**
   - Live LLM API key verification (tested with mock `createAIService` when keys are absent).
   - Cloud deployment (Render/Vercel/Neon configs exist, not yet deployed live).
   - No GitHub remote configured (`git remote -v` empty).
   - No CI pipeline (`.github/workflows/` absent), no ESLint script, no Dockerfile/Docker Compose.
   - Missing root `PRD.md`, `API.md`, `DATABASE.md`, `SECURITY.md`, `TESTING.md`, `DEPLOYMENT.md`, `ARCHITECTURE.md`, `PORTFOLIO_CASE_STUDY.md`.
6. **Broken / Minor Defects Observed:**
   - `retryFailedSubmission` in `backend/src/services/submission.service.js` does not reject submissions already in `'processing'` state (vulnerable to concurrent duplicate retry clicks at API level).
   - `frontend/src/index.css` needs explicit `:focus-visible` ring styling check and responsive polish verification.
   - Default Gemini model in `env.js` / `render.yaml` (`gemini-4-hydrogen`) is environment-specific and should be documented clearly as configurable via `GEMINI_MODEL`.
7. **Unnecessarily Complicated:** Very clean and straightforward! Minimal over-engineering.
8. **Missing Features (for portfolio polish):** ESLint checks, GitHub Actions CI, Docker containerization (`Dockerfile` + `docker-compose.yml`), TypeScript (optional future upgrade or kept JS while flagship uses TS), live demo link, submission pagination/search if history grows.
9. **What Can Be Improved:** Add CI workflow, ESLint, Docker Compose for Postgres + backend + frontend, concurrent retry guard, security headers/docs, and deploy live after approval.
10. **Portfolio Value:** **High as a Supporting Project** — demonstrates real AI engineering safeguards, PostgreSQL transactions, JWT revocation, Swagger, and Playwright E2E.
11. **Can Rishi Explain & Maintain It?** Yes, with structured mentoring! `docs/BEGINNER_GUIDE.md` and `docs/INTERVIEW_PREPARATION.md` already exist, though Rishi still needs hands-on exercises to master backend transactions, middleware, and Playwright.
12. **Potential to Become Professional:** **Yes** — already near production-ready as a compact supporting project; less broad than `BillCraft` as a primary flagship.

---

### Project 2: `BillCraft` (`C:\Users\kumar\Documents\billcraft` / `Rishithecodestarter1/billcraft`)
1. **Purpose:** GST-aware B2B invoicing, gap-free fiscal-year sequential invoice numbering, and idempotent payment reconciliation platform for Indian freelancers and small agencies.
2. **Problem Solved:** Prevents floating-point currency rounding bugs (`paise` integers), intra-state (`CGST + SGST`) vs inter-state (`IGST`) tax errors, concurrent invoice number collisions, post-issuance tampering, and duplicate payment logs.
3. **Technologies:** React 19, TypeScript, Vite, Redux Toolkit, React Router, Node.js, Express, TypeScript, Zod, PostgreSQL (`pg` + `@electric-sql/pglite`), Vitest, Supertest, React Testing Library, GitHub Actions CI.
4. **Already Implemented:** Week 1 Day 1 scaffold (`domain/money.ts` GST & integer-paise math, `001_initial_schema.sql`, Zod env validation, `/api/health`, `/api/domain/preview-tax`, Redux shell + `OverviewPage`, 13 backend + 3 frontend tests passing, GitHub Actions CI active, full Week 1 docs).
5. **Incomplete:** Weeks 2–6 (JWT Auth + `jti` revocation, Workspace multi-tenant RBAC, Client CRUD, Draft/Issue/Void invoice state machine, `FOR UPDATE` sequential numbering, Idempotent payments, Share-token public view, Swagger, Playwright E2E, Live deployment).
6. **Broken:** Nothing broken in Day 1 scope (all 13 backend + 3 frontend tests pass today).
7. **Unnecessarily Complicated:** Well-scoped for a 6-week build; requires strict step-by-step mentoring so Rishi learns TypeScript and SQL transactions without overwhelm.
8. **Missing Features:** All core transactional workflows (scheduled across Weeks 2–6).
9. **What Can Be Improved:** Follow the 42-day roadmap consistently without jumping to competing projects like `QueueLess`.
10. **Portfolio Value:** **Highest** — aligns directly with Indian SaaS/fintech hiring requirements (`TypeScript`, `React`, `Redux Toolkit`, `Node`, `PostgreSQL`, `SQL transactions`, `Idempotency`, `RBAC`, `CI/CD`).
11. **Can Rishi Explain & Maintain It?** Currently in Week 1 — he still needs guided walkthroughs and coding exercises on TypeScript, Redux Toolkit, and SQL locks as each week is built.
12. **Potential to Become Professional:** **Excellent — Best Flagship Candidate.**

---

### Project 3: `QueueLess` (`C:\Users\kumar\Documents\queueless`)
1. **Purpose:** Clinic token and appointment booking system with live queue updates via Socket.IO.
2. **Problem Solved:** Prevents clinic double-booking and waiting-room uncertainty.
3. **Technologies:** React 19, TypeScript, Redux Toolkit, `createBrowserRouter`, Express, Socket.IO, planned MongoDB/Mongoose.
4. **Already Implemented:** Week 1 skeleton (`/api/health`, `/api/queue/summary` date validation, 6 backend smoke tests, frontend router shell).
5. **Incomplete:** ~90% (no MongoDB connection, no auth/roles, no booking/double-booking logic, no Socket.IO events, no GitHub remote, no browser tests).
6. **Broken:** None in skeleton, just early-stage.
7. **Unnecessarily Complicated:** Running `QueueLess` alongside `BillCraft` duplicates effort on two simultaneous 6-week builds.
8. **Missing Features:** Database, auth, booking, real-time queue, tests, deployment.
9. **What Can Be Improved:** Pause cleanly while focusing on `BillCraft` + finishing `Task_tech` quick wins.
10. **Portfolio Value:** Medium — strong idea, but inferior to `BillCraft` on relational SQL (`PostgreSQL`) demand in India.
11. **Can Rishi Explain & Maintain It?** Week 1 only.
12. **Potential to Become Professional:** Yes, if pursued later; **should be paused now** in favor of one flagship (`BillCraft`).

---

### Project 4: `rishi-vanilla-portfolio` (`Rishithecodestarter1/rishi-vanilla-portfolio`)
1. **Purpose:** Recruiter-facing personal developer portfolio hosted on GitHub Pages.
2. **Problem Solved:** Presents Rishi's bio, skills, certifications, resume, projects, and contact options in one accessible place.
3. **Technologies:** HTML5, CSS3 (modular stylesheets), Vanilla JS (`js/data.js` data-driven rendering), GitHub Pages.
4. **Already Implemented:** Responsive design, dark/light theme toggle, category filters, search, SEO tags/JSON-LD, certificates/resume assets, verified live URL (HTTP 200).
5. **Incomplete / Outdated:**
   - Every project card except the portfolio itself shows `"Live Demo Coming Soon"` (`liveDemo: ""`).
   - Does not showcase `Techmiss3 Text Analyzer App` (`Task_tech`) or `BillCraft` (once ready).
   - Still shows `"Planned / In Progress"` card (`BhashaSub`) which dilutes credibility.
   - Skill badges (`"React basics"`, `"SQL basics"`, `"TypeScript"` under "Currently Learning") lag behind his PostgreSQL/Playwright/Redux work once mastered.
   - Contact form relies on `mailto:` fallback because `FORMSPREE_ENDPOINT` is empty.
   - GitHub user profile (`Rishithecodestarter1`) has `bio: null`, `blog: ""` (portfolio URL missing!), and no Profile README (`Rishithecodestarter1/Rishithecodestarter1` does not exist).
6. **Portfolio Value:** **High** — serves as the central entry point for recruiters once backed by live deployed projects.

---

### Projects 5–7: Existing MERN / JS / QA Assignments
- **`InternShala-Youtube-Project` (Public, June 2026):** Complete MERN YouTube clone (React 19, Vite 8, React Router 7, Axios, Express, MongoDB/Mongoose, JWT, 16 seeded videos, comment CRUD, like/dislike, channel management, custom JWT secret utility, runtime verification script). Missing: automated unit/integration tests, GitHub Actions CI, live deployment. **Strong candidate for Supporting Project #2 (MERN showcase).**
- **`Shoppyglobe` (Local + Public GitHub, June 2026):** Local folder contains both `shoppyglobe/` React+Redux Toolkit frontend and messy nested `shoppyglobe-backend/shoppyglobe-backend/` + `work/*.txt` debug logs; GitHub repo only has backend files, no frontend, no automated tests, no live demo. Needs cleanup or consolidation behind `InternShala-Youtube-Project`.
- **`junior-developer-training-coach` (Public, July 2026):** Full-stack MERN learning app (tickets, bug logs, flashcards, roadmap). Good product thinking, lacks tests/CI/live deploy.
- **`ev-charging-booking` & `career-guidance-app` (Public, June 2026):** Vanilla JS + Firebase Hosting/Firestore templates. Good documentation and static check CI (`career-guidance-app`), but only placeholder Firebase config (`No live demo`).
- **`Intervue_QA_Task` (Public, May 2025):** 3-file Python login script; small QA artifact.
- **`job-ready-dev-projects` (Private, Mar 2026):** Lovable React+TS+Supabase prototype containing a **committed `.env` file** (security exposure risk — remediate before ever sharing or keep deleted/scrubbed).
- **Empty / Stub Public Repos (`ebus-management-system`, `MY_Projects`, `local-projects`, `My_new_repo`, `Internship_Projects`, `upgrad-eshop`, `career_guidance`, `ev-recharge-bunk`):** Create clutter on `Rishithecodestarter1`'s public GitHub profile and weaken recruiter first impressions.

---

## 3. Newly Analyzed Folder, Archives & Spec (`2026-12-31`)

### A. Bootcamp Lecture Repository (`c:\Users\kumar\Downloads\club_dec_2025-main`)
- **Identity & Provenance:** Unzipped copy (no `.git`) of an instructor-led MERN cohort repository (`Lecture-2` through `Lecture-19`, matching the `club_dec_2025` fork already on GitHub).
- **Progression Covered:** React fundamentals (`Lecture-2`–`Lecture-10`: components, props, `useState`, hooks, React Router), Swiggy clone frontend (`Lecture-11`–`Lecture-13`: Axios live Swiggy API calls, Context/prop drilling, React Router, Redux Toolkit `cartSlice`), Node built-ins (`Lecture-14`–`Lecture-15`: `fs`, `os`), Express MVC (`Lecture-16`), and Swiggy backend (`Lecture-17`–`Lecture-19`: Express + Mongoose + `bcrypt` + `jsonwebtoken` routes/controllers/models).
- **Security & Engineering Audit Findings:**
  - **Critical Security Leak:** `Lecture-17/swiggy_01/index.js`, `Lecture-18/swiggy_02/index.js`, and `Lecture-19/swiggy_03/index.js` hardcode a live MongoDB Atlas connection URI and password directly in source code; `Lecture-19/swiggy_03/middleware/verify.js` and `controllers/user.controller.js` hardcode the JWT secret (`'shhhhh'`).
  - **Portfolio Value:** **Low (Cohort Reference Only)** — classroom trace code (`console.log(req)` in `verify.js`, `map()` without React `key` in `RestaurantDetails.jsx`, unvalidated `req.body` into `findByIdAndUpdate`, `404`/`409` status mix-ups in `login`). Should stay archived as study reference, never pitched as flagship portfolio work or re-pushed with credentials.

### B. Uploaded Archive Bundle (13 `.zip` Files — 12 Unique Projects)
1. **`Weatherapp-rishinandan1431@gmail.com.zip` (`WeatherNow Dashboard`):** Plain HTML5 + Tailwind CDN + Vanilla JS (`496` lines) + custom CSS animations integrating OpenWeatherMap Current + 5-Day Forecast, Geolocation, `localStorage` recent cities, `C`/`F` toggle, heat warning (`>40C`), and inline error handling. **Finding:** Works cleanly as a beginner frontend showcase (`Keep & Polish`), but **hardcodes the OpenWeather `API_KEY` directly in client-side `script.js`** and uses sequential `fetchJson` calls + raw `innerHTML` templating. Needs `.env` / proxy note or key removal before showcasing cleanly.
2. **`portfolio-submission-rishinandan1431@gmail.com.zip` (`portfolio-submission/`):** Older static HTML+CSS portfolio containing placeholder Unsplash project cards (`"All the projects are mentioned are dummy and yet have to be created in future"`) plus personal certificates and PDFs. **Finding:** Fully superseded by `C:\Users\kumar\Documents\rishi-vanilla-portfolio` (which already contains the `assets/certificates/` and `assets/images/profile.jpeg` files). Archive cleanly.
3. **10 Scrimba Practice Zips (plus 1 exact duplicate `Scrim-s02ti16.zip`, SHA-256 `8B0993AAA6F8`):**
   - *Completed / Functional Vanilla JS Exercises:* `Scrim-s02tj9e.zip` (**Twimba** X-clone with likes/retweets/replies/UUIDs, `innerHTML` XSS risk on raw tweet input), `Scrim-s02ti16.zip` (**Cookie Consent Modal** prank with hover button swap, duplicate copy uploaded twice), `Scrim-s01ribe.zip` (**Emoji Fighter** random picker), `Scrim-s01ua9r.zip` & `Scrim-s01uaas.zip` (**Leads Tracker Chrome Extension** v1 input list and v2 `localStorage` + `chrome.tabs` Manifest V3).
   - *Starter / Unfinished Scrimba Templates:* `Scrim-s02tj66.zip` (**Restaurant Ordering** — `index.js` is `0` bytes, starter `data.js` only; uploaded twice identically), `Scrim-s04bq1i.zip` (**Random Password Generator** — `generateRandomPassword()` logs to console only, `<h1></h1>` UI unwired), `Scrim_Project.zip` (**Personal Site** — Per Harald Borgen template HTML still in place, Challenge 2 CSS-var JS updated), `Scrim-s027ic2.zip` (**Business Card** — Per Harald Borgen HTML/CSS), `Scrim-s02t90e.zip` (**Space Exploration** static CSS hero).
4. **Batch-2 Scrimba Archives (`Scrim-s02tiiq.zip`, `Scrim-s02tiqc.zip`, `Scrim-s01pthf.zip`, plus duplicates):**
   - `Scrim-s02tiiq.zip` (`~0fm`, `39.4 MB`) & `Scrim-s02tiqc.zip` (`~0fk`, `39.4 MB`): Both are **Pumpkin's Purrfect Meme Picker** (emotion radio groups + "Animated GIFs only" filter + modal image display; identical code differing only in `package.json` metadata). **Bugs found:** clicking "Get Image" before selecting any emotion throws `TypeError` (`getMatchingCatsArray()` returns `undefined`), and `.meme-modal` is hardcoded to `420px` width (overflows mobile screens).
   - `Scrim-s01pthf.zip` (`sha256:67359CE95B63`): **HTTP Fetch & Quiz Exercise** (`fetch` to `jsonplaceholder/posts` logging JSON to console without error handling, plus accurate handwritten answers in `quiz.md` on HTTP, protocols, `https`, and `GET`).
   - Re-uploaded exact SHA-256 duplicates also confirmed: `Scrim-s02tj9e.zip` (`A5CCBB083536`, Twimba) and `Scrim-s02tj66.zip` (`355716442AD0`, empty Restaurant Ordering template).
   - **Portfolio Value:** **Practice Archive Only** (`Leads Tracker`, `Meme Picker`, and `Twimba` are good early DOM/browser-API stepping stones, while `BillCraft` + `Task_tech` + `rishi-vanilla-portfolio` represent Rishi's real hireable tier).

### C. Attached Spec PDF (`MASTER PROMPT — React To-Do List Application (Vite 7)`)
- **Identity:** 26-page graded academic assignment specification requiring `npm create vite@7 todo-list-app -- --template react` (`"vite": "^7.x.x"`), 4 React components (`App.jsx` owning all state/handlers, `Header.jsx`, `ToDoList.jsx`, `ToDoItem.jsx`), plain `index.css`/`App.css`, exact `README.md`, 5+ meaningful commits, public GitHub repo (potentially mapping to existing empty repo `To---Do-New`), and 9 manual test scenarios.
- **Status (Completed Locally `2026-12-31`):** Rebuilt `C:\Users\kumar\Documents\All_Docs_Projects\Internshala Projects Submissions\todo-app` strictly to the Vite 7 PDF spec (`Header`, `ToDoList`, `ToDoItem`, empty initial state, `"Add Task"`, `disabled` Edit on completed tasks, inline edit/save/cancel, `src/App.css`, responsive CSS, `public/vite.svg`, full `README.md`), created 6 progressive commits (`8ee072a`), verified ESLint `0`, `vite build` `468ms`, `0` prod audit vulns, and all 9 Chromium Playwright scenarios (`0` console/HTTP errors, `375x812` zero overflow). Ready to push when Rishi specifies whether to unarchive/push to `To---Do-New` or a new public repo.

### D. `All_Docs_Projects` Consolidated Audit (`2026-12-31`)
- **`online-library` (`Internshala Projects Submissions\online-library`):** Restored `Setup Instructions` in `README.md`, added `AddBook` `<form onSubmit>` guard, upgraded `react-router-dom@^7.18.8` (`0` audit vulns), verified ESLint `0`, build `952ms`, Playwright E2E across Home/Browse/Details/AddBook/headerless-404, and committed cleanly (`57d7746`).
- **`smart-solar-ems` (`All_Docs_Projects\smart-solar-ems`):** Phase 1 domain engine + architecture specs complete (`11/11` `energyMath.js` tests); awaiting Rishi's Phase 1 5-question check and Docker Desktop/Python setup per `.agents/rules/mentor-and-pacing.md`.
- **`Shoppyglobe` (`All_Docs_Projects\Shoppyglobe\shoppyglobe`):** Frontend ESLint (`0`) and Vite build (`106ms`, `42` modules) pass; `shoppyglobe-backend-submission` verified free of committed `.env`. Do not push to external remote `InternShala-Sumits.git` without Rishi's approval.
- **`rishi-portfolio` (`All_Docs_Projects\rishi-portfolio`):** React 19 + Vite 8 secondary portfolio builds cleanly (`oxlint` `0`, build `524ms`); `rishi-vanilla-portfolio` (`817f655`) remains the primary live GitHub Pages portfolio.
