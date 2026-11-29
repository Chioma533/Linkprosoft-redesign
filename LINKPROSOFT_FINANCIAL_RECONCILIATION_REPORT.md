# Linkprosoft Financial Reconciliation Readiness Report

**Date:** 2026-11-29  
**Scope:** Read-only source and migration inspection of the frontend and backend repositories.  
**Outcome:** **BLOCKED — HISTORICAL BALANCES CANNOT BE ESTABLISHED**

## Executive conclusion

The application has a mutable `employer_wallets` balance and a separate, incomplete payment/refund/payout model. There is no immutable wallet ledger, no wallet transaction history, no opening-balance record, and no checked-in base migration that proves the original shape or history of the `payments` and `job_assignments` tables. Payment, refund, payout, dispute, and provider webhook records are not guaranteed to be one-to-one or complete.

The current source is sufficient to design a reconciliation exercise, but not to establish any user's historical or current wallet balance. A database snapshot, migration history, provider exports, and administrative evidence are required before an opening balance can be approved. No balances, financial records, migrations, or provider systems were modified during this investigation.

## Scope and method

Inspected the checked-in frontend and backend source, SQL migrations, routes, repositories, services, controllers, payment-provider adapter, admin finance/dispute/job modules, wallet hooks/services, CI/configuration, and existing remediation documents. Searches were read-only. No production database connection, query, migration, webhook replay, provider API call, or data mutation was performed.

The report describes both the current source state and historical paths relevant to reconstruction. The wallet mutation endpoints have been contained in the current working tree (HTTP 410), but the underlying repository methods remain present and the deployed environment was not verified.

## Confirmed financial business rules

These decisions supersede earlier assumptions:

1. **Employer wallet is real employer money.** Deposits credit the employer's Linkprosoft wallet. Employers cannot directly withdraw unused wallet funds.
2. **Employer withdrawals require support/admin authorization.** Any unused-fund withdrawal must use an auditable support/admin process. No unrestricted employer self-service withdrawal may be implemented.
3. **Job funding does not fund escrow.** Employer funding remains in the employer wallet until appointment/recruitment. Whether funded job amounts are reserved or remain available for other spending is unresolved and not to be implemented yet.
4. **Appointment triggers escrow transfer.** When a professional is appointed to a funded job, the appropriate amount transfers from the employer wallet to the relevant escrow account. The transfer must be atomic, idempotent, duplicate-appointment-safe, and traceable to employer, professional, job, assignment, and payment references.
5. **Separate financial accounts.** Employer wallet liability, escrow principal, professional payable funds, and platform revenue must remain distinguishable.
6. **Refund returns to the employer wallet.** An approved refund credits the employer wallet from the original escrow funding transaction and job. It must not credit twice and must support a partial-refund policy only if that policy is subsequently approved.
7. **No request-only or unconfirmed refund credit.** A refund request or Paystack operation failure/unconfirmed status is not sufficient to credit the employer.
8. **Professional withdrawals.** Professionals may withdraw immediately after escrow is released and funds become available. Separate states are required for released escrow, professional available balance, withdrawal request, transfer initiation, and confirmed payout settlement. Immediate eligibility does not guarantee immediate settlement.

## Confirmed financial flow

1. An employer deposit is credited to the employer wallet through a verified provider event.
2. Funding a job leaves the money in the employer wallet. The current source represents this as a Paystack payment initiated for an accepted assignment, not as a deposit/debit into escrow.
3. Appointment/recruitment is the trigger for escrow transfer, subject to a verified funded amount and approved reservation policy.
4. A future ledger posts the wallet-to-escrow transfer atomically and creates a complete audit trail.
5. Release allocates the escrow amount to the professional available payable balance and records platform commission/revenue separately.
6. A professional withdrawal creates a withdrawal request, then a provider transfer request, and is complete only on confirmed provider settlement.
7. An approved refund debits escrow and credits the employer wallet by the original escrow transaction, subject to approved partial-refund rules and idempotency.

## Current architecture

| Area | Current implementation | Reconciliation implication |
|---|---|---|
| Employer wallet | `employer_wallets(user_id PK, balance NUMERIC(14,2), currency, created_at, updated_at)` from migration `017_create_employer_wallets.sql` | One mutable row; no transaction rows, actor, reason, source, or prior values. Migration calls it a simulated MVP balance. |
| Payments | `payments`, linked to `job_assignments`, payer/payee users, provider reference/status, amount fields, commissions and lifecycle status | Payment rows are the closest transaction source, but base table definition is absent and legacy/current columns coexist. |
| Webhooks | `payment_webhooks` stores provider/event/payload/reference/processed flag | No provider event ID uniqueness or durable retry/error model. A payload row does not prove money settled. |
| Disputes | `payment_disputes` links a payment and assignment, with decision/refund/payout fields added later | Dispute decisions and gateway actions can be recorded separately and may not be atomic. |
| Payouts | `payout_requests` with Paystack transfer references and statuses | Separate from wallet and payments; a completed row is not proof of provider settlement. |
| Refunds | `refund_requests` with optional payment/dispute links and gateway reference | Separate from payment status; processing code can mark completion after provider failure. |
| Provider | Paystack only (`paystackService.ts`) for initialize, verify, refund, recipient and transfer operations | Provider-side authoritative transaction, refund and transfer exports are missing. |
| Frontend | Wallet GET and payment history reads; payment initiation/verification and admin finance actions | No remaining frontend wallet mutation helper in the current tree. |

## Wallet storage, reads, and mutations

### Storage

`src/migrations/017_create_employer_wallets.sql` creates one row per employer, with a non-negative `NUMERIC(14,2)` balance and default NGN. It is explicitly documented as a simulated balance. There is no foreign key to a payment, payout, refund, ledger entry, or audit event.

### Reads

* `src/modules/wallet/walletRepository.ts::getByUserId` creates a missing zero row and then reads the row.
* `walletService.ts::getWallet` maps the SQL numeric value through JavaScript `Number`.
* `walletController.ts::getWallet` exposes the employer's wallet through `GET /api/wallet`.
* `src/hooks/useWalletData.js` loads the wallet and payment history for the frontend.
* `src/modules/admin/users/adminUsersRepository.ts` reads `balance`, currency and `updated_at` for the admin user dossier.

The read path therefore reports the last mutable snapshot, not a calculated balance.

### Mutation paths

Historical/current source paths are:

| Path | Operation | Current state / risk |
|---|---|---|
| `walletRepository.ts::increaseBalance` | `INSERT ... ON CONFLICT DO UPDATE balance = balance + amount` | No longer reachable through the contained route, but remains callable by internal code. No payment/reference/actor/idempotency. |
| `walletRepository.ts::setBalance` | `INSERT ... ON CONFLICT DO UPDATE balance = amount` | Same issue; overwrites history and can conceal prior mutations. |
| `walletController.ts::increaseWallet`, `setWalletBalance` | Former POST/PUT wallet endpoints | Current working tree returns HTTP 410; deployed state still requires verification. |
| Payment initiation/verification/webhook | Creates/updates payment rows and assignment status, but does not mutate `employer_wallets` | Payment state cannot be assumed to equal wallet movement. |
| Admin payout/refund/dispute/job actions | Update payout/refund/payment/dispute rows and call Paystack | No wallet debit/credit linkage or immutable financial event. Some provider failures are not reflected safely. |

No other wallet balance write was found in the checked-in frontend or backend source. The absence of a write path does not prove that historical writes did not occur through the former endpoint, direct SQL, scripts, or another deployed version.

## Payment and provider flow

### Payment creation and verification

`paymentsService.ts::initiatePayment` validates assignment ownership/status and budget, computes amount in kobo, generates a timestamp/reference, calls Paystack initialization, and inserts a `pending_payment` row. There is no active-payment lookup, database uniqueness constraint, idempotency key, or transaction covering provider initialization and local insert. A provider success followed by local insert failure, retries, or concurrent requests can leave duplicates or unmatched provider payments.

`verifyPayment` finds the first row for a provider reference, verifies with Paystack, checks reference and amount, and updates status. The update is conditional on an expected status but is not a transaction with the provider event record.

### Webhooks

`handleWebhook` verifies the Paystack signature, inserts the raw payload into `payment_webhooks`, finds the first payment by reference, calls Paystack verification again, and changes a pending payment to `pending_admin_approval` (or rejects it). Webhook rows have no unique provider event ID, and duplicate detection is based on the payment status/reference rather than an immutable event identity. The controller returns HTTP 200 with an internal error message on exceptions, which can suppress provider retries (also tracked by LP-SEC-007).

### Payment status references

The principal statuses observed in migrations and code are `pending_payment`, `pending_admin_approval`, `held_in_escrow`, `held_pending_review`, `released`, `refunded`, `payment_rejected`, and `failed`; assignment statuses include `pending`, `pending_admin_approval`, `funded`, `released`, and `refunded`. Older code and dashboard queries also reference `completed`, `admin_approved`, and `escrowed`. These sets are not consistent.

## Balance-affecting operations outside the wallet

* Admin approval (`paymentsRepository.ts::approvePaymentByAdmin`) locks a payment and atomically updates payment, assignment and job-posting statuses, but creates no wallet/ledger entry.
* Admin rejection updates payment and assignment state, then attempts a Paystack refund after commit. A provider failure can leave a locally rejected/refunded state without a confirmed refund.
* Dispute resolution computes client refund and professional payout, invokes a gateway refund on a best-effort basis, and can resolve the dispute even when the provider call fails.
* Admin job force-cancel can invoke a Paystack refund independently of the payment service.
* Admin finance payout approval creates a Paystack transfer. The service contains a failure path that can still mark a payout completed when no transfer result is available; this requires code-level remediation and provider reconciliation.
* Admin finance refund processing can update a refund request to completed after a caught Paystack error.
* `manualReleaseEscrow`, `freezeEscrow`, payout, refund, and dispute repository methods directly update financial status columns. Their audit records are useful evidence but do not replace a monetary event log.

These operations are split across `payments`, `job_assignments`, `payment_disputes`, `payout_requests`, and `refund_requests`; none is a canonical balance journal.

## Database inventory and relationships

Relevant checked-in migrations are `004_add_payments_and_webhooks_phase4.sql`, `005_add_phase4_mvp_payment_fields.sql`, `006_create_payment_disputes.sql`, `017_create_employer_wallets.sql`, `020_super_admin_schema_upgrade.sql`, `021_standardize_payment_amount_bigint.sql`, and `028_admin_platform_settings.sql`.

Important gaps:

1. The repository does not contain the base `CREATE TABLE payments` or `CREATE TABLE job_assignments` migration. Their original primary-key types, legacy columns, constraints, and historical indexes cannot be proven from this checkout.
2. Migration numbering is duplicated (`005`, `007`, `015`, `016`, `028`, `029`), and production migration is manually selected by filename. There is no checked-in migration ledger/checksum proving which files ran in production.
3. Migration 021 backfills `amount_bigint` from legacy `amount * 100` and then makes the bigint column required. The source contains no evidence that this historical conversion was independently validated.
4. `payment_disputes.payment_id` is defined as `BIGINT` in migration 006, while later `refund_requests.payment_id` is declared `UUID`; compatibility with the actual payments primary-key type is unverified.
5. The `payment_summary` view refers to legacy amount/commission fields while current services write `amount_bigint` and commission percentages. Reports may therefore disagree with operational records.

## Can balances be reconstructed?

**No, not from this repository or the wallet table alone.** A current row can be read, but it cannot be decomposed into opening balance plus credits, debits, refunds, reversals, payouts, fees, or manual adjustments. Payment records are incomplete as a wallet journal, and provider/webhook/admin records are not guaranteed complete or one-to-one.

| Required evidence | Available in source? | Assessment |
|---|---:|---|
| Current production wallet snapshot with timestamp | No | Must be exported read-only. |
| Complete wallet mutation history | No | No wallet ledger or audit linkage. |
| Complete payment rows and provider references | Partial | Base schema and production contents unavailable. |
| Unique webhook/event history | No | No event-ID uniqueness/durable retry evidence. |
| Paystack charge/verify/refund/transfer export | No | Required from provider. |
| Opening balances and manual adjustments | No | Must come from approved administrator evidence. |
| Payout/refund settlement confirmation | Partial | Local requests exist; provider settlement is not proven. |
| Reproducible schema/migration history | No | Missing base migrations and migration ledger. |

## Existing code conflicts with confirmed rules

| Area | Current implementation | Conflict / required future disposition |
|---|---|---|
| Job acceptance and appointment | `acceptAndFundService.ts` accepts the application, creates `job_assignments`, rejects other applications, sets the job to `pending_payment`, and creates a notification. It contains no wallet debit or escrow credit. | Appointment is the likely implementation trigger, but escrow transfer must be added atomically/idempotently with assignment and the confirmed funded amount. |
| Job funding UI | `PaymentScreen.jsx` calls `accept` before `payments.initiate`, then labels the payment action "Pay to Escrow". | Funding is provider checkout and does not presently prove wallet funding or escrow. UI wording must not claim escrow until the ledger event exists. |
| Payment initiation | `paymentsService.initiatePayment` creates a Paystack transaction and local `pending_payment`; the transaction may be repeated because provider-reference uniqueness/idempotency is incomplete. | It must not imply wallet/escrow transfer by status alone. Add duplicate prevention and wallet/deposit semantics only after reconciliation. |
| Employer wallet | Only `employer_wallets.balance` exists; direct mutation routes are 410 in current source but repository methods remain. | Wallet liability is real money, but no deposit/credit history or employer withdrawal-support workflow exists. |
| Professional balance | `useWalletData.js` derives a professional `availableBalance` from payment-history statuses. No professional wallet/payable table or balance projection was found. | Derivation is not an immutable payable balance. Add no withdrawal implementation until released/payable ledger accounts exist. |
| Professional withdrawal UI | `WithdrawalModal.jsx` simulates PIN, a fixed fee, immediate arrival and success without an API request or payout record. | This conflicts with confirmed rules. Remove/suppress as a live withdrawal until withdrawal request, transfer initiation and settlement states are implemented. |
| Professional payout backend | `payout_requests` exists and admin finance can initiate Paystack transfer, but no professional payout-request creation endpoint was found. | Requires explicit withdrawal request and eligibility checks, plus provider settlement confirmation. |
| Payout status | Approve marks `processing` when a transfer object exists or `completed` when no transfer result exists. | It can record completion without confirmed settlement. This must become initiation then settlement-confirmed completion. |
| Refund initiation | Admin job/dispute/finance paths call Paystack refunds and then mark local refund/dispute status independently or best-effort. | It does not safely return money to the employer wallet or prove confirmed settlement. Partial and duplicate credit require ledger design. |
| Support/admin employer withdrawals | Admin finance routes and audit logging exist, but no employer unused-wallet withdrawal request or support workflow was found. | No employer withdrawal route exists yet; add only under an approved support/admin authorization and audit policy. |
| Admin authorization/audit | Finance routes use `protect, authorize("admin")`; actions call `logAdminAction`, but audit write failures are intentionally not rethrown. | Authorization exists at route level, but support-role scope, dual approval, reason requirements, and immutable/atomic audit are not established. |

## Known inconsistencies and unsafe conditions

* Mutable wallet snapshot has no source-of-truth relationship to payments.
* Duplicate payment initiation is possible (LP-BE-002).
* Payment, assignment, dispute, payout, and refund state transitions can be non-atomic (LP-BE-003).
* Webhook persistence lacks event idempotency and controller errors can suppress retries (LP-SEC-007).
* Provider references are looked up with `LIMIT 1` and are not proven unique.
* Local refund/payout completion can be recorded after a provider failure.
* Dashboard/status queries use status names that differ from the migration state machine.
* Legacy major-unit and current minor-unit amount columns coexist; historical conversion cannot be trusted without data sampling.
* `Number` is used to map SQL numeric wallet values, creating avoidable precision risk for large values.
* Admin dossier handling can silently return no wallet when the query fails, which is not evidence of a zero balance.
* Current route containment is not proof that production was deployed with the same code.

## Evidence required before reconciliation

Obtain a point-in-time, read-only database snapshot or exports containing wallet rows, all payment/webhook/dispute/payout/refund rows, assignments, users as stable IDs only, audit events, and the exact applied migration list/checksums. Include deleted/soft-deleted records and database timezone.

Obtain Paystack exports/API reports for charges, transaction verification, refunds, transfers, transfer recipients, provider references, event IDs, statuses, amounts, fees, settlement dates, and reversals for the complete operating period. Do not provide secret keys; exports should be redacted to stable identifiers and necessary financial fields.

Obtain administrator-approved records for any seed funding, manual wallet changes, cash adjustments, chargebacks, offline refunds, or corrections, including timestamp, actor, amount, currency, reason, and supporting evidence.

## Proposed read-only reconciliation procedure

1. Freeze the evidence window and record database/provider extraction timestamps; do not freeze or alter balances.
2. Snapshot/export the tables and migration metadata above using a read-only database role.
3. Normalize all money to integer minor units only after validating currency and the historical `amount` conversion assumption.
4. Build duplicate reports for user/reference/event ID/payment/assignment links without deleting or merging rows.
5. Match local payments to Paystack charges by provider reference and amount; separately match refunds and transfers by provider reference.
6. Produce a status-transition report and identify impossible, missing, or conflicting transitions.
7. Reconstruct candidate cash-flow timelines per user from verified evidence only; keep unknown/unmatched items in an explicit suspense category.
8. Compare the candidate total with the stored `employer_wallets.balance`; never overwrite it during discovery.
9. Have finance/admin owners review every unmatched item and approve opening-balance treatment.
10. Publish an exception report and signed reconciliation scope. Only after approval should ledger design/implementation begin.

## Decisions requiring approval

1. **Opening balance policy (LP-SEC-001):** whether to accept an administrator/provider-supported opening balance, require a full historical reconstruction, or keep unmatched amounts in suspense. Recommended: no fabricated opening balance; use suspense until evidence is approved.
2. **Wallet meaning:** confirm whether `employer_wallets.balance` represents deposited cash, escrow, available funds, or an MVP display value. This changes which payment/refund/payout events are in scope.
3. **Authoritative provider scope:** confirm Paystack account(s), currencies, environments, and complete operating dates for export.
4. **Treatment of duplicates and unmatched provider events (LP-BE-002/LP-SEC-007):** decide whether finance will investigate, refund, or hold each exception; do not silently collapse records.
5. **Refund/payout recognition:** confirm whether recognition occurs on request, provider acceptance, or confirmed settlement.
6. **Migration/data access:** provide an approved disposable database snapshot and the production migration ledger. Without this, schema and historical completeness cannot be validated.

Delaying these decisions leaves balances non-auditable and blocks immutable-ledger implementation; it does not justify changing current balances.

## Readiness gates

The system is not ready for ledger implementation until the evidence package is complete, provider matches and exceptions are reviewed, an opening-balance policy is approved, and a reconciliation report is signed by the responsible finance/administrator owner. The present assessment remains **BLOCKED — HISTORICAL BALANCES CANNOT BE ESTABLISHED**.

## Traceability to remediation findings

* **LP-SEC-001:** direct wallet mutation is contained in the current source, but historical balances and opening funds remain unproven.
* **LP-BE-002:** payment initiation lacks idempotency/uniqueness; duplicate analysis is required.
* **LP-BE-003:** payment/dispute/refund state changes are not consistently atomic.
* **LP-SEC-007:** webhook errors expose internal messages and may suppress provider retries.
* **LP-DB-001/LP-DB-002:** missing/duplicated migration history and unavailable disposable production-shaped data prevent reliable verification.

