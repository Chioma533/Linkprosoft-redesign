# Linkprosoft outstanding decisions

Updated: 2026-11-29 (Africa/Lagos). These are the decisions that cannot safely be inferred from source code. Safe, independent remediation has continued around them.

## 1. Wallet and payment accounting

- **Affected findings:** LP-SEC-001, LP-BE-002, LP-BE-003, LP-SEC-007.
- **Information needed:** Whether wallet value is real money, prepaid credit, or display-only; authoritative opening balances; allowed payment/retry/expiry/refund/release states; whether split payments are valid; and who may make manual adjustments.
- **Options:** (a) immutable double-entry ledger with webhook-only credits and audited finance adjustments; (b) retire wallet value if it is display-only; (c) retain mutable balances.
- **Recommended:** (a), with direct employer mutation removed and every provider event idempotent at the database layer.
- **Delay consequence:** The critical arbitrary balance mutation remains a launch blocker; payment/dispute fixes cannot safely define correct state transitions.

**Implementation update:** Direct public wallet mutation is now contained with a non-mutating `410` response. The ledger migration, payment idempotency, and historical reconciliation remain blocked until the required evidence is supplied.

## 2. Canonical production host and cookie topology

- **Affected findings:** LP-BE-004, LP-OPS-003, LP-SEC-005, LP-SEC-004, LP-BE-005.
- **Information needed:** Canonical browser frontend URL, public REST API URL, Socket.IO URL, Google OAuth callback URL, proxy chain, and whether cookies are same-site or cross-site.
- **Options:** (a) one same-site public origin/proxy; (b) explicitly split frontend/API/socket origins with HTTPS `SameSite=None` cookies, explicit CORS/origin/CSRF rules; (c) current drifted configuration.
- **Recommended:** (a) where the deployment platform supports WebSocket upgrades; otherwise (b) with a dedicated socket host and strict origin validation.
- **Delay consequence:** OAuth, cookie restore, CSRF controls, trusted-proxy limits, and Socket.IO staging proof remain blocked.

## 3. Legacy migration baseline and schema owner

- **Affected findings:** LP-DB-001 and LP-DB-002.
- **Information needed:** Exact migration scripts already applied in each environment, a production-schema snapshot or verified manifest, backup/restore owner, and acceptable migration locking/downtime limits.
- **Options:** (a) approve an ordered immutable legacy baseline then introduce a checksum ledger/runner; (b) manually maintain filename selection; (c) rewrite/rename historical migrations.
- **Recommended:** (a). Preserve historical filenames and encode their proven order in an immutable baseline manifest; never infer order from duplicate numeric prefixes.
- **Delay consequence:** CI cannot safely provision a schema or run the full integration suite, and financial/session migrations cannot be deployed reproducibly.

## 4. Impersonation authorization policy

- **Affected findings:** LP-BE-006 and the remaining scope of LP-SEC-002/LP-SEC-006.
- **Information needed:** Which explicit admin role may impersonate; mandatory reason/ticket requirements; protected target accounts; routes allowed while impersonating; maximum duration; and revocation/audit retention policy.
- **Options:** (a) temporarily disable impersonation until the scoped-session design is available; (b) build a separately signed, stored, short-lived, no-refresh session with banner/stop control; (c) keep returning ordinary bearer tokens.
- **Recommended:** (b); choose (a) if that design cannot be completed before launch.
- **Delay consequence:** A privileged bearer credential remains readable in browser JSON, and LP-SEC-002 cannot meet its complete browser-token acceptance criterion.

**Implementation update:** The insecure impersonation endpoint has been disabled with `503` and the browser helper removed. The risk of issuing a new browser impersonation bearer token is contained; a policy decision remains required before the approved session architecture can be implemented and enabled.

## 5. Storage scanning and retention

- **Affected findings:** LP-DB-003.
- **Information needed:** Malware scanner/quarantine provider, supported file types, KYC/legal retention duration, data residency, and operational owner for cleanup/review.
- **Options:** (a) asynchronous scan + quarantine + lifecycle worker + versioned storage policy; (b) retain current signature checks only; (c) disable high-risk uploads until scanner support exists.
- **Recommended:** (a), with private delivery denied until the asset is `ready`.
- **Delay consequence:** Malware/lifecycle proof remains incomplete and private bucket controls cannot be fully demonstrated from source.

## 6. Test environment execution authority

- **Affected findings:** LP-DB-002, LP-OPS-002.
- **Information needed:** A CI/staging credential or service allocation for the dedicated disposable test database after a migration baseline is approved, plus authorization to run the full suite against it.
- **Options:** (a) CI service PostgreSQL with the approved migration runner and transactional test isolation; (b) an externally provisioned ephemeral DB; (c) local developer database only.
- **Recommended:** (a), because the repository already defines a GitHub Actions PostgreSQL service.
- **Delay consequence:** The test guard protects non-test databases, but successful integration verification and dependency-upgrade validation remain unavailable.

## 7. Confirmed financial rules (no further approval required to record)

- Employer wallet value represents real employer money.
- Employers cannot directly withdraw unused employer-wallet funds.
- Employer withdrawals require an authorised, auditable support/admin process.
- Job funding alone does not move money into escrow.
- Appointment/recruitment of a professional is the intended escrow-funding trigger.
- Escrow transfer must be atomic, idempotent and duplicate-safe.
- Escrow principal, employer wallet liability, professional payable funds and platform revenue remain separate.
- Approved refunds return verified funds to the employer wallet and link to the original escrow funding and job.
- Refund credit is not valid from a request or unconfirmed provider operation alone.
- Professionals may withdraw immediately once released funds are available.
- Withdrawal request, provider transfer initiation and confirmed settlement are separate states.

## 8. Unresolved financial decisions requiring approval

- **Funded-job reservation:** Are job-funded amounts reserved against wallet availability, or remain available for other spending until appointment? Owner: finance/product.
- **Partial refunds:** Are partial refunds permitted, and what maximum/maximum remaining balance policy applies? Owner: finance/product/legal.
- **Professional payable/commission timing:** When exactly is escrow released to professional payable funds, and how are commission and platform revenue posted? Owner: finance/product.
- **Employer support withdrawals:** Which support/admin roles may initiate, approve or execute; is dual approval required; which tickets/reasons are mandatory; what limits/reversals apply? Owner: finance/security/product.
- **Opening balances:** What evidence and timestamp authorize historical employer wallet opening balances and any suspense items? Owner: finance.
- **Partial reconciliation exceptions:** How are unmatched, duplicate, reversed or disputed provider events classified and corrected? Owner: finance/operations/provider owner.
- **Withdrawal settlement:** Which provider settlement statuses constitute confirmed payout completion, and what reconciliation polling/webhook evidence is required? Owner: finance/operations.

## 9. Required reconciliation evidence

- Approved migration baseline and read-only production schema/export.
- Wallet snapshot and historical mutation evidence at an approved freeze timestamp.
- Paystack deposit, refund, transfer, fee and settlement exports for the operating period.
- Job/application/assignment/payment/dispute/refund/payout records with stable links.
- Admin/support approvals and audit records for manual adjustments or withdrawals.
- Signed finance/product decisions for opening balances and exceptions.

The evidence package is in `LINKPROSOFT_FINANCIAL_EVIDENCE_COLLECTION.md`. Ledger implementation remains blocked until reconciliation is approved.
