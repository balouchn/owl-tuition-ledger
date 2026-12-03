# Owl Tuition Ledger (Local Training Reconstruction)

> **Warning:** This is an intentionally vulnerable, local-only software-assurance training application. It contains insecure authentication, access-control, input-handling, and payment logic. Do not deploy it, expose it to a network, or use real personal or payment data. The application binds to `127.0.0.1` only.

This repository is an independent reconstruction based on the CPS 5981 Unit 09 assignment materials. It is **not** the instructor's original workbench or source code. Its routes, source lines, database, test behavior, and any scanner results differ from the instructor's. The reconstruction has 14 implemented vulnerability behaviors; command-execution defects K06 and K07 are intentionally omitted rather than implemented as runnable shell sinks. Manual review confirms 12 findings; cookie flags and refund concurrency remain conditional pending context/business-rule confirmation. See [manual-findings.md](manual-findings.md).

## Requirements and local setup

- Node.js 22.5 or newer (uses the built-in `node:sqlite` module)
- npm

From this directory:

```powershell
npm install --no-audit
npm test
npm start
```

The app listens at `http://127.0.0.1:3000`. To use another local port, set `$env:PORT` before `npm start`; do not bind the app to a public or LAN interface. The SQLite database is generated at `data/owl.sqlite` and is ignored by Git.

Training credentials:

| Role | Email | Password |
|---|---|---|
| Student | `alice@example.test` | `student123` |
| Student | `bob@example.test` | `student123` |
| Bursar | `casey@example.test` | `bursar123` |

These are disposable lab credentials only. The training database includes synthetic outstanding balances (Alice: `$1,250.00`; Bob: `$800.00`) and tuition payment records.

## Project structure

```text
.
├── ctoscore/                         # Reserved for a future phase
├── documentation/
│   ├── ctoscore-guide.md
│   ├── manual-review-candidates.md   # Review history
│   ├── scan-evidence.md
│   ├── scanner-runbook.md
│   └── threat-model.md
├── sast/
│   ├── deps.json                     # Raw npm audit output
│   ├── semgrep.json                  # Raw Semgrep output
│   └── shipshield-summary.txt        # User-provided excerpt; full report pending
├── screenshots/                      # Reserved for future evidence
├── src/
│   └── server.js
├── test/
│   └── server.test.js
├── manual-findings.md
├── peer-review.md
├── submission-checklist.md
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
├── SUBMISSION_DELIVERABLES/          # Evidence package in progress; not final-ready
└── CPS5981_Unit09_Submission.zip     # Current package; recreate as evidence is added
```

## API routes

All routes are served under `127.0.0.1:3000`. Except `/api/health`, routes require a bearer token from login.

| Method and path | Purpose |
|---|---|
| `GET /api/health` | Local health check |
| `POST /api/login` | Authenticate a seeded student or bursar |
| `POST /api/password-reset` | Issue a training reset token |
| `POST /api/password-reset/confirm` | Change a password using a reset token |
| `GET /api/students?name=...` | Search student profiles |
| `PUT /api/students/:id/profile` | Update a student's profile |
| `GET /api/payments/:id` | Look up a payment |
| `POST /api/payments/:id/refund` | Record a refund |
| `GET /api/payments/:id/receipt` | Render an HTML receipt |
| `GET /api/export.csv` | Export payment data |

Threat surfaces and findings are in [documentation/threat-model.md](documentation/threat-model.md), [documentation/manual-review-candidates.md](documentation/manual-review-candidates.md), and [manual-findings.md](manual-findings.md).

## Assignment status

- [x] Local application skeleton, Express API, SQLite seed data, tests
- [x] Threat model and route inventory
- [x] Manual review completed from this reconstructed source; 12 findings recorded
- [x] M09 cookie flags and M14 refund concurrency kept conditional
- [x] Manual-review commit — `91a1bcf6b5052c6c5f5ff10a0ced6104e20997e5`, committed `2026-12-03T00:36:40-05:00`
- [x] GitHub push — `main` pushed to the public repository without force; verified remote ref
- [ ] ShipShield developer report — score summary received (21/100 security, 85/100 compliance); full 9-finding technical details still pending
- [x] Semgrep CE 1.188.0 — 2 results, both matching M03 at separate source locations; raw output in `sast/semgrep.json`
- [x] npm audit 10.9.1 — 9 vulnerable package entries (6 high, 3 low); raw output in `sast/deps.json`
- [ ] Peer review, remediation, CTOScore PDFs, final comparison and memo — pending the required real evidence

Use [submission-checklist.md](submission-checklist.md) for all assignment deliverables and their current status. See [documentation/scan-evidence.md](documentation/scan-evidence.md) for tool versions, timestamps, hashes, and actual results. ShipShield's summary excerpt is preserved in `sast/shipshield-summary.txt`; its detailed developer report is still pending. `SUBMISSION_DELIVERABLES/` and `CPS5981_Unit09_Submission.zip` currently contain verified work but are explicitly **in progress, not final-ready**. Missing external evidence and dependent reports are omitted, not replaced by fake reports or PDFs.
