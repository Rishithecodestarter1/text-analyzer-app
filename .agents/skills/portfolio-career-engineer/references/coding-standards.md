# Coding Standards

## 1. Readability & Simplicity
- Prefer clear, straightforward code over clever one-liners.
- Keep functions short and single-purpose with shallow nesting; use early returns to avoid deep `if/else` pyramids.
- Extract repeated logic into shared helpers or parameterized functions rather than copy-pasting blocks.

## 2. Language & Type Safety
- For new or flagship projects (`BillCraft`), enforce strict TypeScript (`"strict": true`, no silent `any`, runtime validation with `zod` on API inputs and env vars).
- For existing JavaScript projects (`Task_tech`), maintain ES Modules (`"type": "module"`), clean JSDoc/explicit error shapes, and ESLint compliance.

## 3. Comments & Documentation Integrity
- Comment *why* a non-obvious safeguard, transaction order, or fallback exists; do not narrate obvious syntax.
- Preserve existing unrelated comments and docstrings.

## 4. UI & UX Hygiene
- Handle four UI states explicitly on every async screen: **Loading**, **Empty**, **Error**, and **Success**.
- Never use `alert()`, `confirm()`, or `prompt()` for errors or confirmations; display accessible inline alerts (`role="alert"`, `role="status"`).
- Ensure semantic HTML (`<header>`, `<nav>`, `<main>`, `<label>`, `<button type="...">`), keyboard `:focus-visible` states, and mobile responsiveness (`375px+` without horizontal scroll).
