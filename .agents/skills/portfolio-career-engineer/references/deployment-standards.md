# Deployment Standards

## 1. Free-Tier Architecture & Verified Limits
Prefer free-tier cloud providers without incurring unapproved charges:
- **Frontend (Vercel Hobby):** 100 GB Fast Data Transfer/month, automatic HTTPS, SPA routing via `vercel.json`.
- **Backend (Render Free Web Service):** 750 free instance hours/month, 512 MB RAM, sleeps after 15 minutes idle (30–60s cold start), 5 GB outbound bandwidth/month.
- **Database (Neon Serverless Postgres Free):** 1 GB storage per project, 100 CU-hours/month, scales to zero after 5 minutes idle (1–2s wake). **Avoid Render's free Postgres because it expires after 30 days.**

## 2. Containerization & Local Parity
- Provide `backend/Dockerfile`, `frontend/Dockerfile`, `.dockerignore`, and `docker-compose.yml` running PostgreSQL 16 + backend + frontend so apps run identically outside the developer machine.
- Use multi-stage builds for frontend (`vite build` -> static Nginx serving SPA fallback).

## 3. Pre-Deploy & Post-Deploy Checklist
- Set `NODE_ENV=production`, strong `JWT_SECRET` (>=32 chars), strict `CORS_ORIGIN` matching exact deployed frontend URL, `DATABASE_URL` with SSL (`?sslmode=require`), and required API keys.
- Run migrations cleanly (`npm run migrate` or startup migration guard).
- Verify after deployment:
  1. `GET /api/health` returns `200` and `"database": "postgresql"`.
  2. Registration, login, protected actions, persistence after refresh, and logout work in a real browser.
  3. Zero console errors or 500 responses in browser DevTools.
- **Approval Gate:** Ask Rishi before connecting personal cloud accounts, making public production releases, or changing paid/free plans.
