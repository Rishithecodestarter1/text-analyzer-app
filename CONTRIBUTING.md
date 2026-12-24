# Contributing & Engineering Workflow

1. Create a focused branch (`feat/...`, `fix/...`, `chore/...`, `docs/...`) from `main`.
2. Make small, modular edits and keep comments focused on *why*.
3. Run verification checks before committing:
   - `cd backend && npm run lint && npm test`
   - `cd frontend && npm run lint && npm run test:unit && npm run build && npm run test:e2e`
4. Review `git status` and `git diff` to ensure zero secrets or `.env` files are staged.
5. Commit using Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`, `ci:`).
