# Manual Review Candidates — Pending User Review

**Review status:** This candidate inventory was reviewed against the source. The confirmed findings are recorded in the root `manual-findings.md`; M09 and M14 remain conditional. The inventory is retained as review history, not as evidence of who personally discovered each issue.

This report analyzes this repository's reconstructed source only. Line numbers are specific to this version of `src/server.js`; they do not correspond to the instructor's code. Candidate taxonomy uses OWASP Top 10:2025 categories.

## Candidate findings

### M01 — Student search query is constructed by SQL interpolation

- **Source:** `src/server.js:121-125`
- **Seed mapping:** K01
- **CWE:** CWE-89 — Improper Neutralization of Special Elements used in an SQL Command
- **OWASP Top 10:2025:** A05 Injection
- **Severity:** High
- **Explanation:** The `name` query parameter is concatenated into a SQL statement. A logged-in caller can alter the query's structure and cause unintended database reads or errors.
- **Who can act:** Any authenticated student or bursar.
- **Affected resource:** Student profile rows in the local SQLite database.
- **Why it exists:** The route builds SQL through string interpolation instead of binding a parameter.
- **Suggested remediation:** Use a prepared statement with `display_name LIKE ?`, bind the search term, and enforce result and role/ownership policies.

### M02 — Receipt renders a stored profile name as HTML

- **Source:** `src/server.js:161-167`
- **Seed mapping:** K02
- **CWE:** CWE-79 — Improper Neutralization of Input During Web Page Generation
- **OWASP Top 10:2025:** A05 Injection
- **Severity:** Medium
- **Explanation:** A profile value is inserted directly into an HTML response. If markup is stored in the display name, a browser rendering a receipt may interpret it as active HTML/script.
- **Who can act:** An authenticated user able to change a profile, with impact on clients opening a receipt.
- **Affected resource:** Receipt content and the browser context displaying it.
- **Why it exists:** The template uses direct string concatenation without context-aware output encoding.
- **Suggested remediation:** Render with a template engine that auto-escapes HTML, or explicitly HTML-escape text values.

### M03 — JWT signing key is embedded in source

- **Source:** `src/server.js:11, 80, 95`
- **Seed mapping:** K03
- **CWE:** CWE-321 — Use of Hard-coded Cryptographic Key
- **OWASP Top 10:2025:** A04 Cryptographic Failures
- **Severity:** High
- **Explanation:** The signing key is a source constant. Anyone with source access can learn it, and the same value is used across runs.
- **Who can act:** A person able to obtain the repository or source package.
- **Affected resource:** JWT-backed authentication and authorization claims.
- **Why it exists:** The reconstruction uses a fixed development key rather than a runtime-managed secret.
- **Suggested remediation:** Load a high-entropy secret from an ignored local configuration/secret manager, rotate it, and reject startup when it is absent.

### M04 — Passwords use MD5

- **Source:** `src/server.js:62`
- **Seed mapping:** K04
- **CWE:** CWE-327 — Use of a Broken or Risky Cryptographic Algorithm
- **OWASP Top 10:2025:** A04 Cryptographic Failures
- **Severity:** High
- **Explanation:** MD5 is fast and unsuitable for password storage, enabling efficient offline guessing if the database is obtained.
- **Who can act:** A person with read access to the local database or a copy of it.
- **Affected resource:** Password credentials for all seeded accounts.
- **Why it exists:** Password storage is implemented as a plain MD5 digest.
- **Suggested remediation:** Use Argon2id, scrypt, or bcrypt with per-password salts and appropriate work factors; migrate existing hashes.

### M05 — CORS allows every origin

- **Source:** `src/server.js:69`
- **Seed mapping:** K05
- **CWE:** CWE-942 — Permissive Cross-domain Policy with Untrusted Domains
- **OWASP Top 10:2025:** A02 Security Misconfiguration
- **Severity:** Low
- **Explanation:** The API returns `Access-Control-Allow-Origin: *`. This allows arbitrary origins to read non-credentialed responses, although browsers do not permit wildcard origins with credentialed requests.
- **Who can act:** Any website origin can make cross-origin requests; practical impact depends on browser credentials and token handling.
- **Affected resource:** API response data and client-origin trust.
- **Why it exists:** The middleware does not maintain an origin allowlist.
- **Suggested remediation:** Allow only approved local development origins and avoid cross-origin access unless necessary.

### M06 — Reset token is short, predictable, and never expires

- **Source:** `src/server.js:103-109, 112-117`
- **Seed mapping:** K09
- **CWE:** CWE-640 — Weak Password Recovery Mechanism for Forgotten Password
- **OWASP Top 10:2025:** A07 Authentication Failures
- **Severity:** High
- **Explanation:** A six-digit token is generated with `Math.random()`, stored without expiry, and returned by the endpoint. The token can be guessed or exposed and remains valid until used or overwritten.
- **Who can act:** An unauthenticated caller able to request or guess a victim's reset token.
- **Affected resource:** The account password and account access.
- **Why it exists:** Reset tokens lack cryptographic entropy, delivery separation, attempt limits, and expiration.
- **Suggested remediation:** Use a cryptographically random, single-use token; deliver it through a verified out-of-band channel; store only a hash; expire it quickly; limit attempts and responses.

### M07 — Authentication and reset endpoints have no rate limiting

- **Source:** `src/server.js:89-109`
- **Seed mapping:** K15
- **CWE:** CWE-307 — Improper Restriction of Excessive Authentication Attempts
- **OWASP Top 10:2025:** A07 Authentication Failures
- **Severity:** High
- **Explanation:** Repeated login and reset requests are accepted without a throttle or lockout, supporting password guessing and reset-token guessing.
- **Who can act:** An unauthenticated caller.
- **Affected resource:** Account credentials and account availability.
- **Why it exists:** No request throttling, attempt tracking, or abuse response is configured.
- **Suggested remediation:** Add per-account and per-source throttles, bounded exponential delay, monitoring, and user-safe reset behavior.

### M08 — Error responses disclose stack traces

- **Source:** `src/server.js:187-188`
- **Seed mapping:** K10
- **CWE:** CWE-209 — Generation of Error Message Containing Sensitive Information
- **OWASP Top 10:2025:** A10 Mishandling of Exceptional Conditions
- **Severity:** Medium
- **Explanation:** The error middleware returns `error.stack` to the client, potentially exposing source paths, internal code, and dependency details.
- **Who can act:** Any client able to trigger an application error.
- **Affected resource:** Application implementation and environment information.
- **Why it exists:** The handler returns internal exception details as API output.
- **Suggested remediation:** Return a generic error and correlation ID; log stack details only to protected server-side logs.

### M09 — Session cookie omits secure and same-site protections

- **Source:** `src/server.js:96`
- **Seed mapping:** K08
- **CWE:** CWE-614 — Sensitive Cookie in HTTPS Session Without 'Secure' Attribute
- **OWASP Top 10:2025:** A02 Security Misconfiguration
- **Severity:** Medium
- **Explanation:** The cookie is set with `HttpOnly` only. It lacks `Secure` and `SameSite` attributes. The local-only HTTP setup makes secure-cookie behavior unsuitable for production.
- **Who can act:** A network attacker in a non-local deployment, or a cross-site context depending on browser behavior.
- **Affected resource:** The bearer token copied into the session cookie.
- **Why it exists:** Cookie attributes are incomplete and the app relies on HTTP for local training.
- **Suggested remediation:** Use HTTPS, `Secure`, `HttpOnly`, an explicit `SameSite` policy, and a CSRF strategy if cookies authenticate state-changing requests.

### M10 — Payment lookup does not verify ownership

- **Source:** `src/server.js:142-149`
- **Seed mapping:** K11
- **CWE:** CWE-639 — Authorization Bypass Through User-Controlled Key
- **OWASP Top 10:2025:** A01 Broken Access Control
- **Severity:** High
- **Explanation:** The route loads a payment by caller-controlled ID but does not compare the payment's student ID with the authenticated user's ID or require a bursar role.
- **Who can act:** Any authenticated student who can enumerate or learn payment IDs.
- **Affected resource:** Another student's payment amount and description.
- **Why it exists:** Authentication is checked, but object-level authorization is absent.
- **Suggested remediation:** Permit bursars by explicit role; otherwise query by both payment ID and authenticated student ID.

### M11 — Receipt route also omits payment ownership checks

- **Source:** `src/server.js:161-167`
- **Seed mapping:** K12
- **CWE:** CWE-639 — Authorization Bypass Through User-Controlled Key
- **OWASP Top 10:2025:** A01 Broken Access Control
- **Severity:** High
- **Explanation:** A logged-in student can request another student's receipt by changing the payment ID. The HTML receipt exposes profile and payment details.
- **Who can act:** Any authenticated student who can obtain or guess another payment ID.
- **Affected resource:** Another student's receipt and personal/payment information.
- **Why it exists:** The route authenticates the caller but performs no ownership or role check.
- **Suggested remediation:** Apply the same owner-or-bursar authorization policy as payment lookup and encode all receipt output.

### M12 — Profile and refund functions do not enforce bursar role

- **Source:** `src/server.js:129-140, 151-158, 173-181`
- **Seed mapping:** K16
- **CWE:** CWE-862 — Missing Authorization
- **OWASP Top 10:2025:** A01 Broken Access Control
- **Severity:** Critical
- **Explanation:** Authentication is the only gate for profile updates and refunds. A student can call functions intended for bursar administration; profile updates also accept a role field.
- **Who can act:** Any authenticated student.
- **Affected resource:** User profiles/roles and tuition payment/refund records.
- **Why it exists:** The handlers do not apply role-based authorization before sensitive actions.
- **Suggested remediation:** Enforce bursar-only access server-side, validate allowed profile fields, and test student-versus-bursar authorization for every sensitive route.

### M13 — Refund amount is unbounded and state is not validated

- **Source:** `src/server.js:151-158`
- **Seed mapping:** K13
- **CWE:** CWE-840 — Business Logic Errors
- **OWASP Top 10:2025:** A06 Insecure Design
- **Severity:** Critical
- **Explanation:** The request amount is added to the refunded total without checking that it is positive, finite, or no greater than the remaining refundable amount.
- **Who can act:** Any authenticated caller (the missing-role issue is M12).
- **Affected resource:** Payment refund totals and balance integrity.
- **Why it exists:** The route trusts the request body and omits payment-state/business-rule validation.
- **Suggested remediation:** Validate integer cents, positive bounded amounts, currency/record state, and remaining refundable balance before updating.

### M14 — Concurrent refund requests may not be idempotent

- **Source:** `src/server.js:151-158`
- **Seed mapping:** K14
- **CWE:** CWE-362 — Concurrent Execution using Shared Resource with Improper Synchronization
- **OWASP Top 10:2025:** A06 Insecure Design
- **Severity:** High
- **Explanation:** Concurrent requests can both confirm that the payment exists, yield asynchronously, and then each increment its refund total. There is no idempotency key or atomic state transition. Whether this is a distinct defect depends on whether repeated partial refunds are prohibited; M13 already captures missing amount and state validation.
- **Who can act:** Any authenticated caller able to submit concurrent refund requests (the missing-role issue is M12).
- **Affected resource:** Refund totals and ledger integrity.
- **Why it exists:** The route has an asynchronous gap and no transaction, conditional state update, or request-level idempotency check.
- **Suggested remediation:** Use a transaction and a conditional update that verifies available balance/state atomically; make refund requests idempotent and audit them.

## Paper defects intentionally not implemented as live sinks

The technical paper maps command-injection defects to K06 and K07. This reconstruction intentionally does not execute user-controlled operating-system commands. Those two items are therefore not asserted as present findings in this source and must not be included as confirmed source findings. Any future safe demonstration should remain non-executable and explicitly labeled as a simulation.

## Review boundaries

The source review was completed before scanning. No scanner results, peer feedback, or personal discovery claims are included here.
