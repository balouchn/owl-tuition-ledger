# CPS 5981 Unit 09 — Submission Evidence Package (In Progress)

This folder is an organized working package, **not yet a complete or final-ready submission**. It contains only artifacts that currently exist and have evidence. Missing external reports, peer feedback, remediation evidence, and CTOScore PDFs are intentionally omitted rather than replaced with placeholders.

The application and findings are an independent local-only reconstruction, not the instructor's original source. It implements 14 vulnerability behaviors; command-injection cases K06 and K07 were intentionally omitted. The manual review confirms 12 findings, with M09 and M14 retained as conditional. Do not deploy the app.

## Included files

- `manual-findings.md` — the 12 source-supported manual findings, plus separately labeled conditional-review notes and reconstruction limits.
- `threat-model.md` — assets, roles, trust boundaries, money path, route risks, and reconstruction scope.
- `source/src/server.js` — current reconstructed Express/SQLite API.
- `source/test/server.test.js` — current local smoke tests.
- `source/package.json` and `source/package-lock.json` — runtime dependencies and reproducible install metadata.
- `sast/semgrep.json` — unmodified Semgrep JSON output from the local run.
- `sast/deps.json` — unmodified npm audit JSON output, including the nonzero audit result.
- `documentation/scan-evidence.md` — tool versions, timestamps, hashes, and actual current scanner results.
- `documentation/scanner-runbook.md` — commands and steps for pending ShipShield evidence.
- `documentation/ctoscore-guide.md` — steps for creating real before/after CTOScore PDFs.
- `evidence/commit-history.txt` — actual commit IDs and timestamps, including the review-before-scan commit.
- `evidence/test-results.txt` — actual test and syntax-check output.
- `evidence/peer-review.md` — checklist for a classmate; it contains no claimed peer results.
- `submission-checklist.md` — current status of all assignment requirements.

## Intentionally omitted until evidence exists

The following are not present because they require real external results or later work: `sast/shipshield.txt`, `comparison.md`, `remediation.md`, `Analysis-Memo-9.md`, `ctoscore/before.pdf`, and `ctoscore/after.pdf`. Obtain the ShipShield report and score, real peer feedback, complete the evidence-based comparison and remediation, and provide both original CTOScore PDFs before calling this package complete.
