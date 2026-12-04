# Beginner's Guide — How the Techmiss3 Text Analyzer App Works

This guide explains every part of the application in plain English so you can understand, maintain, and demonstrate it confidently.

---

## 1. The Big Picture (Frontend ↔ Backend ↔ Database ↔ AI)
Think of the application like a restaurant:
- **Frontend (`frontend/` — React + Vite):** The dining room and menu you see in your browser. It renders forms, counts your words live as you type, and shows your results.
- **Backend (`backend/` — Node.js + Express):** The kitchen and manager. It checks that your login is valid, double-checks all 10 texts, talks to the AI service using your secret API key, enforces the 100-word limit, and saves everything safely.
- **Database (`PostgreSQL` via `pg` / `PGlite`):** The filing cabinet. It permanently stores user accounts, submitted texts, and generated AI analyses.
- **AI Provider (`Groq` or `Google Gemini`):** The specialist analyst. It reads all 10 passages together and writes one combined summary covering Common Themes, Overall Tone, and Key Takeaways.

---

## 2. Authentication & JWT (How Login & Logout Work)
1. **Registration (`POST /api/auth/register`):**
   - When you sign up, the backend never saves your plain password.
   - Instead, `bcryptjs` scrambles it with a random salt (`12` rounds) into an irreversible `password_hash`.
   - The server then creates a **JWT (JSON Web Token)**—a digitally signed pass containing your user ID (`sub`), email, and a unique token ID (`jti`).
2. **Login (`POST /api/auth/login`):**
   - You send your email and password. `bcrypt.compare()` checks whether your password matches the stored hash. If it matches, you receive a new JWT.
3. **Protected Routes (`auth.middleware.js`):**
   - Whenever React requests `/api/submissions` or `/api/auth/me`, it sends `Authorization: Bearer <your-jwt>`.
   - The backend verifies the signature using `JWT_SECRET` and checks the `revoked_tokens` table.
4. **Logout (`POST /api/auth/logout`):**
   - React removes the token from `localStorage`, AND the backend records the token's `jti` in `revoked_tokens` so that old token immediately stops working if anyone tries to reuse it.

---

## 3. Word-Count Validation (Frontend + Backend)
- Both `frontend/src/utils/wordCount.js` and `backend/src/utils/wordCount.js` run the exact same `countWords(text)` function:
  `text.trim().split(/\s+/).length` (or `0` when empty).
- **Why validate on BOTH sides?**
  - **Frontend validation** gives instant live feedback (green when 150–250 words, amber when under 150, red when over 250) so users don't waste a click.
  - **Backend validation** prevents anyone from bypassing the browser using `curl` or Postman and sending 3 texts or 50-word texts.

---

## 4. The Submission & AI Analysis Flow
When you click **Analyze All 10 Texts**:
1. React sends `POST /api/submissions` with `{ texts: [text1, ..., text10] }`.
2. Express verifies your JWT (`req.user.id`) and re-validates all 10 texts (each 150–250 words).
3. Inside a **database transaction** (`BEGIN ... COMMIT`), the backend inserts 1 row into `submissions` (`status = 'processing'`) and 10 rows into `submission_texts` (`position` 1 through 10).
4. The backend calls `aiService.analyzeCombinedTexts(texts)` (Groq `openai/gpt-oss-120b` or Gemini `gemini-4-hydrogen`) with a 25-second timeout and automatic 429 rate-limit retry.
5. **100-Word Enforcement:**
   - If the AI writes more than 100 words, the backend automatically sends a second request asking the AI to condense it.
   - If it is *still* over 100 words, `enforceWordLimit(text, 100)` trims it programmatically on a clean sentence or word boundary so it **never** exceeds 100 words.
6. The backend saves the result in `analyses` and marks `submissions.status = 'completed'`.
7. If the AI provider fails or times out, your 10 passages are safely preserved with `status = 'failed'`, and you can click **Retry AI Analysis** (`POST /api/submissions/:id/retry`) without re-typing anything.

---

## 5. History & User Data Isolation
- Every query in `submission.service.js` filters by `WHERE user_id = $1` using `req.user.id` from the verified JWT—never from the request body.
- When opening `/api/submissions/:id`, the backend explicitly checks `if (row.user_id !== userId) throw new ForbiddenError(...)`, guaranteeing User B can never view or retry User A's records.
