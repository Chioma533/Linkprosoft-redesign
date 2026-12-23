import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const dashboardPath = new URL("../src/pages/employer/EmployerDashboardPage.jsx", import.meta.url);
const disputePath = new URL("../src/pages/employer/EmployerOpenDisputeSubpage.jsx", import.meta.url);
const detailsPath = new URL("../src/pages/employer/EmployerJobDetailsSubpage.jsx", import.meta.url);

test("employer dashboard never initializes a fallback job ID", async () => {
  const source = await readFile(dashboardPath, "utf8");
  assert.match(source, /useState\(null\)/);
  assert.doesNotMatch(source, /ORD657783/);
  assert.match(source, /No project selected/);
});

test("disputes and completion use the live assignment ID instead of the job ID", async () => {
  const disputeSource = await readFile(disputePath, "utf8");
  const detailsSource = await readFile(detailsPath, "utf8");

  assert.match(disputeSource, /const assignmentId\s*=/);
  assert.match(disputeSource, /DISPUTE_SATISFACTION\(assignmentId\)/);
  assert.doesNotMatch(disputeSource, /ORD657783|Wardrobe Installation|Johnathan David/);

  assert.match(detailsSource, /const assignmentId\s*=/);
  assert.match(detailsSource, /APPROVE_SATISFACTION\(assignmentId\)/);
});

test("employer project details show assignment progress and gate completion on the submitted assignment", async () => {
  const detailsSource = await readFile(detailsPath, "utf8");
  const overviewPath = new URL("../src/pages/employer/components/EmployerJobOverview.jsx", import.meta.url);
  const overviewSource = await readFile(overviewPath, "utf8");
  const progressPath = new URL("../src/pages/employer/components/EmployerProjectProgress.jsx", import.meta.url);
  const progressSource = await readFile(progressPath, "utf8");
  const modalPath = new URL("../src/pages/employer/components/EmployerCompletionModal.jsx", import.meta.url);
  const modalSource = await readFile(modalPath, "utf8");

  assert.match(detailsSource, /getWalletEscrows\(100,\s*assignmentId\)/);
  assert.match(detailsSource, /needsCompletionApproval=\{details\.needsSatisfactionApproval\}/);
  assert.match(overviewSource, /needsCompletionApproval/);
  assert.match(progressSource, /Progress Gallery/);
  assert.match(progressSource, /JobDiscussion/);
  assert.match(modalSource, /Mark project as complete\?/);
  assert.match(modalSource, /Project completed!/);
  assert.match(overviewSource, /Escrow not funded/);
});
