import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const authSources = [
  new URL("../src/pages/auth/SignupPage.jsx", import.meta.url),
  new URL("../src/pages/auth/LoginPage.jsx", import.meta.url),
  new URL("../src/api/services/authService.js", import.meta.url),
];

test("authentication and OAuth flows do not write browser console diagnostics", async () => {
  for (const sourceUrl of authSources) {
    const source = await readFile(sourceUrl, "utf8");
    assert.doesNotMatch(source, /console\.(?:log|warn|error|debug)\s*\(/);
  }
});
