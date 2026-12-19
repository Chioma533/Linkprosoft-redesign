import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("employer browse uses the dashboard skeleton until its initial data is ready", async () => {
  const layout = await readFile("src/layouts/DashboardLayout.jsx", "utf8");
  const dashboard = await readFile("src/pages/employer/EmployerDashboardPage.jsx", "utf8");
  const browse = await readFile("src/pages/employer/EmployerBrowseProfessionalsSubpage.jsx", "utf8");

  assert.match(layout, /pageIsLoading/);
  assert.match(layout, /isEmployerBrowseProfessionals \? \([\s\S]*?\{children\}[\s\S]*?DashboardContentSkeleton/);
  assert.match(dashboard, /pageIsLoading=\{browseProfessionalsLoading\}/);
  assert.match(browse, /onLoadingChange\(data\.isInitialLoading \|\| !data\.minTimePassed\)/);
  assert.doesNotMatch(browse, /LoadingScreen/);
});
