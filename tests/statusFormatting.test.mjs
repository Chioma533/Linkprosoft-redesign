import test from "node:test";
import assert from "node:assert/strict";
import { formatStatusLabel } from "../src/utils/status.js";

test("formats underscore-separated statuses as space-separated labels", () => {
  assert.equal(formatStatusLabel("pending_payment"), "pending payment");
  assert.equal(formatStatusLabel("in_progress"), "in progress");
  assert.equal(formatStatusLabel("In Progress"), "In Progress");
  assert.equal(formatStatusLabel(null), "");
});
