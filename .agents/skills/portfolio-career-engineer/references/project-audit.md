# Project Audit Reference

Use this checklist before modifying any existing repository or assignment.

## 1. Repository & Material Discovery
- List all folders, entrypoints, manifests (`package.json`), migrations, tests, CI workflows, and docs.
- Check Git state (`git status`, `git branch -a`, `git remote -v`, `git log -n 10 --oneline`).
- Never read unrelated personal documents or leak committed secrets.

## 2. 12-Point Project Inspection
For every project, document:
1. Purpose and target users
2. Real-world problem solved
3. Technologies and versions
4. Implemented functionality (verified in code, not assumed from README)
5. Incomplete features
6. Broken behavior / bugs
7. Over-engineered or duplicated parts
8. Missing production engineering pieces (tests, lint, CI, Docker, error handling)
9. Concrete improvements
10. Portfolio value for target Indian developer roles
11. Developer's ability to explain and maintain it
12. Whether to Complete, Repair, Refactor, Expand, Consolidate, Pause, or Replace

## 3. Audit Ratings
Rate Frontend, Backend, Database, Engineering, GitHub, and Portfolio explicitly as:
- `Excellent` | `Good` | `Needs improvement` | `Incomplete` | `Not implemented` | `Unable to verify`

## 4. Verification Before Judging
Run existing test suites, lint/typecheck scripts, and production builds to distinguish working code from untested code.
