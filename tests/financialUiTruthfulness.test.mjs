import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("professional disputes use assignment IDs and retain failed evidence for retry", async () => {
  const source = await readFile("src/pages/professionals/ProjectDetailsSubpage.jsx", "utf8");

  assert.match(source, /const assignmentId = selectedJob \? getAssignmentId\(selectedJob\) : null/);
  assert.match(source, /DISPUTE_SATISFACTION\(assignmentId\)/);
  assert.match(source, /setDisputeEvidence\(failedEvidence\)/);
  assert.match(source, /toast\.error\(error\.response/);
  assert.doesNotMatch(source, /toast\.success\("Dispute logged successfully for mediation\."\)/);
});

test("admin arbitration uses the backend method and canonical payload fields", async () => {
  const service = await readFile("src/api/services/adminService.js", "utf8");
  const hook = await readFile("src/hooks/useAdminDisputes.js", "utf8");

  assert.match(service, /axiosInstance\.post\(API_PATHS\.ADMIN\.ARBITRATE_DISPUTE/);
  assert.match(service, /assignedAdminId/);
  assert.match(hook, /decision:/);
  assert.match(hook, /clientSharePercentage:/);
  assert.match(hook, /professionalSharePercentage:/);
  assert.match(hook, /resolutionNotes:/);
  assert.doesNotMatch(hook, /clientPercentage:/);
  assert.doesNotMatch(hook, /proPercentage:/);
});

test("financial overview displays ledger-backed escrow rather than job budgets", async () => {
  const hook = await readFile("src/hooks/useEmployerOverview.js", "utf8");
  const overview = await readFile("src/pages/employer/EmployerOverviewSubpage.jsx", "utf8");
  const project = await readFile("src/pages/professionals/ProjectDetailsSubpage.jsx", "utf8");

  assert.match(hook, /escrowTotal: null/);
  assert.doesNotMatch(hook, /escrowTotal: awaitingAction\.reduce/);
  assert.match(overview, /wallet\.financialDataAvailable[\s\S]*wallet\.escrowHeld/);
  assert.match(project, /getWalletEscrows\(100, assignmentId\)/);
  assert.match(project, /assignmentEscrow\?\.heldMinor/);
  assert.match(project, /Held in Escrow/);
  assert.doesNotMatch(project, /Escrow Protected Payment/);
});

test("employer escrow checkout uses the wallet confirmation API and charges only the project amount", async () => {
  const screen = await readFile("src/pages/buyer/PaymentScreen.jsx", "utf8");
  const view = await readFile("src/pages/buyer/components/PaymentScreenViews.jsx", "utf8");
  const service = await readFile("src/api/services/walletService.js", "utf8");

  assert.match(screen, /walletService\.confirmEngagement\(assignmentId\)/);
  assert.match(screen, /walletSummary\.availableMinor < requiredMinor/);
  assert.doesNotMatch(screen, /paymentService\.initiate/);
  assert.match(service, /Idempotency-Key/);
  assert.match(view, /No additional employer fee is charged/);
});

test("employer active jobs use assignment status and exclude completed assignments", async () => {
  const hook = await readFile("src/hooks/useEmployerOverview.js", "utf8");

  assert.match(hook, /item\.assignment\?\.status \|\| item\.assignmentStatus \|\| item\.status/);
  assert.match(hook, /const completedJobs = employerJobs\.filter/);
  assert.match(hook, /return activeJobs\.filter/);
  assert.match(hook, /normalizedStatus === "completed" \? "Release Funds"/);
});

test("wallet does not derive balances from raw payment history", async () => {
  const hook = await readFile("src/hooks/useWalletData.js", "utf8");
  const overview = await readFile("src/pages/professionals/components/WalletOverview.jsx", "utf8");

  assert.match(hook, /financialDataAvailable: false/);
  assert.doesNotMatch(hook, /getPaymentHistory|payerId|payeeId|amount \?\? item\.totalAmount/);
  assert.match(overview, /ledger-backed financial API/);
  assert.match(overview, /financialDataAvailable/);
});

test("payout approval and refund records do not claim settlement without a server state", async () => {
  const payouts = await readFile("src/pages/admin/components/finance/FinancePayoutsTab.jsx", "utf8");
  const refunds = await readFile("src/pages/admin/components/finance/FinanceRefundsTab.jsx", "utf8");
  const approval = await readFile("src/pages/admin/components/finance/ApprovePayoutModal.jsx", "utf8");
  const success = await readFile("src/pages/admin/components/finance/PayoutSuccessModal.jsx", "utf8");

  assert.match(payouts, /await fetchPayoutsData\(\)/);
  assert.match(payouts, /adminService\.approvePayout\(selectedPayout\.rawId\)/);
  assert.match(payouts, /Only pending payouts can be approved/);
  assert.match(payouts, /setApprovedPayout\(selectedPayout\)/);
  assert.doesNotMatch(payouts, /Math\.random/);
  assert.doesNotMatch(payouts, /status: "Successful"/);
  assert.match(refunds, /status: r\.status \|\| "Unavailable"/);
  assert.doesNotMatch(refunds, /bg-\[#E6F9F0\] text-\[#00CC66\]/);
  assert.match(approval, /does not confirm that a provider transfer/);
  assert.doesNotMatch(approval, /Samuel Owoniyi|Kitchen Plumbing|images\.unsplash/);
  assert.match(success, /Approval Submitted/);
  assert.match(success, /pending provider confirmation/);
  assert.doesNotMatch(success, /has been sent into the bank|Downloading payout receipt/);
});
