# Assumptions

1. Because no external PostgreSQL or LLM API key was pre-configured in the workspace environment, local development defaults to an embedded PostgreSQL engine (`@electric-sql/pglite`) with identical SQL tables/constraints, and production deployment assumes the deployer supplies `DATABASE_URL` (e.g., Neon) and `GROQ_API_KEY` or `GEMINI_API_KEY`.
2. Word counts are computed consistently on both frontend and backend by splitting trimmed text on whitespace (`text.trim().split(/\s+/)`), treating hyphenated words as single tokens.
