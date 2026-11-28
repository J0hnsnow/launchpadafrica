# LURO PLAN (one task per CX session; paste only the task block into CX)
Format: ID | branch | allowed files | tests? | depends | owner(R = reviewer)

## Track 0. Foundation (do first, small)
- F1 | chore/agent-docs | AGENTS.md, docs/*, tools/*, .github/* | no | none | you. R: Wekesa
- F2 | run tools/repomap.ps1 -> fill every ❓ in STATUS.md | docs/STATUS.md, docs/REPO_MAP.md | no | F1
- F3 | message to Wekesa with decisions DEC-1..6 (below) + known-issues list | none | no | F2

## Track A. Finish what's in flight (UI; no Wekesa dependency)
- A1 | fix/hackathon-submit | src/pages/hackathon/HackathonSubmit.tsx | no | none  (declare uploading, attachmentUrl)
- A2 | feat/ui-global-pass | brand-surface.css, layout components | no | A1  (ambient bg, floating cards, mobile scale, chat at 375)
- A3 | feat/ui-restyle-3 | community, investor x4, profile, about, 404 | no | A2
- A4 | click-through with real data. Output = bug list into STATUS.md, not code | no | A3
- A5 | feat/rebrand-luro | display strings only | no | after A3 and PR merges (minimises conflicts)

## Track B. Backend truth (needs DEC-1..4 answered)
- B0 | chore/ci | .github/workflows/ci.yml (lint, tsc, vitest with path filter on server files) | no
- B1 | feat/auth-core (AUT-1,2) | server auth module, migration refresh_tokens | YES | DEC-1,2
- B2 | feat/route-protection (AUT-3) | requireAuth/requireRole on every mutating route; role from token only | YES | B1
- B3 | fix/api-404-errors (AUT-4) | JSON 404 + error handler (unknown /api => 404) | YES | none
- B4 | feat/schema-intelligence (DAT-1,2,3, INF-3) | migrations: schema intelligence, events, startups, builder_profiles | YES | DEC-3
- B5 | feat/event-logging (DAT-1) | event.service + calls in every mutation | YES | B4
- B6 | feat/startup-lifecycle (DAT-2, HAC-5) | stage endpoint + tracker UI wired | YES | B5
- B7 | feat/intelligence-v1 (DAT-4,5,6, HAC-6) | cohort job, nudge job, admin endpoints + dashboard | YES | B6

## Track C. Capital (Phase 3). Off-chain first, contracts later (DEC-5)
- C1 | feat/mpesa-sandbox (CAP-1,2) | mpesa service, callback route, sandbox only | YES | B2
- C2 | feat/commitment-ledger (CAP-4..9) | tables: investments, milestones, evidence, reviews, exits, extensions, treasury_ledger; state machine in service; same states as on-chain model | YES | B5, DEC-4
- C3 | feat/investor-wired | investor x4 pages on C2 API (replace mock) | no | C2
- C4 | feat/validator-queue | 72h review queue UI + SLA timer | YES | C2
- C5 | feat/exits-surplus | abandonment detector job, extension, fraud exit record, 50/50 surplus | YES | C4

## Track D. Deferred by design (do not start until threshold in SPEC TOK-1)
Cardano escrow contracts, wallet connect, LURO token, reallocation vote, multi-language.

## Decisions needed from Wekesa
- DEC-1 API prefix and port: spec says /api/v1 on 5000, repo runs /api on 3005. Pick one; recommend keep /api now, alias /api/v1 later.
- DEC-2 One server entry (server.js). Retire the other three servers and deploy-package/, fork-launchpad-main/ if unused.
- DEC-3 Migrations tool (node-pg-migrate per his doc) and schema `intelligence` as specified.
- DEC-4 Add roles `investor` and `validator` (spec has builder|host|admin only, governance needs both).
- DEC-5 Escrow: Postgres ledger first with identical states, Cardano contracts after traction. Specs conflict (master says token "designed, not deployed"; governance assumes live DJED escrow).
- DEC-6 Ownership: you = src/ UI + brand + docs; Wekesa = server, DB, infra, contracts. Cross-area PRs get the other as reviewer.

## Task brief template (paste into CX)
TASK <ID> on branch <name>. Goal: <1 sentence>. Allowed files: <list>. Done when: <checks>. Tests: <yes/no>. Read AGENTS.md and STATUS.md rows <IDs> only.
