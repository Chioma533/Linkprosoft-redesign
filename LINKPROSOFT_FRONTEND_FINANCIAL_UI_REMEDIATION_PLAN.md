# Linkprosoft Frontend Financial UI Remediation Plan

**Status:** Read-only audit and proposed implementation plan  
**Scope:** Employer, professional, and admin financial journeys in the frontend  
**Backend reference:** `../umarks/Linprosoft-Backend/docs/LINKPROSOFT_FINANCIAL_REMEDIATION_IMPLEMENTATION_PLAN.md`

This document records observed frontend behavior and proposes a UI/API integration plan against the backend financial remediation architecture. It does not change application code, authorize a financial policy, establish historical balances, or approve a production migration.

## 1. Executive summary

The frontend currently presents several financial experiences—Paystack checkout, escrow summaries, wallet balances, professional withdrawals, employer disputes, and admin finance tools—but they do not form one consistent financial lifecycle. Some values are locally derived from job budgets or payment rows, some screens promise escrow or settlement states before the backend confirms them, and important actions either have no supporting endpoint or use a mismatched request contract.

The largest immediate UI/data correctness problem is payment history. The backend history endpoint returns `SELECT *` payment rows, including UUID `payer_id`/`payee_id` and `amount_bigint` in minor units (kobo). The frontend converts IDs to numbers and reads NGN-denominated `amount`/`totalAmount` fields. On UUID IDs, comparisons do not match; the listed history-derived balances and rows therefore cannot be treated as reliable.

The reported CEO fee direction is **4% deducted from the professional’s agreed payment** (2.5% Linkprosoft allocation + 1.5% Paystack-cost allocation); the employer pays the agreed job budget without an added buyer fee. For a ₦100,000 budget, the proposed illustrative split is ₦96,000 paid to the professional, ₦2,500 allocated to Linkprosoft, and ₦1,500 allocated to provider costs. This is recorded as a reported direction, not independently verified formal approval. Finance must validate actual Paystack charges, treatment of variances/tax/refunds, recognition timing, and alignment with existing commission settings before implementation. The current checkout’s hardcoded 1% buyer-side fee and backend’s existing 1% buyer/15% seller defaults are inconsistent with that direction.

**Recommendation:** First remove misleading money-state claims and correct API contracts. Then build frontend journeys only against versioned, backend-owned ledger/wallet/payment contracts after the backend’s evidence and approval gates are satisfied. Do not use frontend calculations or optimistic local state as financial authority.

## 2. Scope, evidence, and constraints

### Included

- Employer offer-to-payment/escrow checkout and payment status.
- Employer and professional wallet/transaction views.
- Completion, release, and dispute entry points.
- Admin finance, payout/refund, commission, and dispute-resolution screens.
- Existing frontend service/hooks and corresponding backend route/validation behavior needed to establish API dependencies.

### Excluded

- Implementing frontend or backend code, migrations, database changes, production access, Paystack calls, or historical reconciliation.
- Determining authoritative opening balances, confirming past settlement/refund outcomes, or changing the approved commercial policy.
- Redesigning unrelated navigation, profile, messaging, or job-posting experiences.

### Evidence basis

The audit inspected the frontend checkout, wallet hooks/services/components, employer job/overview/dispute views, professional project/dispute views, and admin finance/dispute views, as well as relevant backend payment, wallet, assignment, dispute, and finance routes/repositories/validation. Conclusions below distinguish source-confirmed facts from business-policy dependencies. No production database or provider system was queried.

The frontend working tree had pre-existing local changes in `src/components/common/VerificationBadge.jsx` and an untracked `src/components/ui/verified-badge.tsx`; these are unrelated and must be preserved.

## 3. Current financial journeys

### Employer: select offer → checkout → Paystack

`src/pages/buyer/PaymentScreen.jsx` accepts an offer if it has no assignment, stores a pending checkout context in `sessionStorage`, calls payment initiation, and redirects to Paystack. It calculates `BUYER_FEE_RATE = 0.01`, adds the resulting fee to the offer price, and passes both figures to checkout UI. The UI calls this “Pay to escrow.” Backend payment initiation currently operates on an assignment and the provider verification flow records `pending_admin_approval`; it is not evidence that funds are already in an available wallet or released into escrow. Employer acceptance and charge initiation are separate actions and need explicit recovery/idempotency behavior.

After Paystack returns, the frontend verifies the reference and removes stored checkout context for a subset of statuses. The displayed success/status wording must follow the actual persisted backend state, not imply that a provider callback alone means escrow is released or work can safely begin.

### Employer: job dashboard → completion / dispute

`src/hooks/useEmployerOverview.js` calculates `escrowTotal` by summing budgets for jobs whose status text contains “escrow.” It does not read an authoritative escrow balance. `src/pages/employer/components/EmployerJobOverview.jsx` labels the job “Escrow Funded & Protected” and displays the full job budget. The completion path updates satisfaction and optimistically updates local state; it must not be presented as proof that funds were released.

`src/pages/employer/EmployerOpenDisputeSubpage.jsx` obtains an assignment ID and calls the assignment dispute endpoint, then attaches uploaded evidence. Requested refund value is stored only in notes, not submitted as an approved refund instruction. Its notice says filing locks escrow and resolution typically takes 3–5 business days; these statements require backend policy/state confirmation before being represented as guarantees.

### Professional: wallet → earnings / withdrawal

`src/hooks/useWalletData.js` derives professional balance, earnings, withdrawn amount, spending, escrow rows, and recent activity from payment history. Besides the UUID/minor-unit contract mismatch described above, the UI treats `held_in_escrow` and `held_pending_review` as “Available Balance,” treats `released` as “Total Withdrawn,” and counts every payee payment toward `totalEarnings` regardless of state. These states do not establish that funds are withdrawable or have been paid out.

`src/pages/professionals/components/WalletOverview.jsx` labels the derived amount “Total Balance,” “Available Balance,” “Total Earnings,” and “Total Withdrawn.” The withdrawal modal is explicitly a placeholder and says no money moves; keep that honesty until a supported payout request/settlement journey exists.

### Professional: project → submit / dispute

`src/pages/professionals/ProjectDetailsSubpage.jsx` uses locally simulated messages/completion/cancellation states. Its dispute handler sends `job.id` to a backend endpoint whose route expects an assignment ID. On a failed request, its catch path still shows a success toast and closes the modal. Its escrow panel hardcodes the full budget as funded.

### Admin: finance and dispute decisions

Admin finance screens read backend metrics/lists, but payout/refund filters and pagination are partly decorative, and result normalization assumes fields and states that are not established by the backend response. The payout approval handler changes the row to “Successful” and opens a success modal immediately after an approval API response; approval is not necessarily a confirmed provider transfer settlement.

The admin dispute UI submits `PATCH /api/admin/disputes/:id/arbitrate` with `resolution`, `clientPercentage`, `proPercentage`, and `notes`. Backend exposes `POST /api/admin/disputes/:id/arbitrate` and validates `decision` (`REFUND_CLIENT`, `RELEASE_TO_PROFESSIONAL`, `SPLIT`), `clientSharePercentage`, `professionalSharePercentage`, and `resolutionNotes`. The frontend request therefore cannot satisfy the current route contract. Assignment uses `adminId` in the frontend service while backend validation expects `assignedAdminId`; confirm call-site usage and fix the contract if the action is live.

The commission screen defaults to 10%, supports editable standard/category rates, and enables automatic and tiered settings. This conflicts with both the existing backend fee defaults and the reported 4% professional deduction direction. This is a policy/control mismatch, not a safe place to independently set the rate.

## 4. Prioritized findings and recommended UI treatment

| Priority | Finding | User/admin impact | Recommended treatment |
|---|---|---|---|
| P0 | Wallet history fields and identity types do not match: backend returns UUIDs and `amount_bigint` in kobo; frontend compares numeric IDs and reads `amount`/`totalAmount`. | Balances/history may appear as zero or be wrong; totals must not be relied on. | Stop deriving financial balances from raw payment history. Use a typed, currency-explicit wallet summary/history contract and show a clear unavailable/error state until available. |
| P0 | Professional “available” funds include escrow/review states; “withdrawn” is inferred from `released`. | Misstates payable and settled money. | Separate escrow, payable/withdrawable, payout pending, and payout settled. Only render backend ledger-derived values with explicit state/currency/as-of metadata. |
| P0 | Professional dispute submits job ID instead of assignment ID and reports success on API failure. | Dispute may not be created while user is told it succeeded. | Require a valid assignment ID, surface API failure, retain form/evidence for retry, and show success only after confirmed dispute creation. |
| P0 | Admin arbitration HTTP method and payload disagree with backend route/schema. | Admin resolution action fails or cannot be processed. | Align method, enum, field names, percentage semantics, and server response. Keep resolution pending until the server confirms the persisted state. |
| P0 | Checkout adds a hardcoded 1% buyer fee while the reported direction allocates 4% from the professional’s payment. | Employer total and professional net are misrepresented; fee policy is inconsistent. | Remove hardcoded calculation after backend policy implementation is approved. Display a server-returned, itemized quote: employer total, professional gross/net, platform allocation, provider-fee estimate/actual treatment, and currency. |
| P1 | Payment success/escrow labels and employer job “escrow total” are driven by status text, job budget, or provider verification. | Users may believe money is protected/released when it is only pending review or merely a job budget. | Render authoritative payment/ledger state; distinguish “payment initiated,” “provider confirmed,” “awaiting review,” “held,” “released to payable,” and “payout settled.” |
| P1 | Employer completion updates satisfaction but is not equivalent to money release; professional completion/cancellation is local-only. | Parties may expect a transfer/refund that did not happen. | Use explicit submission/approval states and backend commands; never optimistically label funds released. |
| P1 | Refund amount is only embedded in dispute notes; there is no user refund decision flow there. | Request can be mistaken for an approved/processed refund. | Label it “requested amount” only. After policy and backend support exist, show requested → decided → processing → confirmed states with original payment linkage. |
| P1 | Payout approval is presented as successful transfer; refund rows always receive success styling. | Admin reporting and support decisions may be based on false settlement signals. | Preserve backend status verbatim with safe mapped labels; show approval separately from provider transfer initiation and confirmed settlement. |
| P1 | Admin search/status/type/date filters and payout/refund pagination are not applied to requests or local rows; pagination text is hardcoded. | Admins cannot reliably scope or review the displayed records. | Implement filters against supported query params, track pagination from response metadata, and disable/remove unsupported controls. |
| P2 | Wallet history request unwraps arrays but does not preserve pagination metadata; the view only uses the first page. | Incomplete transaction history and misleading totals. | Retain and render pagination metadata; use server summaries for aggregate totals. |
| P2 | Checkout state in `sessionStorage` can be stale and is only cleared for selected states. | Retry/resume can refer to an outdated offer/assignment. | Treat stored context as non-authoritative; re-fetch assignment/quote/status before retrying and clear it only according to explicit terminal/retry rules. |

## 5. Target journeys (after backend gates)

### Employer funding and engagement

1. Employer chooses a professional/offer and sees an authoritative quote before confirming.
2. Quote clearly separates agreed job budget from fees. Under the reported direction, employer charge equals the agreed job budget; 4% is allocated from professional gross entitlement, subject to final approved semantics and provider validation.
3. If an employer wallet is adopted, employer deposits funds into the wallet. UI distinguishes deposit pending, provider confirmed, and available wallet funds. Funding a job is not escrow.
4. On the approved appointment/recruitment event, display the backend-confirmed transfer from employer wallet liability to the assignment escrow, with amount, currency, assignment, and timestamp.
5. Payment-provider redirects/webhooks show pending/verified states accurately and support idempotent retry without accepting a client-calculated amount.

### Work completion, release, and professional payout

1. Professional submits work against the assignment; employer can approve or dispute according to the agreed workflow.
2. Escrow remains held during review/dispute. Completion approval triggers a backend ledger operation, not a frontend balance edit.
3. UI separately shows escrow release to professional payable, payout request/provider transfer, and confirmed settlement.
4. Withdrawable amount comes from a backend wallet summary that excludes escrow and pending/reversed payouts. Withdrawal is disabled or clearly marked unavailable when the API/policy is not active.

### Dispute and refund

1. Either eligible party creates a dispute using a real assignment/payment reference; evidence upload/link status is visible per item.
2. UI labels refund amount as a request, never as a decision. A dispute hold is shown only when backend confirms it.
3. An admin chooses a schema-supported resolution; the UI presents the server’s current decision and the exact client/professional split before confirmation.
4. Refund proceeds through approved, processing, and provider-confirmed states, linked to the original payment and wallet/ledger postings. The dispute resolution screen does not imply that a refund has settled.

### Admin finance oversight

1. Dashboard summaries identify currency, as-of timestamp, filters, and source (ledger/projection).
2. Payout/refund rows use backend statuses, IDs, amounts, and provider references without fabricated defaults.
3. Admin actions use idempotency/reason fields where backend contract requires them, require confirmation for consequential actions, and refresh the detail/list after response.
4. Commission reporting separates platform revenue from provider costs and does not infer a 4% gross collection from a historical commission field.

## 6. Frontend files likely to change

The following is a planning inventory, not authorization to edit these files before API/policy gates:

### Shared payment and wallet

- `src/pages/buyer/PaymentScreen.jsx` — remove client-owned fee arithmetic; show server quote and persisted payment state; handle accepted-assignment/checkout recovery.
- `src/pages/buyer/components/PaymentScreenViews.jsx` and `src/pages/buyer/components/PaymentCheckoutCards.jsx` — quote breakdown, accurate status labels, actionable pending/failure/retry states.
- `src/api/services/paymentService.js` and `src/utils/paymentFlow.js` — typed/normalized response contract, no implicit fee math.
- `src/hooks/useWalletData.js` — replace raw payment-row arithmetic with authoritative summary/history; preserve UUID strings; distinguish balances and states.
- `src/api/services/walletService.js` — wallet summary/history/deposit/withdrawal API integration when routes are implemented; return pagination metadata and explicit errors.
- `src/pages/professionals/components/WalletOverview.jsx` and `src/pages/professionals/components/WithdrawalModal.jsx` — label categories truthfully; enable withdrawal only when supported.
- Employer wallet/dashboard components — display real wallet/escrow contracts and avoid deriving escrow from job budget.

### Engagement, completion, disputes

- `src/hooks/useEmployerOverview.js` and `src/pages/employer/components/EmployerJobOverview.jsx` — remove budget-as-escrow calculations; refresh state after backend action.
- `src/pages/employer/EmployerOpenDisputeSubpage.jsx` — retain requested refund as a request, present confirmed hold status only, and make evidence-upload partial failures/retry state explicit.
- `src/pages/professionals/ProjectDetailsSubpage.jsx` and `src/components/ui/ProjectModals.jsx` — use assignment identifiers, replace local-only money-affecting actions with backend-backed states, fix false-success error path.
- `src/api/services/disputeService.js` — retain exact evidence contract and expose typed dispute lifecycle operations only when backend supports them.

### Admin

- `src/api/services/adminService.js` and `src/hooks/useAdminDisputes.js` — align arbitration/assignment methods and payloads; do not mutate local status into a resolved state without a confirmed response.
- `src/pages/admin/components/disputes/DisputeResolutionModal.jsx` — display decision shares and confirmation based on the canonical backend schema.
- `src/pages/admin/AdminPaymentsSubpage.jsx`, `src/pages/admin/hooks/useAdminPaymentsData.js`, and `src/pages/admin/components/finance/*` — normalize actual API response types, implement real filters/pagination, separate approval from settlement, and remove unconditional refund-success styling.
- `src/pages/admin/components/finance/FinanceCommissionTab.jsx` — replace editable legacy percentages with approved, server-returned policy and fee allocations; hide or disable unsupported settings.

### Tests

- Add focused coverage in existing `tests/*.test.mjs` for UUID/minor-unit payment history normalization, zero/empty/error states, quote breakdown rendering, payout approval versus settlement, and dispute failures/contracts. Existing `tests/professionalWithdrawalUnavailable.test.mjs` and `tests/employerJobSelection.test.mjs` are relevant regression locations.

## 7. Proposed frontend data contracts

These are recommended shapes for coordination, not existing backend contracts. Final naming/versioning must be agreed with backend before implementation.

```json
{
  "currency": "NGN",
  "asOf": "ISO-8601 timestamp",
  "balances": {
    "employerAvailableMinor": 0,
    "employerCommittedMinor": 0,
    "escrowHeldMinor": 0,
    "professionalPayableMinor": 0,
    "professionalWithdrawableMinor": 0,
    "payoutInTransitMinor": 0
  }
}
```

All amounts should be integers in minor units with an explicit currency and documented units. If APIs return major units instead, use a distinct, explicit field name; never overload `amount`.

```json
{
  "quoteId": "opaque-id",
  "assignmentId": "uuid",
  "currency": "NGN",
  "employerChargeMinor": 10000000,
  "professionalGrossMinor": 10000000,
  "professionalNetMinor": 9600000,
  "platformAllocationMinor": 250000,
  "providerCostAllocationMinor": 150000,
  "feePolicyVersion": "approved-version",
  "expiresAt": "ISO-8601 timestamp"
}
```

The example shows the reported 4% allocation on ₦100,000 only; it is not a committed production amount or provider-fee guarantee. The backend must compute and validate the quote, including rounding and any actual-fee variance policy. The frontend should render quote values, not recalculate them.

```json
{
  "id": "uuid",
  "assignmentId": "uuid",
  "payerId": "uuid",
  "payeeId": "uuid",
  "amountMinor": 10000000,
  "currency": "NGN",
  "state": "pending_admin_approval",
  "createdAt": "ISO-8601 timestamp",
  "updatedAt": "ISO-8601 timestamp"
}
```

History endpoints should return typed rows and pagination (`items`, `page`, `limit`, `total`, `totalPages`). Wallet aggregates should come from ledger/projections and include a clear as-of timestamp; a client must not reconstruct authoritative totals from a truncated history page.

## 8. Backend/business dependencies and decisions

Frontend financial work is blocked on, or dependent upon:

1. Backend completion and approval of the financial remediation architecture: canonical journal/ledger, projections, idempotency, and reconciliation.
2. Formal confirmation of the reported 4% professional-side fee policy, including whether the 1.5% is an allocation/estimate or an actual pass-through, how fee variances and rounding are handled, whether fees are retained on refunds, and accounting/tax recognition.
3. A server-owned quote endpoint defining employer charge, professional payable, platform revenue, and provider cost, plus a policy/version identifier.
4. Explicit wallet semantics and supported endpoints for employer deposits, employer balance/commitment, professional payable/withdrawable balances, and withdrawal lifecycle. Current wallet read/mutation routes do not implement the planned complete user-facing flow.
5. Confirmed escrow trigger and exact relationship among job budget, appointment/assignment, provider charge, admin review, escrow state, and cancellation.
6. Confirmed completion, satisfaction, dispute-hold, partial-refund, refund-to-wallet, and payout-settlement policies.
7. Consistent IDs and state enums in payment-history, assignment, dispute, payout, and refund contracts. Specifically, backend payment history currently exposes raw `payments` rows; the frontend must not guess the shape.
8. Corrected and tested admin arbitration/assignment endpoint method and payload integration.
9. Approved opening balances and reconciliation evidence before showing historical balances as authoritative.
10. Production-ready provider event handling and confirmed status semantics for charge, refund, transfer, reversal, and settlement. Frontend wording must follow those states.

The CEO’s reported direction does not, by itself, settle the historical questionnaire’s pending approval or remove the reconciliation report’s blocked status. UI work must not be used to imply those gates have passed.

## 9. Phased implementation and acceptance gates

### Phase 0 — Contract and policy gate

- Backend/product/finance agree on canonical endpoints, units, state enums, event meanings, fee policy, and lifecycle.
- Publish representative sanitized request/response fixtures and error responses.
- Acceptance: no frontend implementation relies on inferred field names, local calculations, or unspecified policy.

### Phase 1 — Correctness and truthful status (safe before new ledger UI)

- Fix admin dispute contract and professional dispute assignment-ID/error behavior.
- Remove false “successful” states after payout approval and unconditional refund success styling.
- Mark unavailable/unverified totals and escrow states as unavailable or pending rather than calculating guesses.
- Acceptance: failed operations visibly fail; all financial state labels map to confirmed backend state; no unverified balance is presented as withdrawable.

### Phase 2 — Quote and checkout integration

- Add backend-owned quote display; remove hardcoded buyer fee only when the approved quote endpoint is deployed.
- Make checkout idempotent/recoverable across redirects and refreshes.
- Acceptance: displayed employer charge and professional allocation match the quote; redirect/verification statuses match persisted backend state; duplicate retries do not duplicate charge or assignment.

### Phase 3 — Wallet and engagement views

- Replace client-derived totals with backend wallet summary and paginated ledger history.
- Add deposits/commitments/escrow status only when corresponding backend operations exist.
- Acceptance: summaries reconcile to the selected ledger snapshot and are tagged with currency/as-of time; escrow does not include ordinary job budgets.

### Phase 4 — Completion, dispute, refund, and payout lifecycle

- Integrate backend-backed transitions and accurate pending/processing/confirmed states.
- Add explicit requested/decided/processed refund states and payout settlement evidence.
- Acceptance: each consequential transition is confirmed by backend, refreshable from the API, idempotent, and auditable; no optimistic display is mistaken for settlement.

### Phase 5 — Admin finance operations and release

- Complete real filters/pagination/details, action confirmations, and error/retry UX against backend contracts.
- Validate the end-to-end flows in a non-production environment with provider test evidence.
- Acceptance: approved UI/API contract tests pass, finance reviews outputs, and reconciliation/production-readiness gates are explicitly signed off.

## 10. Verification plan and open questions

### Focused frontend verification

- Unit tests: UUID identity comparisons remain string-safe; minor-unit values are formatted exactly once; zero values are not replaced by fabricated defaults; history pagination is respected.
- Checkout tests: quote is authoritative; 1% buyer fee is not computed locally; pending provider/admin states are not labelled as funded/released; return-from-provider and retry paths are idempotent.
- Wallet tests: held escrow is not withdrawable; payable is not settled; withdrawn total uses confirmed provider settlement only; failed history fetch does not render a success-shaped zero balance.
- Dispute tests: professional submits the assignment ID; failed dispute/evidence calls do not show success; admin uses `POST` and the backend’s decision schema; status refresh follows server response.
- Admin finance tests: payout approval remains distinct from transfer settlement; refund pending/failed statuses do not render as successful; filters and pagination alter requests and displayed results.
- Integration checks: use API fixtures matching backend schemas and test permission, validation, conflict, unavailable-service, and provider-pending responses.
- Run existing `npm test`, `npm run lint`, and `npm run build` after implementation; this documentation-only audit does not require those commands.

### Open questions for backend/product/finance

1. Has the reported 4% direction received formal approval, and what effective date/policy version governs new and existing assignments?
2. Is the 1.5% provider allocation a fixed deduction, estimated allocation, or reconciliation target tied to actual Paystack fees?
3. When are Linkprosoft revenue and provider cost recognized, and what fee allocation applies on partial/full refunds, cancellations, reversals, or chargebacks?
4. Which backend event makes an assignment escrow-funded: provider confirmation, admin approval, appointment, or a separately approved wallet transfer?
5. What does the current employer wallet balance represent, and which actions are available to each user role?
6. What payout statuses prove settlement, and which provider webhook/query is authoritative?
7. Are partial refunds allowed, and do approved refunds credit the employer wallet or return to the original payment instrument?
8. Should the existing admin commission settings remain editable? If so, how are they constrained by the approved 4% allocation and prevented from contradicting provider costs?
9. What is the canonical response envelope for payment history, wallet summary, disputes, payouts, and refunds, including pagination and amount units?
10. Which existing frontend completion/dispute routes are currently deployed and relied upon, given route/payload mismatches observed in source?

**Bottom line:** Frontend remediation should make the UI an accurate view of a backend-owned financial state machine. Until that state machine, fee policy, and historical reconciliation are approved and available, the UI must not claim authoritative balances, escrow protection, refunds, or settled payouts.
