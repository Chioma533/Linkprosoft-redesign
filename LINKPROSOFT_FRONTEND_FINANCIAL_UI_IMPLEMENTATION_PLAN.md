# Linkprosoft Frontend Financial UI Implementation Plan

**Status:** In progress — safe Phase 1 frontend remediation implemented  
**Date:** 2026-12-14  
**Primary source:** [Frontend Financial UI Remediation Plan](./LINKPROSOFT_FRONTEND_FINANCIAL_UI_REMEDIATION_PLAN.md)  
**Scope:** Frontend financial journeys only: checkout, wallet, escrow presentation, disputes, payouts, refunds, and admin finance.

## 1. Outcome and delivery rules

Deliver a frontend that renders backend-owned financial state accurately. The UI must never derive authoritative balances from job budgets or raw payment-history pages, calculate fees locally, or represent approval as provider settlement.

This plan does **not** approve the reported 4% professional-side allocation, create opening balances, migrate historical data, or authorize production payments. Those remain product, finance, backend, and reconciliation decisions.

### Implementation progress — 2026-12-14

- Implemented: assignment-ID professional disputes; retryable evidence failures; canonical admin arbitration request; server-refreshing payout approval; truthful refund/payout state styling; removal of job-budget/raw-history financial aggregates; unavailable states for unverified wallet and escrow amounts.
- Verified: focused financial regression tests, `npm run lint` (warnings only), and `npm run build`.
- Blocked by required gates: server-owned quotes and fee policy, wallet/ledger summary and history APIs, payout/refund settlement lifecycle, financial filters/pagination contracts, reconciliation, and provider test evidence.

### Non-negotiable implementation rules

- Treat money as integer minor units with an explicit ISO currency; preserve all IDs as strings.
- Render only documented backend states and server-computed quotes. Do not invent labels, fallbacks, or success states.
- Keep amount, currency, source ID, state, and `asOf`/updated timestamp together in UI state.
- Use the persisted response after every consequential action. Local state may show a request in progress but may not claim settlement.
- Protect mutations against duplicate clicks and rely on a backend idempotency mechanism where the contract provides one.
- For any unknown, unavailable, or malformed financial response, show an unavailable/error state rather than zero, success, or a calculated estimate.

## 2. Workstreams and ownership

| Workstream | Frontend responsibility | Required partner | Exit artifact |
|---|---|---|---|
| Financial contract | Define UI-safe types, response normalization, state-label map, error handling | Backend | Versioned contract matrix and fixtures |
| Policy and terminology | Approve fee, refund, escrow, and payout wording/semantics | Product + Finance | Signed policy decisions and copy glossary |
| Checkout | Render quote and persisted payment state; redirect recovery | Backend + payment owner | Test-mode checkout evidence |
| Wallet | Render summary and paginated history without client aggregates | Backend | Reconciliation-to-snapshot test evidence |
| Disputes | Use canonical assignment/payment IDs, preserve retryable failure state | Backend + operations | Contract and failure-path tests |
| Admin finance | Truthful payout/refund lifecycle, filters, pagination, confirmations | Backend + finance operations | Admin action/settlement evidence |
| Release assurance | Tests, test-mode E2E, accessibility, feature gating | QA + finance approver | Release checklist and sign-off |

## 3. Delivery sequence

### Phase 0 — Financial contract and policy gate

**Goal:** Establish the contracts that make implementation safe. No new ledger/wallet UI is released in this phase.

1. Backend publishes versioned contracts for quote, payment status, wallet summary, wallet history, payout, refund, dispute, and admin list/detail endpoints.
2. Finance and product resolve the open policy questions: fee allocation/effective date, provider-cost variance, rounding, recognition, cancellation/refund/chargeback treatment, escrow trigger, and settlement evidence.
3. Create sanitized fixtures for happy path, validation failure, conflict/idempotency, pending provider event, reversal, permission failure, and unavailable service.
4. Publish a state dictionary mapping every backend enum to approved UI copy and permitted actions.
5. Add a feature-availability matrix: unavailable endpoints must produce a truthful disabled/coming-unavailable state, not an interactive placeholder.

**Frontend preparation:** define normalizers and view-model types; create shared money formatting, financial error, status-badge, pending-action, and unavailable-state components. Do not hardcode endpoint fields that have not been agreed.

**Gate to Phase 1:** named owners approve the contract matrix; fixture payloads parse successfully; each monetary field has unit and currency documentation.

### Phase 1 — Immediate truthfulness and contract repairs

**Goal:** Remove false claims and fix already-supported actions without waiting for new wallet architecture.

| ID | Change | Primary files | Acceptance criteria |
|---|---|---|---|
| FIN-101 | Fix professional dispute creation to submit an assignment ID; retain form/evidence on failure and never show a success toast on a failed request. | `src/pages/professionals/ProjectDetailsSubpage.jsx`, `src/components/ui/ProjectModals.jsx`, `src/api/services/disputeService.js` | Request contains the canonical assignment ID; failed create/upload is visible and retryable; success requires persisted response. |
| FIN-102 | Align admin arbitration method, decision enum, share fields, notes, and assignment field with the confirmed backend schema. | `src/api/services/adminService.js`, `src/hooks/useAdminDisputes.js`, `src/pages/admin/components/disputes/DisputeResolutionModal.jsx` | Only the canonical method/payload is sent; response refreshes the row/detail; invalid shares remain actionable. |
| FIN-103 | Remove local “successful” payout result after approval and unconditional successful refund styling. | `src/pages/admin/AdminPaymentsSubpage.jsx`, `src/pages/admin/components/finance/*` | Approval, transfer processing, settlement, failure, and reversal have distinct server-backed labels. |
| FIN-104 | Remove budget/status-text assertions of escrow funding and mark unavailable balances/escrow truthfully. | `src/hooks/useEmployerOverview.js`, `src/pages/employer/components/EmployerJobOverview.jsx`, professional project/wallet components | No job budget is presented as escrow; unavailable financial data is not rendered as NGN 0 or funded. |

**Gate to Phase 2:** focused tests cover all four changes; a network failure cannot produce a financial success state.

### Phase 2 — Server-owned quote and checkout

**Goal:** Replace client-side fee arithmetic with a backend quote and reliable payment-return recovery.

1. Add a `quote` adapter that retains `quoteId`, assignment ID, minor-unit amounts, currency, expiry, and policy version unchanged.
2. Update checkout to request and render the quote before confirmation. Remove `BUYER_FEE_RATE` and all client fee math only when the approved quote endpoint is deployed.
3. Render each server value with an approved label: employer charge, professional gross/net, platform allocation, provider-cost allocation, and quote expiry where applicable.
4. Model provider return as a recoverable state: re-fetch persisted payment/assignment status by reference; do not regard redirect as confirmation.
5. Treat `sessionStorage` only as a resume hint. Verify assignment, quote expiry, amount, and state from the API before retry. Clear stored context only for agreed terminal states.

**Files:** `src/pages/buyer/PaymentScreen.jsx`, `src/pages/buyer/components/PaymentScreenViews.jsx`, `src/pages/buyer/components/PaymentCheckoutCards.jsx`, `src/api/services/paymentService.js`, `src/utils/paymentFlow.js`.

**Gate to Phase 3:** a test checkout shows exactly the server quote; refresh/return/retry cannot create a second charge; pending, failed, and verified states use the approved state dictionary.

### Phase 3 — Wallet, payment history, and engagement views

**Goal:** Replace raw-history arithmetic with wallet/ledger projections.

1. Replace `useWalletData` calculations with summary and history view models. Never convert UUIDs to numbers or infer balances from a page of payment rows.
2. Preserve history pagination metadata (`items`, `page`, `limit`, `total`, `totalPages`) and add a deliberate load-more/page control.
3. Render separate categories only when supplied by the backend: employer available/committed, escrow held, professional payable, professional withdrawable, and payout in transit.
4. Treat a withdrawal as unavailable until an active payout-request contract exists. Once available, distinguish request submitted, provider processing, settled, failed, and reversed.
5. Update employer views to render backend-confirmed assignment funding/escrow state, not matching status text or budget values.

**Files:** `src/hooks/useWalletData.js`, `src/api/services/walletService.js`, `src/pages/professionals/components/WalletOverview.jsx`, `src/pages/professionals/components/WithdrawalModal.jsx`, `src/hooks/useEmployerOverview.js`, employer wallet/dashboard components.

**Gate to Phase 4:** summary values reconcile to the selected test ledger snapshot and show currency/as-of time; held money is never labelled withdrawable; fetching only page one never changes aggregate totals.

### Phase 4 — Completion, dispute, refund, and payout lifecycle

**Goal:** Make the UI a read/write client of the lifecycle, never a state machine of its own.

1. Replace local-only professional completion/cancellation and employer satisfaction effects with backend commands and a post-action refresh.
2. Show dispute creation, evidence item upload, hold confirmation, decision, and refund as separate lifecycle stages.
3. Label an entered refund figure as **requested amount** until a backend decision returns; link outcome to the original payment/assignment.
4. Add explicit payout and refund states: requested/approved, processing, confirmed settlement, failed, and reversed where supported.
5. For all commands, provide submitting, validation error, conflict/already-applied, retry, and refreshed-result behavior.

**Files:** `src/pages/employer/EmployerOpenDisputeSubpage.jsx`, `src/pages/professionals/ProjectDetailsSubpage.jsx`, `src/components/ui/ProjectModals.jsx`, `src/api/services/disputeService.js`, payment/wallet services and associated admin components.

**Gate to Phase 5:** each action can be safely retried; a browser reload reproduces server state; refund and payout copy never equates approval with settlement.

### Phase 5 — Admin finance completion and controlled release

**Goal:** Give administrators accurate operations tooling after lifecycle APIs exist.

1. Normalize metrics, payment, payout, refund, and dispute rows from actual response envelopes; remove fabricated defaults.
2. Implement only query filters and pagination parameters the backend supports; otherwise remove or disable the control with an explanatory label.
3. Add consequence-aware confirmations with reasons/idempotency keys when required, and refresh list/detail after mutations.
4. Replace editable legacy commission controls with server-returned approved policy, or hide them until policy management is an authorized backend capability.
5. Validate full flows in an isolated non-production environment with provider test evidence and finance review.

**Files:** `src/pages/admin/AdminPaymentsSubpage.jsx`, `src/pages/admin/hooks/useAdminPaymentsData.js`, `src/pages/admin/components/finance/*`, `src/pages/admin/components/disputes/DisputeResolutionModal.jsx`, `src/pages/admin/AdminSettingsSubpage.jsx` where finance controls are exposed.

**Release gate:** contract tests, application tests, finance review, backend reconciliation/production-readiness evidence, and explicit release approval are all complete. Any unmet gate keeps the affected feature unavailable—not simulated.

## 4. Contract matrix to complete before integration

| Domain | Required server response minimum | Client must not do |
|---|---|---|
| Quote | ID, assignment ID, currency, all amounts in minor units, policy version, expiry | Recalculate fees, rounding, or net entitlement |
| Payment | ID/reference, assignment ID, amount/currency, persisted state, timestamps | Treat provider redirect as final confirmation |
| Wallet summary | Explicit balance categories, currency, `asOf` | Sum history rows to manufacture a balance |
| History | UUID IDs, `amountMinor`, currency, state, timestamps, pagination | Cast IDs to numbers or infer aggregate/settled values |
| Dispute | ID, assignment/payment reference, state, hold status, evidence statuses | Send a job ID where assignment ID is required; claim a hold before confirmation |
| Refund | Original payment, requested/decided amount, currency, decision and transfer state | Treat request/approval as returned money |
| Payout | Payout ID, payable amount, provider reference where safe, state/settlement timestamp | Treat admin approval as provider settlement |
| Admin lists | Items, applied filters, pagination, aggregate source/as-of | Fabricate row fields or pagination totals |

## 5. Test plan

Add focused tests alongside the existing Node test suite, using the published fixtures.

- **Normalization:** UUID-safe identity matching; minor-unit formatting exactly once; currency mismatch/missing currency handling; empty/error does not render a success-shaped zero.
- **Checkout:** server quote only; quote expiry; provider return pending; duplicate click/retry; stale stored context.
- **Wallet:** no history-derived totals; held versus withdrawable; history pagination; as-of timestamp; unavailable withdrawal.
- **Disputes:** assignment ID, failed creation, partial evidence-upload failure, retry, canonical admin arbitration payload.
- **Admin finance:** approval versus settlement, refund success/failure mapping, filters/pagination alter request and display, malformed response handling.
- **End-to-end test mode:** employer fund attempt, professional work submission, dispute and resolution, release/payout/refund lifecycle with test-provider events.

Run `npm test`, `npm run lint`, and `npm run build` for every implementation phase. Before release, conduct keyboard, screen-reader-label, mobile/tablet/desktop, and slow/error-network checks on checkout, wallet, dispute, and admin workflows.

## 6. Definition of done

A financial UI capability is complete only when all of the following are true:

- The underlying policy and backend contract are approved and versioned.
- It uses server-owned monetary values and documented states.
- Loading, unavailable, validation, conflict, error, retry, and confirmed-result states are visible and accurate.
- Successful display follows persisted state or confirmed provider settlement—not optimistic UI mutation.
- Automated fixture tests and test-environment flow evidence pass.
- Finance/product approve the displayed terminology and finance operations approve the resulting data.
- Historical/reconciliation and production-readiness gates are met where the feature would expose authoritative balances or enable real money movement.

## 7. Delivery risks and handling

| Risk | Handling |
|---|---|
| Fee policy remains unapproved | Keep fee breakdown capability gated; do not change checkout economics from a reported direction alone. |
| Backend endpoint/state mismatch | Stop at the adapter boundary, capture fixture/response evidence, and resolve the contract before UI rollout. |
| Provider events are delayed or reversed | Keep state pending/processing; query persisted backend status; support refresh and reversal states. |
| Historical balances lack reconciliation | Do not render them as authoritative. Use unavailable or clearly scoped post-cutover views until approved. |
| Partial release exposes mixed semantics | Feature-flag by capability and role; release only complete lifecycle slices. |

**Recommended first sprint:** complete Phase 0 artifacts and FIN-101 through FIN-104. This removes active misrepresentation and failed-action risks while the wallet/ledger contracts are finalized.
