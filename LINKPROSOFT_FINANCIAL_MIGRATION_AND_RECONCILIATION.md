# Financial migration and reconciliation status

Updated: 2026-11-29 (Africa/Lagos)

## Scope

This records the implementation boundary for LP-SEC-001, LP-BE-002, LP-BE-003, and LP-SEC-007. It does not authorize production migration, balance adjustment, payment reversal, or provider action.

## Verified repository evidence

- `employer_wallets` stores a mutable `NUMERIC(14,2)` employer balance. The historical migration explicitly calls it a simulated MVP wallet.
- `POST /api/wallet` incremented, and `PUT /api/wallet` overwrote, that balance directly. Neither accepted a provider event, idempotency key, ledger record, or finance authorization.
- Payments use `payments`, `payment_webhooks`, `payment_disputes`, `job_assignments`, and Paystack references. The payment service currently has independently updated records, best-effort dispute resolution, and no ledger.
- Existing migration prefixes are duplicated. Repository filenames do not prove legacy execution order or the production schema state.
- No checked-in database snapshot, applied-migration ledger, wallet reconciliation export, or authoritative opening-balance source exists.

## Completed containment

Browser wallet mutation helpers have been removed. Existing `POST/PUT /api/wallet` routes are retained for one compatibility window but return `410 Gone` without loading or mutating wallet data. `GET /api/wallet` remains unchanged as a read model.

## Required evidence before ledger data migration

1. A read-only production-schema snapshot and applied-migration manifest, approved by the database owner.
2. An authoritative wallet-balance extract, including currency and as-of timestamp, approved by finance/product.
3. A reconciliation source for historic Paystack references, payment states, refunds, disputes, and manual adjustments.
4. Approved business policies for expiry/retry/refund/release/split payments and finance adjustment authority.
5. A backup/restore owner and rehearsal plan.

Without this evidence, creating opening ledger entries would fabricate financial history or risk double credit/debit. Therefore **ledger schema/data migration is blocked**.

## Approved target design (not yet migrated)

- Immutable journal headers and balanced journal entries in minor currency units.
- Accounts for payer liability, professional payable, platform revenue, provider clearing, wallet liability, and approved adjustment/rounding accounts.
- Provider reference/event and idempotency constraints enforced by PostgreSQL.
- Wallet display balance derived from a protected projection and reconciled to journal entries.
- Payment/dispute transitions change state and write journal/outbox records in one database transaction; provider calls occur outside the open transaction.
- A reconciliation job reports balance, journal, payment, and provider-reference discrepancies without changing data.

## Acceptance gates

The financial findings cannot be marked resolved until a disposable migrated database proves balanced entries, duplicate/out-of-order webhook idempotency, rollback behavior, concurrency safety, and a signed reconciliation of existing production balances.
