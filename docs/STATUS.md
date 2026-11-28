# LURO STATUS (update the row for your ID in the same commit)
Legend: ✅ built+verified | 🟡 partial / UI-only / mock | ❌ missing | ❓ unverified
Last full audit: PENDING (run tools/repomap.ps1, then fill ❓)

| ID | Item | St | Basis / next |
|----|------|----|--------------|
| INF-1 | Contabo deploy | ❓ | deploy-package/ may be unused; no deploy evidence |
| INF-2 | CI | ❌ | none noted. See PLAN B0 |
| INF-3 | Migrations | ❓ | local db `lift`; tool unknown |
| INF-4 | Email | ❓ | |
| DAT-1 | events + logEvent | ❓ | check REPO_MAP tables + grep logEvent |
| DAT-2 | startup lifecycle | ❓ | startup page exists; tracker unknown |
| DAT-3 | builder_profiles | ❓ | profile page exists |
| DAT-4 | cohort job | ❓ | likely ❌ |
| DAT-5 | nudge job | ❓ | likely ❌ |
| DAT-6 | intelligence API | ❓ | |
| AUT-1 | register/login | ❓ | UI done; server side unverified |
| AUT-2 | refresh tokens | ❓ | |
| AUT-3 | role enforcement | ❌ | no auth on most routes, role self-assignment (known) |
| AUT-4 | validation/errors | 🟡 | fix/security-review (unmerged); unknown /api paths still 500 on main |
| HAC-1 | hackathon CRUD | 🟡 | pages restyled; server coverage unverified |
| HAC-2 | register/teams | 🟡 | |
| HAC-3 | submissions | 🟡 | HackathonSubmit crashes (uploading/attachmentUrl undeclared) |
| HAC-4 | judging | ❓ | |
| HAC-5 | public startup profile | 🟡 | page exists; lifecycle tracker unverified |
| HAC-6 | analytics dashboard | ❓ | |
| HAC-7 | institutional hackathons | ❌ | |
| CAP-1/2 | M-Pesa | ❓ | likely ❌ |
| CAP-3 | funding page | 🟡 | launchpad/startup/investor pages; real vs mock unverified |
| CAP-4..9 | commitment, milestones, escrow, exits, surplus | ❓ | investor x4 pages at most UI. Likely mock |
| CAP-10, TOK-1, NET-1, NET-2 | | ❌ | deferred by design (Year 2+) |

## Built beyond the spec
Community chat, NotificationsBell + notifications-db, 3D landing (v2), shared design system, vitest API tests (unmerged branch), security fixes (unmerged branch).
