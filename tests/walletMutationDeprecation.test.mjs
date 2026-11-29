import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("frontend wallet client has no browser balance mutation methods", async () => {
  const [service, paths] = await Promise.all([
    readFile(new URL("../src/api/services/walletService.js", import.meta.url), "utf8"),
    readFile(new URL("../src/utils/apiPaths.js", import.meta.url), "utf8"),
  ]);
  assert.doesNotMatch(service, /increaseBalance|updateBalance|axiosInstance\.(?:post|put)\(API_PATHS\.WALLET/);
  assert.doesNotMatch(paths, /INCREASE_BALANCE|UPDATE_BALANCE/);
});
