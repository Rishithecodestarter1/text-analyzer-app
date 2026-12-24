# Testing Standards

## 1. Testing Pyramid
Every production-grade project must verify behavior across four layers:
1. **Static Checks:** Linting (`eslint`) and typechecking (`tsc --noEmit` for TS repos).
2. **Unit Tests:** Pure domain rules, validation boundaries, word/money math, error guards, and mockable external API wrappers (timeouts, retries, malformed outputs).
3. **API Integration Tests (`supertest`):** Real HTTP routes against PostgreSQL or embedded `@electric-sql/pglite` verifying migrations, constraints, auth, token revocation, user isolation (`403`), boundary validation (`400`), and recovery paths.
4. **Frontend & Browser E2E Tests:** Component tests (React Testing Library) + Playwright end-to-end journeys covering real rendering, form validation, API requests, console error count (`0`), 5xx count (`0`), and mobile viewport overflow (`scrollWidth <= clientWidth`).

## 2. Execution & Honesty Rules
- Never declare a test or build passing unless executed *after* the final code edit with real output inspected.
- Explicitly disclose any mocked doubles (e.g., mocked LLM responses when no live API key is set) and skipped checks (e.g., if Docker daemon is unavailable locally).
- Never weaken assertions, skip failing tests, or delete checks to force a green build.

## 3. Failure Workflow
When any test fails:
1. Read the full stack trace and isolate the root cause.
2. Fix the bug cleanly (and add a regression test if the bug was previously uncovered).
3. Re-run the full suite.
4. Log the command, result, and fix in `TEST_REPORT.md` / `TESTING.md`.
