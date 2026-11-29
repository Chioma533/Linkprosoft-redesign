import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("frontend does not expose the disabled impersonation bearer-token endpoint", async () => {
  const [service, paths] = await Promise.all([
    readFile(new URL("../src/api/services/adminService.js", import.meta.url), "utf8"),
    readFile(new URL("../src/utils/apiPaths.js", import.meta.url), "utf8"),
  ]);
  assert.doesNotMatch(service, /impersonateUser|impersonate/);
  assert.doesNotMatch(paths, /IMPERSONATE_USER|\/impersonate/);
});
