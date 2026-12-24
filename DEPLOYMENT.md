# Deployment & Container Runbook — Techmiss3 Text Analyzer App

## 1. Local Docker Deployment
Files included: `backend/Dockerfile`, `frontend/Dockerfile`, `frontend/nginx.conf`, `docker-compose.yml`, `.dockerignore`.

```bash
# Build and start PostgreSQL 16 + Backend + Nginx Frontend
docker compose up --build
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api/health`
- Swagger UI: `http://localhost:5000/api-docs`

*(Note: Docker CLI is not currently installed on Rishi's local Windows workstation, so `docker compose` files are syntax-verified and awaiting Docker Desktop or cloud runtime execution.)*

## 2. Free-Tier Cloud Architecture (Verified Limits)
1. **Database — Neon Free Tier:** `1 GB` storage, `100 CU-hours/mo`, scales to zero after 5 min idle (`~1–2s` wake). Preferred over Render Free Postgres because Render Postgres expires after 30 days.
2. **Backend — Render Free Web Service:** Configured via `render.yaml` (`rootDir: backend`, `750 hrs/mo`, `512 MB RAM`, spins down after 15 min idle with `30–60s` cold start).
   - Required env vars: `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET` (>= 32 chars), `CORS_ORIGIN=https://<vercel-app>.vercel.app`, `GROQ_API_KEY` (or `GEMINI_API_KEY`).
3. **Frontend — Vercel Hobby:** `100 GB` monthly Fast Data Transfer, SPA fallback via `frontend/vercel.json`.
   - Root Directory: `frontend`
   - Build Command: `npm run build` (`dist/`)
   - Required env var: `VITE_API_URL=https://<render-service>.onrender.com`

## 3. Post-Deployment Smoke Verification
1. `GET https://<render-service>.onrender.com/api/health` -> confirms `"status": "ok"`, `"database": "postgresql"`.
2. Register, load sample texts, submit to real Groq/Gemini API, confirm `<= 100`-word output, check `/history`, logout, and login again.
3. Inspect browser DevTools Console & Network for zero errors.
