---
name: portfolio-career-engineer
description: >-
  Autonomous senior software engineering, QA, DevOps, GitHub, portfolio, and
  mentoring workflow. Use when auditing projects, researching job market demand,
  planning full-stack builds, implementing features, running verification suites,
  managing GitHub repositories, deploying apps, updating portfolios, teaching
  concepts, or maintaining session continuity logs.
---

# Portfolio Career Engineer Workflow

Follow this end-to-end engineering and mentoring procedure to turn Rishi's existing assignments and flagship build into verified, deployable, interview-defensible software.

## 1. Understand & Audit Before Modifying
1. Check `PROJECT_STATE.md`, `TASK_TRACKER.md`, `NEXT_STEPS.md`, `PROMPT_MASTER.md`, and `git status`.
2. Read the audit criteria in [Project Audit Guide](./references/project-audit.md).
3. Inspect existing code, package manifests, SDK `.d.ts` declarations vs upstream docs, `render.yaml`/`vercel.json`/`trust proxy`/rate-limiter parity, database schemas, tests, and GitHub state before changing files.
4. Keep `PROJECT_INVENTORY.md` and `TECHNICAL_AUDIT.md` accurate whenever projects are added, retired, or upgraded.
5. **Mode A vs Mode B Routing:** Default to advancing `BillCraft -> Task_tech -> rishi-vanilla-portfolio` (Mode A). When a brand-new project brief is provided (Mode B), default to `TypeScript + React 19 + Redux Toolkit + Vite + Node/Express + Zod + PostgreSQL/PGlite + Playwright` and ask before creating brand-new public GitHub repos.

## 2. Align Work With Real Market Demand
1. Validate feature and stack priorities against `INDIA_JOB_MARKET_RESEARCH.md` and `CAREER_ROADMAP.md`.
2. Focus effort on **one primary flagship** (`BillCraft`) plus **2–3 supporting projects** (`Task_tech`, `InternShala-Youtube-Project`, `rishi-vanilla-portfolio`); avoid spawning extra unrequested repositories and keep `QueueLess` paused until `BillCraft` is live.
3. Maintain **Anti-AI-Slop** UI & documentation craft: restrained editorial/product design, semantic accessible HTML, no generic gradients/animations/buzzwords, and single-line clean `375x812` mobile typography.

## 3. Plan & Architect Cleanly
1. Follow [Software Architecture Standards](./references/software-architecture.md) and [Coding Standards](./references/coding-standards.md).
2. Enforce [Security Standards](./references/security-standards.md) at every boundary (env validation, hashing, JWT revocation, authorization checks, rate limiting, secret hygiene).
3. Document significant architecture trade-offs in `TECHNICAL_DECISIONS.md` and project specs (`PRD.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`).

## 4. Implement & Verify Every Change
1. Write clean modular code in small reversible increments.
2. Follow [Testing Standards](./references/testing-standards.md): run lint, typechecks (where configured), unit tests, API integration tests, production build, and browser/Playwright checks after final edits.
3. Record exact commands, outcomes, and remaining limitations in `TEST_REPORT.md` and `TESTING.md`.

## 5. Maintain GitHub, CI/CD & Deployments
1. Follow [GitHub Workflow](./references/github-workflow.md): review `git diff`, scan for secrets, commit genuine working increments with Conventional Commits, and keep CI green.
2. Follow [Deployment Standards](./references/deployment-standards.md): verify free-tier limits first, test health checks and logs, and ask approval before public production releases or paid plans.

## 6. Upgrade Portfolio & Mentor Rishi
1. Follow [Portfolio Standards](./references/portfolio-standards.md) to keep project cards honest, screenshot-backed, and linked to real live demos.
2. Follow [Mentoring Method](./references/mentoring-method.md) and [Interview Preparation Guide](./references/interview-preparation.md): explain real project files in plain language, give bounded coding exercises (`INDEPENDENT_CODING_EXERCISES.md`), ask one question at a time, and update `LEARNING_GUIDE.md`, `JOB_PREPARATION.md`, and `INTERVIEW_PROGRESS.md`.

## 7. Close Every Session Cleanly
Update `PROJECT_STATE.md`, `TASK_TRACKER.md`, `DAILY_PROGRESS.md`, `NEXT_STEPS.md`, and `TEST_REPORT.md` with honest verification status and exact next actions.
