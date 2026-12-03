# Scanner Evidence Record

These are results from the reconstructed application only. The manual-review commit was created before either scanner ran. Raw outputs are preserved unchanged in `sast/`; this summary does not replace them.

## Review-before-scan evidence

- **Manual-review commit:** `91a1bcf6b5052c6c5f5ff10a0ced6104e20997e5`
- **Commit timestamp:** `2026-12-03T00:36:40-05:00`
- **Follow-up record/push commit:** `1afcb57d03798af44d7a3d5c4e30f433bba140e5`, `2026-12-03T00:37:42-05:00`
- **Public remote:** `https://github.com/balouchn/owl-tuition-ledger`, branch `main`

Both scan-output file timestamps are later than the manual-review commit timestamp. No scanner was run before that commit.

## Semgrep Community Edition

- **Command:** `semgrep scan --config p/javascript --config p/secrets --json -o sast/semgrep.json .`
- **Version:** 1.188.0
- **Exit code:** 0
- **Output file timestamp (workstation local time):** 2026-12-03 00:40:34
- **Raw output:** `sast/semgrep.json`
- **Results:** 2, no scan errors. Both results are the same hard-coded JWT-secret rule in `src/server.js` at lines 80 and 95, mapping to manual finding M03. These are two locations for one underlying manual finding, not two distinct vulnerability classes.
- **SHA-256:** `235C091BA5431605A6F5CC2D0FE6ED454B6B37C17AD1942D6C131D29A762C679`

## npm audit

- **Command:** `npm audit --json`
- **npm version:** 10.9.1
- **Exit code:** 1 (npm reports vulnerable dependencies; the JSON output was retained)
- **Output file timestamp (workstation local time):** 2026-12-03 00:37:57
- **Raw output:** `sast/deps.json`
- **Summary:** 9 vulnerable package entries: 6 high, 3 low, 0 moderate, 0 critical. This metadata counts vulnerable package entries, not the number of unique advisory records.
- **SHA-256:** `E085727D0DED042C166BDD1F75E07B4A273464F7923E26CA01709590A35A69D7`

| Package | Locked version | npm audit severity | Direct? | Advisory IDs in raw JSON |
|---|---:|---|---|---|
| body-parser | 1.19.0 | High | No | GHSA-qwcr-r2fm-qrc7; GHSA-v422-hmwv-36x6; GHSA-27r3-jxmh-p828 |
| cookie | 0.4.0 | Low | No | GHSA-pxg6-pf52-xh8x |
| express | 4.17.1 | High | Yes | GHSA-qw6h-vgh9-j6wx; GHSA-rv95-896h-c2vc |
| jsonwebtoken | 8.5.1 | High | Yes | GHSA-8cf7-32gw-wr33; GHSA-hjrf-2m68-5959; GHSA-qwph-4952-7xr6 |
| lodash | 4.17.15 | High | Yes | GHSA-35jh-r3h4-6jhm; GHSA-p6mc-m468-83gw; GHSA-29mw-wpgm-hmr9; GHSA-r5fr-rjxr-66jc; GHSA-xxjr-mmjv-4gpg |
| path-to-regexp | 0.1.7 | High | No | GHSA-9wv6-86v2-598j; GHSA-rhx6-c78j-4q9w; GHSA-37ch-88jc-xwx2 |
| qs | 6.7.0 | High | No | GHSA-hrpp-h998-j3pp; GHSA-w7fw-mjwx-w883; GHSA-6rw7-vpxm-498p; GHSA-4mjr-xmp4-gh2g; GHSA-6pq8-jhm2-2vcw |
| send | 0.17.1 | Low | No | GHSA-m6fv-jmcg-4jfg |
| serve-static | 1.14.1 | Low | No | GHSA-cm22-4g7w-348p |

The raw npm output is authoritative for advisory details, dependency paths, and fix availability. Do not treat every dependency advisory as one of the 12 manually confirmed application-code defects.

## ShipShield Free

- **Evidence received:** User-pasted summary excerpt, preserved verbatim as `sast/shipshield-summary.txt`.
- **Displayed security score:** 21/100.
- **Displayed compliance/trust score:** 85/100.
- **Displayed security severity counts:** 1 critical, 6 high, 2 medium, 0 low.
- **Displayed fix list:** 8 items, including SQL injection, weak JWT secret, MD5 password storage, wildcard CORS, missing login throttling, and non-code legal/trust items.
- **Limitation:** The supplied text ends by pointing to a “Full technical report for developers · 9 findings” but does not include the nine detailed findings, source lines, or technical classifications. Therefore, the full report has not been received, `sast/shipshield.txt` is not yet created, and no ShipShield findings have been individually classified or mapped to the 12 manual findings.
- **Next step:** Provide the expanded/downloaded full technical report as it appears in ShipShield. Preserve that full report unchanged as `sast/shipshield.txt`.
