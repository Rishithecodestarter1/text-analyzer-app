# Exact Next Steps

## Immediate Actions for Rishi
1. **Try Gemini Follow-Up Q&A Live (Optional 2 Minutes):** Copy `backend/.env.example` to `backend/.env`, add a free `GEMINI_API_KEY` from Google AI Studio, and run `backend` + `frontend` locally — or review & commit the new `feat: add Gemini Interactions API follow-up Q&A` changes on `Task_tech`!
2. **Verify Understanding & Practice:** Answer the comprehension question at the end of today's response and complete **Exercise 1** in [INDEPENDENT_CODING_EXERCISES.md](INDEPENDENT_CODING_EXERCISES.md).
2. **Optional 2-Minute GitHub Bio Update:** Open `https://github.com/settings/profile` (or run `gh auth refresh -h github.com -s user`) to add your bio and set Website to `https://rishithecodestarter1.github.io/rishi-vanilla-portfolio/`.
3. **Prepare Cloud Deployment Accounts (When Ready for Live Links):** Sign into free tiers on Neon (`console.neon.tech`), Render (`render.com`), and Vercel (`vercel.com`), and keep a free Groq/Gemini API key ready in your cloud env panel so we can deploy `text-analyzer-app` live.

## Next Coding Session (`BillCraft` Week 4)
- Move to `C:\Users\kumar\Documents\billcraft` on branch `feat/invoicing-payments`.
- Build Draft Invoices CRUD, Atomic Sequential Issuance (`invoice_counters` + `SELECT ... FOR UPDATE`), Idempotent Payments (`Idempotency-Key`), Voiding + `invoice_events`, Public Share View + print CSS, Dashboard summary, and full Supertest + RTL + Playwright E2E coverage.
