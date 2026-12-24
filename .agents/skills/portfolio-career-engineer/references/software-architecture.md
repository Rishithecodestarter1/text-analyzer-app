# Software Architecture Standards

## 1. Layered Backend Design
Enforce strict separation of responsibilities:
- `routes/`: URL mapping, route-level middleware (`authenticate`, rate limiters). No SQL or business rules.
- `controllers/`: Extract HTTP inputs (`params`, `query`, `body`, `req.user`), call services, return standardized JSON responses, forward errors via `next(err)`.
- `services/`: Business workflows, orchestration, transactions (`BEGIN / COMMIT / ROLLBACK`), authorization ownership checks.
- `domain/` or `utils/`: Pure deterministic business calculations and validation helpers with zero Express or database imports (easy to unit test).
- `db/`: Connection pool management and SQL migrations (`migrations/`).

## 2. API Response & Error Envelope
Keep API responses predictable across all endpoints:
- Success: `{ "success": true, "data": { ... } }`
- Error: `{ "success": false, "error": { "code": "...", "message": "...", "details": [...] } }`
- Use typed custom error classes (`AppError`, `ValidationError`, `AuthenticationError`, `ForbiddenError`, `NotFoundError`, `ConflictError`).

## 3. Database Principles
- Prefer PostgreSQL for relational data, multi-step transactions, and strong integrity (`FOREIGN KEY`, `NOT NULL`, `UNIQUE`, `CHECK` constraints).
- Store migrations in versioned `.sql` files with an idempotent `schema_migrations` tracker.
- Index foreign keys and frequent query filters (`(user_id, created_at DESC)`, `jti`).
- Store money in integer minor units (paise/cents), never floats.

## 4. Frontend Structure
- Organize under `api/`, `components/`, `pages/`, `context/` or `features/` (Redux Toolkit slices), and `utils/`.
- Share exact validation rules/constants across frontend and backend so client feedback matches server enforcement.
- Keep route guards (`ProtectedRoute`), centralized fetch/timeout client (`apiRequest`), and clean empty/loading/error/success states on every view.
