# LURO PAD agent rules (read this first, then STOP reading and start the task)

## Read order (token budget)
1. This file. 2. docs/STATUS.md. 3. The one task in docs/PLAN.md you were given.
4. docs/REPO_MAP.md to locate code. Only open docs/SPEC.md if the task cites IDs. Never open the original HTML specs.
Do not list or cat whole directories. Use REPO_MAP, then grep, then open only the lines needed.

## Git
- Never work on main. One task = one branch = one PR. PRs target upstream salawekesa/launchpadafrica main.
- Stage by explicit filename. Never `git add .` / `-A`. Never commit .env.
- A post-commit hook pushes non-main branches. Commit message: `type(ID): summary` e.g. `fix(HAC-3): declare uploading state`.
- Stacked branches: say so in the PR description and list the parent branch.

## Scope
- Each task lists ALLOWED files. Touching anything else (esp. .env, package*.json, server.js, src/lib/, src/server/) needs the task to say so.
- Server logic changed => add/adjust vitest tests and run `npm.cmd test`. UI-only => do not run tests.
- Finish with `powershell -ExecutionPolicy Bypass -File C:\ai\scripts\cxcheck.ps1` and paste only its output.

## Code rules
- Backend layering: routes (HTTP only) -> services (logic) -> queries (SQL). Parameterised SQL only. Every mutation calls logEvent (DAT-1).
- Never trust client role or user id. Derive from the verified token.
- UI: use src/components/ui-brand and src/styles/brand-surface.css (docs/DESIGN_SYSTEM.md). Headings Space Grotesk, body Inter.
  Colors: navy #070A13, cyan #13ECEC, violet #994DE6, secondary #191F2E. Display text says "Luro"; routes unchanged.
- No new dependencies without the task saying so.

## Close-out (every task)
1. Update the row(s) for your ID in docs/STATUS.md (same commit).
2. If you added routes/tables/pages, run tools/repomap.ps1 and commit docs/REPO_MAP.md.
3. Reply in max 6 lines: files changed, cxcheck result, anything unverified.
