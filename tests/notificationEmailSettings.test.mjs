import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import {
  normalizeNotificationPreferences,
  resolveNotificationDestination,
} from "../src/utils/notificationMapper.js";

test("normalizeNotificationPreferences defaults emailEnabled to false and strictly honors explicit opt-in", () => {
  // Missing / empty / null / undefined default to opt-out (emailEnabled: false, inAppEnabled: true)
  for (const input of [undefined, null, {}, { channels: {} }]) {
    assert.deepEqual(normalizeNotificationPreferences(input), {
      pushEnabled: false,
      emailEnabled: false,
      inAppEnabled: true,
      channels: { inApp: true, push: false, email: false },
    });
  }

  // Truthy non-boolean/non-1 strings must not opt users in
  assert.equal(normalizeNotificationPreferences({ emailEnabled: "false" }).emailEnabled, false);
  assert.equal(normalizeNotificationPreferences({ emailEnabled: "true" }).emailEnabled, false);
  assert.equal(normalizeNotificationPreferences({ channels: { email: "false" } }).channels.email, false);

  // Explicit true / false (camelCase and snake_case) are respected
  assert.deepEqual(
    normalizeNotificationPreferences({
      emailEnabled: true,
      pushEnabled: false,
      inAppEnabled: true,
      channels: { inApp: true, push: false, email: true },
    }),
    {
      pushEnabled: false,
      emailEnabled: true,
      inAppEnabled: true,
      channels: { inApp: true, push: false, email: true },
    }
  );

  assert.deepEqual(
    normalizeNotificationPreferences({
      email_enabled: false,
      push_enabled: true,
      channels: { in_app: true, push: false, email: false },
    }),
    {
      pushEnabled: true,
      emailEnabled: false,
      inAppEnabled: true,
      channels: { inApp: true, push: false, email: false },
    }
  );

  assert.equal(normalizeNotificationPreferences({ email_enabled: 1 }).emailEnabled, true);
  assert.equal(normalizeNotificationPreferences({ email_enabled: 0 }).emailEnabled, false);
  assert.equal(normalizeNotificationPreferences({ channels: { email: 1 } }).channels.email, true);
});

test("SettingsSubpage enforces opt-in email copy, userId resets, rollback without localStorage, and truthful status", async () => {
  const source = await readFile(
    new URL("../src/pages/SettingsSubpage.jsx", import.meta.url),
    "utf8"
  );

  // Initial state starts false before server response
  assert.match(source, /const \[pushEnabled, setPushEnabled\] = useState\(false\);/);
  assert.match(source, /const \[emailEnabled, setEmailEnabled\] = useState\(false\);/);

  // Resets preference state and error whenever userId changes
  assert.match(source, /useEffect\(\(\) => \{\s*setPushEnabled\(false\);\s*setEmailEnabled\(false\);\s*setChannels\(\{ inApp: true, push: false, email: false \}\);\s*setPrefsError\(null\);\s*loadPreferences\(\);\s*\}, \[loadPreferences, userId\]\);/);

  // Clearly labeled toggle with opt-in copy for both active and inactive server states
  assert.match(source, /label="Email notifications"/);
  assert.match(source, /proposals received, application accepted, project invitations/);
  assert.match(source, /Past notifications are not sent/);
  assert.match(source, /turning this off stops pending emails/);
  assert.match(source, /Email delivery is not currently active on this server/);

  // Rollback on failed save and no localStorage fallback
  assert.match(source, /setPushEnabled\(prevPrefs\.pushEnabled\)/);
  assert.match(source, /setEmailEnabled\(prevPrefs\.emailEnabled\)/);
  assert.doesNotMatch(source, /localStorage\.setItem/);

  // Explicit error banner with Retry and disabled state while loading/saving
  assert.match(source, /role="alert"/);
  assert.match(source, /onClick=\{loadPreferences\}/);
  assert.match(source, /disabled=\{prefsLoading \|\| isSavingPrefs\}/);

  // Never claims emails were sent just from saving a preference
  assert.match(source, /toast\.success\("Notification preference saved to your account\."\)/);
  assert.doesNotMatch(source, /emails?\s+(?:have\s+been|has\s+been|were|was|are)?\s*sent\b/i);
});

test("pilot email event types map to authorized first-party destinations and unknown types fall back safely", () => {
  const proposalDest = resolveNotificationDestination(
    "proposal_received",
    { jobId: "job-10", applicationId: "app-20", url: "https://evil.example/phish" },
    "employer"
  );
  assert.equal(proposalDest.path, "/employer/dashboard");
  assert.equal(proposalDest.tab, "job-details");
  assert.equal(proposalDest.jobId, "job-10");
  assert.equal(proposalDest.applicationId, "app-20");

  const acceptedDest = resolveNotificationDestination(
    "application_accepted",
    { assignmentId: "assign-1", jobId: "job-10" },
    "professional"
  );
  assert.equal(acceptedDest.path, "/professional/dashboard");
  assert.equal(acceptedDest.tab, "project-details");
  assert.equal(acceptedDest.assignmentId, "assign-1");

  const invitationDest = resolveNotificationDestination(
    "project_invitation",
    { assignmentId: "assign-2", jobId: "job-11" },
    "professional"
  );
  assert.equal(invitationDest.path, "/professional/dashboard");
  assert.equal(invitationDest.tab, "project-details");
  assert.equal(invitationDest.state.isInvitation, true);

  // Cross-role and unknown types fail closed to null
  assert.equal(
    resolveNotificationDestination("proposal_received", { jobId: "job-10" }, "professional"),
    null
  );
  assert.equal(
    resolveNotificationDestination("application_accepted", { jobId: "job-10" }, "employer"),
    null
  );
  assert.equal(
    resolveNotificationDestination("unknown_email_event", { url: "https://evil.example" }, "professional"),
    null
  );
});
