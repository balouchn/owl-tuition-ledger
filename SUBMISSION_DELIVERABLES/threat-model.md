# Threat Model — Owl Tuition Ledger Reconstruction

## Scope and trust boundary

This is a deliberately vulnerable, reconstructed training API, not the instructor's application. It uses synthetic records and binds only to IPv4 loopback (`127.0.0.1`). The only intended client is the student's local machine. Do not expose it to a LAN, public network, reverse proxy, or cloud host.

The HTTP client is untrusted. Login establishes a bearer-token boundary, but the reconstruction has intentionally weak authentication and authorization. The bearer token carries a user ID and role signed with a hard-coded secret. SQLite is the local data store. No external payment processor or mail service is connected; password-reset tokens are returned directly as a training convenience.

## Assets

- Student and bursar account identifiers, emails, roles, password digests, and profile names.
- Payment records, tuition amounts, refund totals, and receipt/export contents.
- Integrity of payment and refund data and the correctness of balance-changing operations.
- Authentication tokens and password-reset tokens.
- Local application source and SQLite database.

All seeded data is fictitious. There are no real credentials, banking details, or production integrations.

## Actors and roles

- **Student:** should view only their own profile, payments, and receipts; may request a password reset for their account. A student should not update another account, perform bursar functions, or alter roles.
- **Bursar:** should perform authorized payment administration and refunds. Bursar actions should be audited and constrained by payment state and amount.
- **Unauthenticated client:** may reach health and authentication/reset entry points but should not access protected records or change balances.

The current reconstruction does not consistently enforce those intended role and ownership boundaries. The defects are training material, not intended behavior.

## Authentication boundaries

`POST /api/login` verifies a password and issues a signed JWT. Subsequent protected routes accept `Authorization: Bearer <token>`. Reset requests and confirmation are separate unauthenticated boundaries. The reset endpoint exposes a short token in its response for training. Login also sets a cookie with incomplete flags, but the current middleware does not authenticate from that cookie; this remains a conditional configuration concern. No rate limiting or account lockout is implemented.

## Money path

1. A student or bursar authenticates.
2. Payment records are read through payment lookup, receipt, and CSV export.
3. Refund requests take an amount from the caller and update `payments.refunded_cents`.
4. The refund update currently has no amount/state validation and separates its initial read from its update with an asynchronous delay. Parallel requests can both increment the total; whether this is a separate double-refund defect depends on the intended idempotency/business rule.

No real payment processor is called. The database refund total is the only balance-like state changed in this reconstruction.

## Entry points and route risks

| Route | Intended access | Current security risks |
|---|---|---|
| `GET /api/health` | Local health check; unauthenticated | Reveals service availability; loopback binding limits exposure. |
| `POST /api/login` | Student and bursar | MD5 password comparison, hard-coded JWT secret, no rate limiting, permissive CORS, weak cookie flags. |
| `POST /api/password-reset` | Unauthenticated account recovery | Guessable six-digit `Math.random()` token, token returned to caller, no rate limiting or expiry. |
| `POST /api/password-reset/confirm` | Holder of reset token | Token has low entropy and no expiry; new password is stored as MD5. |
| `GET /api/students?name=...` | Authorized student/bursar as policy dictates | Search string is interpolated into SQL; broad search is available to every signed-in role. |
| `PUT /api/students/:id/profile` | Bursar-only administrative update | Requires authentication but does not check bursar role or ownership; permits a caller to change another user's display name or role. |
| `GET /api/payments/:id` | Owner student or bursar | No ownership or role check; any signed-in user can look up an arbitrary payment ID (IDOR). |
| `POST /api/payments/:id/refund` | Bursar-only, bounded refund | No bursar check or amount/state validation; concurrent duplicate behavior is conditional on refund idempotency rules. |
| `GET /api/payments/:id/receipt` | Owner student or bursar | No ownership check (IDOR); display name is inserted into HTML without escaping. |
| `GET /api/export.csv` | Bursar-only | Any signed-in user can export all payment data because role authorization is absent (included under M12). |

Errors handled by the final middleware include stack traces in the response. The app allows any CORS origin. These are additional trust-boundary and information-exposure concerns.

## Reconstruction limits

K06 and K07 in the paper refer to command-injection defects. Their actual shell-execution sinks are intentionally not implemented here: introducing a user-controlled operating-system command into a runnable API could affect the host. The manual review confirms 12 findings from this reconstruction; the cookie-flag and refund-concurrency behaviors are conditional, and the two command-injection cases are omitted. The remaining app defects are confined to synthetic data in the loopback-only process. This project does not claim matching source lines, scan results, or the instructor's original code.
