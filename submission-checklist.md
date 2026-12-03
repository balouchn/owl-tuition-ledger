# CPS 5981 Unit 09 Submission Checklist

This checklist distinguishes completed project work from evidence that still requires an external action or real reviewer input. The reconstruction is not the instructor's original application. The original paper's K06 and K07 command-injection behaviors were intentionally omitted.

| Requirement | Status | Evidence / next action |
|---|---|---|
| Local Express/SQLite training app and sample users/payments/balances | Complete | `src/server.js`; binds to loopback only |
| Application routes and automated smoke tests | Complete | `src/server.js`, `test/server.test.js`; latest run: 5 tests passed |
| Threat model | Complete | `documentation/threat-model.md` |
| Manual review before scanning | Complete | `manual-findings.md` records 12 confirmed findings; M09/M14 are conditional |
| Manual-review Git commit before scans | Complete | `91a1bcf6b5052c6c5f5ff10a0ced6104e20997e5`, committed `2026-12-03T00:36:40-05:00`; this predates every scanner run |
| Public GitHub repository connection and push | Complete | Pushed `main` to `https://github.com/balouchn/owl-tuition-ledger`; normal non-force push created the remote branch |
| ShipShield Free full technical report | Waiting for my evidence | Score summary is received and preserved in `sast/shipshield-summary.txt`; provide the expanded/downloaded 9-finding developer report before creating `sast/shipshield.txt` or final comparison |
| Semgrep raw JSON | Complete | `sast/semgrep.json`; 2 results, both locations for the M03 hard-coded JWT secret |
| npm audit raw JSON | Complete | `sast/deps.json`; 9 vulnerable package entries: 6 high, 3 low |
| Four-set comparison and tool precision/recall | Waiting for my evidence | Requires actual ShipShield report, Semgrep JSON, npm audit evidence, and later peer review for M |
| Peer review | Waiting for my evidence | Obtain real classmate feedback and complete `peer-review.md` |
| Vulnerability remediation and per-finding commits | Waiting for my evidence | First complete comparison to identify true positives and human-only findings; then fix/test/commit individually |
| CTOScore before/after PDFs | Waiting for my evidence | Follow `documentation/ctoscore-guide.md`; provide original PDFs |
| Analysis Memo 9 | Waiting for my evidence | Complete after actual comparison, peer feedback, and remediation evidence exist |
| Submission folder and ZIP | Waiting for my evidence | An in-progress folder and ZIP exist with verified artifacts; ShipShield, comparison, remediation, memo, peer results, and CTOScore PDFs are omitted until real evidence/work exists |
| Instructor-original source or all 16 defects | Not applicable, with explanation | Original workbench/source was unavailable; K06/K07 command execution was intentionally omitted |
| Deployment | Not applicable, with explanation | The app must remain local-only and must not be deployed or network-exposed |

Do not mark the submission folder complete until every required external item above has been provided and verified.
