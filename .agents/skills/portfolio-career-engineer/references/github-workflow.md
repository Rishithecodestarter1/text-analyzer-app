# GitHub Workflow & Daily Commit Standards

## 1. Repository Quality
- Keep repositories focused, cleanly organized, and free of scratch logs, `node_modules`, `.env`, or local database artifacts.
- Every portfolio-ready repository must include: clear description, topics, complete `README.md`, `.env.example`, `.github/workflows/ci.yml` passing checks, and accurate screenshots/architecture docs.
- Keep new repositories **private** until reviewed and approved by Rishi for public visibility.

## 2. Branch, PR & Commit Discipline
- For existing repositories, prefer feature branches (`feat/...`, `fix/...`, `chore/...`, `docs/...`) merged cleanly after passing tests and diff review.
- Use Conventional Commits (`feat:`, `fix:`, `test:`, `refactor:`, `docs:`, `chore:`, `ci:`).
- Aim for at least one genuine, meaningful commit per active working day representing real code, tests, CI, or documentation improvements.
- **Never** create empty commits, backdated commits, fabricated activity, or force-push / rewrite history without explicit approval.

## 3. Pre-Commit Verification Gate
Before every commit:
1. Run `git status` and `git diff` to inspect every changed line.
2. Confirm no secrets, `.env` values, or personal files are staged.
3. Run lint, tests, and production build.
4. Write a concise, accurate commit message.
5. Push only to authorized GitHub remotes (`Rishithecodestarter1`).
