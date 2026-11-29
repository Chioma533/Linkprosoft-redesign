import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("professional withdrawal UI does not simulate or claim a payout", async () => {
  const modal = await readFile(
    "src/pages/professionals/components/WithdrawalModal.jsx",
    "utf8",
  );
  const overview = await readFile(
    "src/pages/professionals/components/WalletOverview.jsx",
    "utf8",
  );

  assert.match(modal, /Withdrawals are not available yet/);
  assert.match(modal, /No\s+withdrawal has been initiated/);
  assert.match(modal, /no funds have been moved/);
  assert.match(modal, /role="dialog"/);
  assert.doesNotMatch(
    modal,
    /setTimeout|security PIN|INSTANTLY|Linkprosoft Fee|successfully processed|Deposited To Your Account/,
  );
  assert.match(overview, /Withdraw Funds/);
  assert.doesNotMatch(overview, /Top Up Wallet/);
});
