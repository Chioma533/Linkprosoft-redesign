# Linkprosoft Financial Evidence Collection

**Status:** Read-only collection checklist. No production database, provider, or financial action is authorized by this document.

## Confirmed business rules

- Employer wallet funds are real money owned by the employer.
- Employers cannot perform unrestricted self-service withdrawal of unused wallet funds.
- Employer withdrawal requires an authorized, auditable support/admin process.
- Funding a job leaves funds in the employer wallet; job funding is not escrow.
- Appointment/recruitment is the intended escrow-funding trigger.
- Escrow transfer must be atomic, idempotent, and duplicate-safe.
- Escrow, employer wallet liability, professional payable funds, and platform revenue remain separate.
- Approved refunds return funds to the employer wallet and link to original escrow funding and job.
- Refund credit requires confirmed settlement; it must not be based solely on a request or failed operation.
- Professionals can withdraw immediately after released funds become available.
- Withdrawal eligibility is separate from provider transfer initiation and confirmed payout settlement.
- Partial refunds are not implemented and remain subject to approval.

## Database evidence

Required point-in-time exports:

- Read-only production schema snapshot.
- Applied-migration manifest and checksums.
- `employer_wallets` rows with currency and extraction timestamp.
- `payments`, `payment_webhooks`, `job_assignments`, `payment_disputes`, `payout_requests`, and `refund_requests`.
- `jobs`, applications, professional profiles, users, and stable reference IDs required to trace appointment.
- `admin_audit_logs` and support/ticket records for manual adjustments or withdrawals.
- Soft-deleted rows and timezone/database settings.

All exports must use a read-only role and preserve stable IDs. No balance data may be modified.

## Provider evidence

Collect redacted Paystack exports/API reports covering:

- Deposits/charges and verification responses.
- Transaction references, event IDs, statuses, amounts, fees, and settlement timestamps.
- Refund requests, refund status, settlement timestamps, reversals, and references.
- Transfer recipients and transfer initiation/success/failure/reversal records.
- Settlement reports covering the complete operating period.
- Account/currency identifiers and the approved evidence window.

Do not export or store secret keys.

## Administrative evidence

For any historical employer-wallet withdrawal or manual adjustment, collect:

- Actor/support ticket/admin identity.
- Employer and protected target identity.
- Reason and authorization evidence.
- Amount, currency, timestamps and original source transaction.
- Provider reference and settlement confirmation where applicable.
- Reversal/correction linkage.
- Approval and audit trail.

## Reconciliation outputs

The reconciliation job must produce, without mutation:

- Employer wallet opening and extracted closing snapshots.
- Wallet deposit/withdrawal/refund candidate timelines.
- Job-funded and appointment-triggered escrow candidates.
- Escrow-to-professional release candidates.
- Professional withdrawal request, transfer initiation, and settlement candidates.
- Duplicate provider event/reference reports.
- Out-of-order and unmatched event reports.
- Refund duplicate/partial/unmatched reports.
- Platform revenue and fee separation reports.
- Explicit suspense exceptions for unsupported/unmatched items.

No candidate opening balance or ledger entry may be created until evidence is approved.

## Blocked prerequisites

1. Approved migration baseline and production-schema snapshot.
2. Authoritative opening wallet balances and currency/as-of timestamps.
3. Complete Paystack charge/refund/transfer evidence.
4. Approval of job-funded reservation behavior.
5. Approval of partial-refund policy.
6. Approval of professional payable wallet semantics and commission timing.
7. Approval of employer support/admin withdrawal roles and dual-authorization policy.
8. Signed reconciliation exceptions and opening-balance treatment.
