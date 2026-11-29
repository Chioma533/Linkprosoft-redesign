import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("admin verification components do not simulate approval or use placeholder documents", async () => {
  const modal = await readFile("src/pages/admin/components/VerificationReviewModal.jsx", "utf8");
  const detail = await readFile("src/pages/admin/components/VerificationRequestDetailPage.jsx", "utf8");
  const subpage = await readFile("src/pages/admin/AdminVerificationSubpage.jsx", "utf8");

  assert.doesNotMatch(modal, /preview-verification_illustration|faceverification_illustration|setTimeout/);
  assert.doesNotMatch(detail, /preview-verification_illustration|faceverification_illustration|setTimeout/);
  assert.doesNotMatch(subpage, /Seed verification requests|samuel293@gmail\.com|Samuel Owoniyi/);
  assert.match(modal, /await onApprove\(request\.id\)/);
  assert.match(detail, /await onApprove\(request\.id\)/);
});

test("admin disputes do not contain seeded names, amounts, or false resolution success", async () => {
  const utility = await readFile("src/utils/adminDisputes.js", "utf8");
  const subpage = await readFile("src/pages/admin/AdminDisputesSubpage.jsx", "utf8");
  const hook = await readFile("src/hooks/useAdminDisputes.js", "utf8");
  const table = await readFile("src/pages/admin/components/disputes/DisputesTable.jsx", "utf8");
  const sidePanel = await readFile("src/pages/admin/components/disputes/DisputeSidePanel.jsx", "utf8");

  assert.doesNotMatch(utility, /Samuel O|Elvis C|Poor Workmanship|DSP-\$\{Math|JOB-703|Kitchen Plumbing/);
  assert.doesNotMatch(subpage, /85000|includes\("Samuel"\)|includes\("Elvis"\)/);
  assert.doesNotMatch(sidePanel, /540,000|Samuel Owoniyi|Elvis Chimanda|samuel293@gmail\.com|Unsplash/);
  assert.match(hook, /toast\.error/);
  assert.doesNotMatch(hook, /toast\.success\("Dispute status updated"\)/);
  assert.match(subpage, /fetchDisputesData/);
  assert.match(table, /onPageChange/);
});
