# Manual Security Review Findings

**Review basis:** Direct review of this reconstruction's `src/server.js`. Source line numbers below refer to this file in this review commit, not the instructor's original source. These are findings about the reconstructed teaching app and are not a claim about who personally discovered each issue.

**Confirmed-finding count for comparison:** 12. M09 and M14 are retained in a conditional-review section and are not included in the confirmed count. The original paper's command-injection defects K06 and K07 are intentionally absent from this reconstruction.

## Confirmed findings

### M01 — Student search query is constructed by SQL interpolation

- **Source:** `src/server.js:124`
- **Seed mapping:** K01
- **CWE:** CWE-89 — Improper Neutralization of Special Elements used in an SQL Command
- **OWASP Top 10:2025:** A05 Injection
- **Severity:** High
- **Vulnerable behavior and impact:** The `name` query parameter is interpolated into the SQL `LIKE` expression. User-controlled input can alter the query expression and affect student search results or cause database errors.
- **Who can exploit it:** Any authenticated student or bursar.
- **Recommended fix:** Bind the search term as a parameter (for example, `display_name LIKE ?`) and enforce search authorization and result limits.

### M02 — Receipt renders a stored profile name as HTML

- **Source:** `src/server.js:168`
- **Seed mapping:** K02
- **CWE:** CWE-79 — Improper Neutralization of Input During Web Page Generation
- **OWASP Top 10:2025:** A05 Injection
- **Severity:** Medium
- **Vulnerable behavior and impact:** `payment.student_name` is concatenated into an HTML response without output encoding. A profile value containing markup can be interpreted by a browser opening the receipt.
- **Who can exploit it:** An authenticated user able to change a profile; the affected party is a user who opens that receipt.
- **Recommended fix:** Use context-aware HTML escaping or an auto-escaping template engine.

### M03 — JWT signing key is hard-coded

- **Source:** `src/server.js:11, 80, 95`
- **Seed mapping:** K03
- **CWE:** CWE-321 — Use of Hard-coded Cryptographic Key
- **OWASP Top 10:2025:** A04 Cryptographic Failures
- **Severity:** High
- **Vulnerable behavior and impact:** The same fixed source constant is used to sign and verify JWTs. A person with source access can learn the key, undermining the trust placed in token claims.
- **Who can exploit it:** A person able to obtain the repository or source package.
- **Recommended fix:** Load a high-entropy secret from protected runtime configuration, fail startup if it is missing, and rotate it.

### M04 — Passwords use MD5

- **Source:** `src/server.js:62`
- **Seed mapping:** K04
- **CWE:** CWE-327 — Use of a Broken or Risky Cryptographic Algorithm
- **OWASP Top 10:2025:** A04 Cryptographic Failures
- **Severity:** High
- **Vulnerable behavior and impact:** The helper stores and compares passwords using fast, unsalted MD5 digests. A database copy would make offline password guessing substantially easier.
- **Who can exploit it:** A person with read access to a copy of the local database.
- **Recommended fix:** Use Argon2id, scrypt, or bcrypt with per-password salts and appropriate work factors; migrate existing hashes.

### M05 — CORS allows every origin

- **Source:** `src/server.js:69`
- **Seed mapping:** K05
- **CWE:** CWE-942 — Permissive Cross-domain Policy with Untrusted Domains
- **OWASP Top 10:2025:** A02 Security Misconfiguration
- **Severity:** Low
- **Vulnerable behavior and impact:** Every origin receives `Access-Control-Allow-Origin: *`. This allows cross-origin access to non-credentialed responses; browsers do not allow wildcard origin responses with credentialed requests.
- **Who can exploit it:** A website origin can make cross-origin requests; practical impact depends on the token and browser context.
- **Recommended fix:** Use an explicit allowlist of required origins or disable CORS if it is not needed.

### M06 — Password-reset token is weak and disclosed

- **Source:** `src/server.js:107-109, 114-116`
- **Seed mapping:** K09
- **CWE:** CWE-640 — Weak Password Recovery Mechanism for Forgotten Password
- **OWASP Top 10:2025:** A07 Authentication Failures
- **Severity:** Critical
- **Vulnerable behavior and impact:** The unauthenticated reset endpoint generates a six-digit token with `Math.random()`, stores it without expiry, and returns it in its response. A caller who knows an account email can request the token and then submit a new password.
- **Who can exploit it:** An unauthenticated caller who knows or can obtain a seeded account email.
- **Recommended fix:** Generate a cryptographically random, single-use, short-lived token; deliver it through a verified out-of-band channel; store only a token hash; rate-limit requests and attempts; never return the token in the API response.

### M07 — Authentication and reset routes lack rate limiting

- **Source:** `src/server.js:89, 103`
- **Seed mapping:** K15
- **CWE:** CWE-307 — Improper Restriction of Excessive Authentication Attempts
- **OWASP Top 10:2025:** A07 Authentication Failures
- **Severity:** High
- **Vulnerable behavior and impact:** Login and password-reset requests have no throttle, attempt tracking, or lockout. Repeated unauthenticated requests can support password guessing and abuse of account recovery.
- **Who can exploit it:** An unauthenticated caller.
- **Recommended fix:** Add per-account and per-source throttling, bounded delays, abuse monitoring, and safe reset responses.

### M08 — Error responses disclose stack traces

- **Source:** `src/server.js:188`
- **Seed mapping:** K10
- **CWE:** CWE-209 — Generation of Error Message Containing Sensitive Information
- **OWASP Top 10:2025:** A10 Mishandling of Exceptional Conditions
- **Severity:** Medium
- **Vulnerable behavior and impact:** The error handler serializes `error.stack` into the HTTP response, potentially disclosing source paths, internal code locations, and dependency details.
- **Who can exploit it:** Any client able to trigger an application error.
- **Recommended fix:** Return a generic error and correlation ID; retain detailed exception data only in protected server-side logs.

### M10 — Payment lookup does not verify ownership

- **Source:** `src/server.js:142-149`
- **Seed mapping:** K11
- **CWE:** CWE-639 — Authorization Bypass Through User-Controlled Key
- **OWASP Top 10:2025:** A01 Broken Access Control
- **Severity:** High
- **Vulnerable behavior and impact:** The route authenticates a caller and selects a payment by its caller-controlled ID, but does not check whether the caller owns the payment or is a bursar. Another student's amount and description can be disclosed.
- **Who can exploit it:** Any authenticated student who can obtain or guess another payment ID.
- **Recommended fix:** Permit bursars by explicit role; otherwise query by both payment ID and authenticated student ID.

### M11 — Receipt route does not verify payment ownership

- **Source:** `src/server.js:161-169`
- **Seed mapping:** K12
- **CWE:** CWE-639 — Authorization Bypass Through User-Controlled Key
- **OWASP Top 10:2025:** A01 Broken Access Control
- **Severity:** High
- **Vulnerable behavior and impact:** The receipt route also selects by caller-controlled payment ID without an owner or bursar check. It can disclose another student's name and payment amount.
- **Who can exploit it:** Any authenticated student who can obtain or guess another payment ID.
- **Recommended fix:** Enforce the same owner-or-bursar policy as payment lookup and encode all HTML output.

### M12 — Sensitive operations do not enforce bursar authorization

- **Source:** `src/server.js:129-140, 151-158, 173-181`
- **Seed mapping:** K16
- **CWE:** CWE-862 — Missing Authorization
- **OWASP Top 10:2025:** A01 Broken Access Control
- **Severity:** Critical
- **Vulnerable behavior and impact:** These handlers require authentication but do not require a bursar role. A student can update arbitrary profiles, submit refunds, and export all payment records. The profile update also accepts a `role` field, allowing account-role changes.
- **Who can exploit it:** Any authenticated student.
- **Recommended fix:** Apply server-side role checks to bursar operations, restrict profile updates to safe fields, and enforce object ownership where applicable.

### M13 — Refund amount is unbounded and payment state is not validated

- **Source:** `src/server.js:151-158`
- **Seed mapping:** K13
- **CWE:** CWE-840 — Business Logic Errors
- **OWASP Top 10:2025:** A06 Insecure Design
- **Severity:** Critical
- **Vulnerable behavior and impact:** The handler converts the supplied amount but does not enforce positive integer cents or compare it with the remaining refundable amount. A caller can request an excessive or negative change to `refunded_cents`.
- **Who can exploit it:** Any authenticated caller; lack of bursar authorization is separately recorded in M12.
- **Recommended fix:** Validate integer cents, require a positive amount, check payment state and remaining refundable balance, and perform validation plus update atomically.

## Conditional review — not included in the confirmed count

### M09 — Cookie attributes are incomplete, but session impact is not established

- **Source:** `src/server.js:96`
- **Seed mapping:** K08
- **Review status:** Conditional; not counted among the 12 confirmed findings.
- **Observation:** The cookie includes `HttpOnly` but omits `Secure` and an explicit `SameSite` attribute. However, the application binds to loopback over HTTP and its authentication middleware accepts only a bearer `Authorization` header; it does not authenticate from this cookie. The cookie-flag omission is present, but the prior candidate overstated the current session impact and its severity should not be Medium without a deployment context that uses HTTPS and this cookie for authentication.
- **Recommended disposition:** Treat as a hardening/configuration note unless the application is changed to use cookie-based authentication or exposed through a relevant network/HTTPS deployment.

### M14 — Possible duplicate-refund race depends on refund semantics

- **Source:** `src/server.js:151-158`
- **Seed mapping:** K14
- **Review status:** Conditional; not counted among the 12 confirmed findings.
- **Observation:** The route has an asynchronous gap before an additive update, so concurrent requests can both increment the total. However, the code does not model a unique refund operation, idempotency key, or external processor call. Since repeated partial refunds are not prohibited by an explicit rule, the code alone does not establish that a second request is a duplicate rather than a separate refund. This overlaps with M13's missing refund-state/amount validation.
- **Recommended disposition:** Count as a distinct concurrency defect only if the intended business rule requires a logical refund request to apply once. If so, enforce idempotency and an atomic state transition; otherwise retain it as an implementation risk, not a confirmed finding.

## Reconstruction limits

The professor's original application had 16 seeded defects. This reconstruction implements 14 vulnerability behaviors; command-injection cases K06 and K07 are intentionally omitted because runnable user-controlled operating-system command sinks could affect the host. This report confirms 12 findings from the current source, with K08/M09 and K14/M14 conditional on context and business rules. It does not claim to reproduce the instructor's source, findings, scan results, or line numbers.
