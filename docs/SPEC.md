# LURO SPEC DIGEST (source of truth for IDs)
Distilled from: master architecture, backend build layer, governance model (all 2026, Dennis Munene + Salathiel Wekesa).
Agents: do NOT read the original HTML. Use IDs from this file. Status lives in docs/STATUS.md.

## Thesis
Luro sells intelligence, not raw data. Every decision: does it make the lifecycle data richer, or just the product prettier?
Order of moats: data -> network -> capital -> brand.

## Stack (per Wekesa's reference doc)
Node 20, Express 4, PostgreSQL 16, JWT (15m) + refresh (7d, DB), bcrypt 12, Joi validation, node-pg-migrate,
node-cron, Nodemailer, Nginx + PM2 on Contabo, api.luropad.com / luropad.com.
Layering: routes (HTTP) -> services (logic) -> queries (SQL). Every mutation calls logEvent. Parameterised SQL only.
Roles in doc: builder | host | admin.  (GAP: no investor or validator role. See DEC-4.)

## Requirements
### Infra
- INF-1 Deploy: Contabo, Nginx, PM2, SSL, two domains
- INF-2 CI on GitHub
- INF-3 Versioned migrations (never alter prod by hand)
- INF-4 Transactional email (registration, invites, receipts, nudges)
### Data moat (schema `intelligence`, append-only)
- DAT-1 events table + logEvent on every action (user.registered, hackathon.created, team.formed, submission.created, startup.stage_updated, startup.funded)
- DAT-2 startups lifecycle: idea|building|mvp|revenue|funded|dead, timestamp per stage
- DAT-3 builder_profiles: skills[], location, university, vertical_interests[], github/linkedin, counters
- DAT-4 cohort_stats + aggregation job on hackathon close
- DAT-5 daily stale-startup nudge job (30 days)
- DAT-6 intelligence endpoints (cohorts, sectors, survival), admin only
### Auth
- AUT-1 register/login with bcrypt + JWT
- AUT-2 refresh tokens in DB, logout invalidates
- AUT-3 role enforcement server-side (requireRole), no self-assigned roles
- AUT-4 validation + uniform error handler + 404
### Product
- HAC-1 hackathon CRUD (host/admin), statuses draft|open|active|judging|closed
- HAC-2 register for hackathon, teams, invites
- HAC-3 submissions with structured startup fields
- HAC-4 judging and scoring
- HAC-5 public startup profile + lifecycle tracker + milestone progress
- HAC-6 internal analytics dashboard (daily key numbers)
- HAC-7 institutional paid white-label hackathons
### Capital
- CAP-1 M-Pesa STK push (Daraja), sandbox first
- CAP-2 M-Pesa B2C prize disbursement
- CAP-3 startup funding page, milestone progress visible to backers
- CAP-4 investor commitment after 14-day public vetting (non-compressible)
- CAP-5 milestones: evidence upload, validator review within 72h, tranche release
- CAP-6 escrow of committed funds (doc: Cardano FundingEscrow, DJED)
- CAP-7 yield to investor while locked (doc: ~3.5% staking)
- CAP-8 exits: fraud (2-of-3 multisig, evidence hash), 90-day abandonment (14d contact then multisig), extension (30d, max 1/milestone, off-chain record)
- CAP-9 surplus split 50% investor / 50% Luro treasury on completion
- CAP-10 ConsensusReallocation by token vote (Year 3+, 60%)
### Network / token
- TOK-1 LURO token on Cardano, 12B supply, deploy only after 1,000+ active builders
- NET-1 multi-currency, timezone, language
- NET-2 Intelligence dashboard for investors + paid API tier

## Governance rules worth encoding as state machine (CAP-4..9)
vetting(14d) -> committed(day 15, immutable) -> active(milestone cycle) -> [under_review -> extension | exit_abandonment | reallocation] -> completed(surplus split)
fraud exit can fire from active or under_review. Founder gets tranche within 72h of verified milestone.
