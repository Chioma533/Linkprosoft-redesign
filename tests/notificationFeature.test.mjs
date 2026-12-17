import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "vite";

import {
  NOTIFICATION_CATEGORIES,
  formatNotificationRelativeTime,
  normalizeNotificationPreferences,
  normalizeNotificationRecord,
  resolveNotificationCategory,
  resolveNotificationDestination,
  sanitizeResourceId,
  upsertNotificationList,
} from "../src/utils/notificationMapper.js";
import { navigateToNotification } from "../src/utils/notificationNavigation.js";
import {
  formatUnreadBadgeCount,
  getNotificationBellAriaLabel,
  getUnreadNotificationsCount,
} from "../src/utils/dashboardNavbar.js";

test("notificationMapper maps all backend event types into accurate categories", () => {
  assert.equal(resolveNotificationCategory("proposal_received"), NOTIFICATION_CATEGORIES.JOBS);
  assert.equal(resolveNotificationCategory("application_accepted"), NOTIFICATION_CATEGORIES.JOBS);
  assert.equal(resolveNotificationCategory("application_not_selected"), NOTIFICATION_CATEGORIES.JOBS);
  assert.equal(resolveNotificationCategory("project_invitation"), NOTIFICATION_CATEGORIES.JOBS);
  assert.equal(resolveNotificationCategory("invitation_accepted"), NOTIFICATION_CATEGORIES.JOBS);
  assert.equal(resolveNotificationCategory("invitation_declined"), NOTIFICATION_CATEGORIES.JOBS);
  assert.equal(resolveNotificationCategory("work_approved"), NOTIFICATION_CATEGORIES.JOBS);

  assert.equal(resolveNotificationCategory("message_request"), NOTIFICATION_CATEGORIES.MESSAGES);
  assert.equal(resolveNotificationCategory("new_message"), NOTIFICATION_CATEGORIES.MESSAGES);
  assert.equal(resolveNotificationCategory("message_request_accepted"), NOTIFICATION_CATEGORIES.MESSAGES);
  assert.equal(resolveNotificationCategory("message_request_declined"), NOTIFICATION_CATEGORIES.MESSAGES);

  assert.equal(resolveNotificationCategory("payment_pending_admin_review"), NOTIFICATION_CATEGORIES.PAYMENTS);
  assert.equal(resolveNotificationCategory("payment_approved"), NOTIFICATION_CATEGORIES.PAYMENTS);
  assert.equal(resolveNotificationCategory("payment_rejected"), NOTIFICATION_CATEGORIES.PAYMENTS);
  assert.equal(resolveNotificationCategory("payment_released"), NOTIFICATION_CATEGORIES.PAYMENTS);

  assert.equal(resolveNotificationCategory("work_disputed"), NOTIFICATION_CATEGORIES.DISPUTES);
  assert.equal(resolveNotificationCategory("dispute_opened"), NOTIFICATION_CATEGORIES.DISPUTES);
  assert.equal(resolveNotificationCategory("dispute_evidence_added"), NOTIFICATION_CATEGORIES.DISPUTES);
  assert.equal(resolveNotificationCategory("dispute_resolved"), NOTIFICATION_CATEGORIES.DISPUTES);

  assert.equal(resolveNotificationCategory("verification_submitted"), NOTIFICATION_CATEGORIES.VERIFICATION);
  assert.equal(resolveNotificationCategory("verification_approved"), NOTIFICATION_CATEGORIES.VERIFICATION);
  assert.equal(resolveNotificationCategory("verification_rejected"), NOTIFICATION_CATEGORIES.VERIFICATION);

  assert.equal(resolveNotificationCategory("review_received"), NOTIFICATION_CATEGORIES.SYSTEM);
  assert.equal(resolveNotificationCategory("announcement"), NOTIFICATION_CATEGORIES.SYSTEM);
  assert.equal(resolveNotificationCategory("unknown_future_event"), NOTIFICATION_CATEGORIES.SYSTEM);
});

test("resolveNotificationDestination routes each role safely and rejects invalid or unauthorized IDs", () => {
  // Employer proposal -> job details
  const employerProposal = resolveNotificationDestination(
    "proposal_received",
    { jobId: "job-uuid-1", applicationId: 42 },
    "employer"
  );
  assert.equal(employerProposal.path, "/employer/dashboard");
  assert.equal(employerProposal.tab, "job-details");
  assert.equal(employerProposal.jobId, "job-uuid-1");
  assert.equal(employerProposal.applicationId, "42");

  // Professional cannot receive employer destination for proposal_received
  assert.equal(
    resolveNotificationDestination("proposal_received", { jobId: "job-uuid-1" }, "professional"),
    null
  );

  // Missing jobId falls back to employer manage-jobs without broken URL
  const proposalNoId = resolveNotificationDestination("proposal_received", {}, "employer");
  assert.equal(proposalNoId.path, "/employer/dashboard");
  assert.equal(proposalNoId.tab, "manage-jobs");

  // Professional project invitation -> project-details with assignmentId
  const invitation = resolveNotificationDestination(
    "project_invitation",
    { assignmentId: "assign-99", jobId: "job-12" },
    "professional"
  );
  assert.equal(invitation.path, "/professional/dashboard");
  assert.equal(invitation.tab, "project-details");
  assert.equal(invitation.assignmentId, "assign-99");
  assert.equal(invitation.state.isInvitation, true);

  // Messaging routes per role
  const proChat = resolveNotificationDestination(
    "new_message",
    { threadId: "thread-abc", senderName: "Ada" },
    "professional"
  );
  assert.equal(proChat.path, "/professional/dashboard");
  assert.equal(proChat.tab, "chat");
  assert.equal(proChat.threadId, "thread-abc");

  const empChat = resolveNotificationDestination(
    "message_request",
    { threadId: "thread-xyz" },
    "employer"
  );
  assert.equal(empChat.path, "/employer/dashboard");
  assert.equal(empChat.tab, "messages");
  assert.equal(empChat.threadId, "thread-xyz");

  // Declined message request opens chat inbox without selecting deleted thread
  const declinedChat = resolveNotificationDestination(
    "message_request_declined",
    { threadId: "thread-xyz" },
    "professional"
  );
  assert.equal(declinedChat.threadId, null);

  // Admin destinations
  const adminPayment = resolveNotificationDestination(
    "payment_pending_admin_review",
    { paymentId: "pay-1", assignmentId: "assign-1" },
    "admin"
  );
  assert.equal(adminPayment.path, "/admin/dashboard");
  assert.equal(adminPayment.tab, "finance");

  const adminVerification = resolveNotificationDestination(
    "verification_submitted",
    { verificationId: "ver-1" },
    "admin"
  );
  assert.equal(adminVerification.path, "/admin/dashboard");
  assert.equal(adminVerification.tab, "verifications");

  const adminDispute = resolveNotificationDestination(
    "dispute_opened",
    { disputeId: "disp-1", assignmentId: "assign-1" },
    "admin"
  );
  assert.equal(adminDispute.path, "/admin/dashboard");
  assert.equal(adminDispute.tab, "disputes");

  // Non-admin must never route to /admin/dashboard even on admin-typed payloads or injected route hints
  assert.equal(
    resolveNotificationDestination(
      "payment_pending_admin_review",
      { paymentId: "pay-1", url: "/admin/dashboard", path: "/admin/dashboard" },
      "employer"
    ),
    null
  );

  // Applicant verification status routes
  assert.equal(
    resolveNotificationDestination(
      "verification_rejected",
      { verificationId: "ver-2", rejectedStep: "identity" },
      "professional"
    ).path,
    "/professional/verification"
  );
  assert.equal(
    resolveNotificationDestination("verification_approved", { verificationId: "ver-3" }, "employer")
      .path,
    "/employer/verification"
  );

  // Path-traversal / malformed IDs are sanitized to null
  assert.equal(sanitizeResourceId("../admin/users"), null);
  assert.equal(sanitizeResourceId("undefined"), null);
  assert.equal(sanitizeResourceId("null"), null);
  assert.equal(sanitizeResourceId(-5), null);
  assert.equal(sanitizeResourceId("550e8400-e29b-41d4-a716-446655440000"), "550e8400-e29b-41d4-a716-446655440000");

  // Unknown or announcement events return null destination safely
  assert.equal(resolveNotificationDestination("announcement", { announcementId: "1" }, "professional"), null);
  assert.equal(resolveNotificationDestination("completely_unknown", { foo: "bar" }, "employer"), null);
});

test("normalizeNotificationRecord handles malformed payloads and timestamps safely", () => {
  assert.equal(normalizeNotificationRecord(null), null);
  assert.equal(normalizeNotificationRecord("bad"), null);

  const malformed = normalizeNotificationRecord(
    {
      id: 77,
      type: "  application_accepted ",
      title: "",
      body: null,
      is_read: false,
      data_json: "{not-valid-json",
      created_at: "not-a-valid-date",
    },
    { role: "professional" }
  );

  assert.equal(malformed.id, 77);
  assert.equal(malformed.type, "application_accepted");
  assert.equal(malformed.title, "Notification");
  assert.equal(malformed.body, "");
  assert.equal(malformed.isRead, false);
  assert.equal(malformed.unread, true);
  assert.equal(malformed.createdAt, null);
  assert.deepEqual(malformed.data, {});
  assert.equal(malformed.category, NOTIFICATION_CATEGORIES.JOBS);
  assert.equal(malformed.destination.path, "/professional/dashboard");
  assert.equal(malformed.destination.tab, "applications");
  assert.equal(formatNotificationRelativeTime(malformed.createdAt), "");
});

test("upsertNotificationList deduplicates realtime notifications and updates grouped chat items without double-counting unread", () => {
  const initial = [
    normalizeNotificationRecord(
      {
        id: 10,
        type: "new_message",
        title: "New message from Client",
        body: "Hello there",
        is_read: false,
        data_json: { threadId: "thread-1", messageCount: 1 },
        created_at: "2026-12-17T10:00:00.000Z",
      },
      { role: "professional" }
    ),
    normalizeNotificationRecord(
      {
        id: 9,
        type: "work_approved",
        title: "Work approved",
        body: "Milestone approved",
        is_read: true,
        data_json: { assignmentId: "assign-1" },
        created_at: "2026-12-17T09:00:00.000Z",
      },
      { role: "professional" }
    ),
  ];

  // 1. Exact duplicate replay -> no unreadCount bump, wasDuplicate = true
  const duplicateReplay = upsertNotificationList(
    initial,
    {
      id: 10,
      type: "new_message",
      title: "New message from Client",
      body: "Hello there",
      is_read: false,
      data_json: { threadId: "thread-1", messageCount: 1 },
      created_at: "2026-12-17T10:00:00.000Z",
    },
    5,
    { role: "professional" }
  );
  assert.equal(duplicateReplay.wasDuplicate, true);
  assert.equal(duplicateReplay.unreadCount, 5);
  assert.equal(duplicateReplay.notifications.length, 2);

  // 2. Grouped chat notification re-emitted with existing ID (still unread, messageCount: 2) -> updates content, unreadCount stays 5
  const groupedUpdate = upsertNotificationList(
    initial,
    {
      id: 10,
      type: "new_message",
      title: "2 new messages from Client",
      body: "Second message",
      is_read: false,
      data_json: { threadId: "thread-1", messageCount: 2 },
      created_at: "2026-12-17T10:05:00.000Z",
    },
    5,
    { role: "professional" }
  );
  assert.equal(groupedUpdate.wasDuplicate, false);
  assert.equal(groupedUpdate.unreadCount, 5);
  assert.equal(groupedUpdate.notifications[0].id, 10);
  assert.equal(groupedUpdate.notifications[0].title, "2 new messages from Client");
  assert.equal(groupedUpdate.notifications[0].data.messageCount, 2);

  // 3. Previously read notification (id: 9) re-emitted as unread -> unreadCount increments by 1 and moves to top
  const reopenedReadItem = upsertNotificationList(
    groupedUpdate.notifications,
    {
      id: 9,
      type: "new_message",
      title: "New message",
      body: "Reopened thread",
      is_read: false,
      data_json: { threadId: "thread-2", messageCount: 1 },
      created_at: "2026-12-17T10:10:00.000Z",
    },
    groupedUpdate.unreadCount,
    { role: "professional" }
  );
  assert.equal(reopenedReadItem.unreadCount, 6);
  assert.equal(reopenedReadItem.notifications[0].id, 9);

  // 4. Brand-new unread notification (id: 11) -> inserts and increments unreadCount
  const brandNew = upsertNotificationList(
    reopenedReadItem.notifications,
    {
      id: 11,
      type: "project_invitation",
      title: "Project invitation",
      body: "You have been invited",
      is_read: false,
      data_json: { assignmentId: "assign-22" },
      created_at: "2026-12-17T10:15:00.000Z",
    },
    reopenedReadItem.unreadCount,
    { role: "professional" }
  );
  assert.equal(brandNew.inserted, true);
  assert.equal(brandNew.unreadCount, 7);
  assert.equal(brandNew.notifications.length, 3);
  assert.equal(brandNew.notifications[0].id, 11);
});

test("numeric badge and aria-label helpers prefer backend unreadCount over page slice", () => {
  const loadedPage = [{ isRead: false }, { isRead: true }];
  assert.equal(getUnreadNotificationsCount(loadedPage, 24), 24);
  assert.equal(getUnreadNotificationsCount(loadedPage, 0), 0);
  assert.equal(formatUnreadBadgeCount(0), "");
  assert.equal(formatUnreadBadgeCount(7), "7");
  assert.equal(formatUnreadBadgeCount(120), "99+");
  assert.equal(getNotificationBellAriaLabel(0), "Notifications");
  assert.equal(getNotificationBellAriaLabel(3), "Notifications, 3 unread");

  assert.deepEqual(
    normalizeNotificationPreferences({ push_enabled: 1, email_enabled: 0 }),
    {
      pushEnabled: true,
      emailEnabled: false,
      inAppEnabled: true,
      channels: { inApp: true, push: false, email: false },
    }
  );
});

test("navigateToNotification selects thread/tab and safely skips navigation when destination is null", () => {
  const calls = [];
  const chatNotif = normalizeNotificationRecord(
    {
      id: 1,
      type: "new_message",
      title: "New message",
      body: "Hi",
      is_read: false,
      data_json: { threadId: "thread-55" },
      created_at: "2026-12-17T10:00:00.000Z",
    },
    { role: "employer" }
  );

  const navigated = navigateToNotification(chatNotif, {
    role: "employer",
    navigate: (path, opts) => calls.push(["navigate", path, opts]),
    setActiveTab: (tab) => calls.push(["tab", tab]),
    setActiveThread: (threadId) => calls.push(["thread", threadId]),
  });

  assert.equal(navigated, true);
  assert.deepEqual(calls, [
    ["thread", "thread-55"],
    ["tab", "messages"],
    ["navigate", "/employer/dashboard", { state: { tab: "messages", threadId: "thread-55" } }],
  ]);

  const announcement = normalizeNotificationRecord(
    {
      id: 2,
      type: "announcement",
      title: "Platform maintenance",
      body: "Scheduled window",
      is_read: false,
      data_json: { announcementId: "ann-1" },
    },
    { role: "employer" }
  );
  const announcementCalls = [];
  assert.equal(
    navigateToNotification(announcement, {
      role: "employer",
      navigate: (...args) => announcementCalls.push(args),
    }),
    false
  );
  assert.equal(announcementCalls.length, 0);
});

test("notificationService, dashboardStore, invitation endpoints, and realtime guards follow backend contract", async () => {
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: "custom",
  });

  try {
    const [
      { notificationService },
      { projectService },
      { useDashboardStore },
      { default: axiosInstance },
      { isNotificationForCurrentUser, shouldSuppressRealtimeToast },
    ] = await Promise.all([
      vite.ssrLoadModule("/src/api/services/notificationService.js"),
      vite.ssrLoadModule("/src/api/services/projectService.js"),
      vite.ssrLoadModule("/src/store/dashboardStore.js"),
      vite.ssrLoadModule("/src/utils/axiosInstance.js"),
      vite.ssrLoadModule("/src/hooks/useNotificationRealtime.js"),
    ]);

    const originalGet = axiosInstance.get;
    const originalPatch = axiosInstance.patch;
    const calls = [];

    try {
      // 1. Unwraps standard envelope { success, data: { notifications, unreadCount } }
      axiosInstance.get = async (url, config) => {
        calls.push(["GET", url, config]);
        if (url === "/api/notifications/preferences") {
          return {
            data: {
              success: true,
              data: {
                pushEnabled: true,
                emailEnabled: false,
                inAppEnabled: true,
                channels: { inApp: true, push: false, email: false },
              },
            },
          };
        }
        return {
          data: {
            success: true,
            data: {
              notifications: [
                {
                  id: 101,
                  type: "application_accepted",
                  title: "Application accepted",
                  body: "Your proposal was accepted.",
                  is_read: false,
                  data_json: { jobId: "job-1", applicationId: 8, assignmentId: "assign-1" },
                  created_at: "2026-12-17T11:00:00.000Z",
                },
              ],
              unreadCount: 14,
            },
          },
        };
      };

      useDashboardStore.getState().clearNotifications();
      const loaded = await useDashboardStore
        .getState()
        .fetchNotifications({ filter: "all", limit: 20, role: "professional" });

      assert.equal(loaded.unreadCount, 14);
      assert.equal(useDashboardStore.getState().unreadCount, 14);
      assert.equal(useDashboardStore.getState().notifications.length, 1);
      assert.equal(useDashboardStore.getState().notifications[0].destination.tab, "project-details");

      // 2. Propagates HTTP errors rather than returning []
      axiosInstance.get = async () => {
        const err = new Error("Service unavailable");
        err.response = { status: 503, data: { message: "Notification DB down" } };
        throw err;
      };
      await assert.rejects(
        () => notificationService.getNotifications("all", 10),
        /Service unavailable/
      );
      await assert.rejects(
        () => useDashboardStore.getState().fetchNotifications({ filter: "all", limit: 10 }),
        /Service unavailable/
      );
      assert.equal(useDashboardStore.getState().notificationsError, "Notification DB down");
      // Preserves last known unreadCount/list alongside explicit notificationsError
      assert.equal(useDashboardStore.getState().notifications.length, 1);

      // 3. markNotificationRead does NOT mutate state if PATCH fails, and updates after PATCH succeeds
      axiosInstance.patch = async () => {
        throw new Error("Network failure");
      };
      await assert.rejects(
        () => useDashboardStore.getState().markNotificationRead(101),
        /Network failure/
      );
      assert.equal(useDashboardStore.getState().notifications[0].isRead, false);
      assert.equal(useDashboardStore.getState().unreadCount, 14);

      axiosInstance.patch = async (url, body) => {
        calls.push(["PATCH", url, body]);
        if (url === "/api/notifications/101/read") {
          return { data: { success: true, data: { success: true, unreadCount: 13 } } };
        }
        if (url === "/api/notifications/mark-all-read") {
          return {
            data: { success: true, data: { success: true, markedCount: 13, unreadCount: 0 } },
          };
        }
        if (url === "/api/notifications/preferences") {
          return {
            data: {
              success: true,
              data: {
                pushEnabled: Boolean(body.pushEnabled),
                emailEnabled: Boolean(body.emailEnabled),
                inAppEnabled: true,
                channels: { inApp: true, push: false, email: false },
              },
            },
          };
        }
        return { data: { success: true, data: { id: "assign-1", status: "accepted" } } };
      };

      await useDashboardStore.getState().markNotificationRead(101);
      assert.equal(useDashboardStore.getState().notifications[0].isRead, true);
      assert.equal(useDashboardStore.getState().unreadCount, 13);

      await useDashboardStore.getState().markAllNotificationsRead();
      assert.equal(useDashboardStore.getState().unreadCount, 0);

      // 4. Preferences & assignment invitation routes
      const updatedPrefs = await notificationService.updatePreferences({
        pushEnabled: false,
        emailEnabled: true,
      });
      assert.deepEqual(updatedPrefs, {
        pushEnabled: false,
        emailEnabled: true,
        inAppEnabled: true,
        channels: { inApp: true, push: false, email: false },
      });

      await projectService.acceptInvitation("assign-1");
      await projectService.declineInvitation("assign-1");
      assert.ok(calls.some(([method, url]) => method === "PATCH" && url === "/api/assignments/assign-1/accept"));
      assert.ok(calls.some(([method, url]) => method === "PATCH" && url === "/api/assignments/assign-1/decline"));

      // 5. Logout / user switch clears notification state
      useDashboardStore.getState().clearNotifications();
      assert.deepEqual(useDashboardStore.getState().notifications, []);
      assert.equal(useDashboardStore.getState().unreadCount, 0);

      // 6. Realtime user guard & active-thread toast suppression
      assert.equal(
        isNotificationForCurrentUser({ notification: { id: 1, user_id: "user-B" } }, "user-A"),
        false
      );
      assert.equal(
        isNotificationForCurrentUser({ notification: { id: 1, user_id: "user-A" } }, "user-A"),
        true
      );
      assert.equal(
        isNotificationForCurrentUser({ notification: { id: 1 } }, "user-A"),
        true
      );

      const activeChatNotif = normalizeNotificationRecord(
        {
          id: 50,
          type: "new_message",
          title: "New message",
          body: "Hey",
          is_read: false,
          data_json: { threadId: "thread-open" },
        },
        { role: "professional" }
      );
      assert.equal(
        shouldSuppressRealtimeToast({
          notification: activeChatNotif,
          wasDuplicate: false,
          activePathname: "/professional/dashboard",
          activeDashboardTab: "chat",
          activeThreadId: "thread-open",
        }),
        true
      );
      assert.equal(
        shouldSuppressRealtimeToast({
          notification: activeChatNotif,
          wasDuplicate: false,
          activePathname: "/professional/dashboard",
          activeDashboardTab: "overview",
          activeThreadId: "thread-open",
        }),
        false
      );
    } finally {
      axiosInstance.get = originalGet;
      axiosInstance.patch = originalPatch;
    }
  } finally {
    await vite.close();
  }
});

test("UI surfaces enforce numeric badge, remove /api/messages & inert tabs, and report preference channels truthfully", async () => {
  const [navbar, notificationsPage, settingsPage, serviceSource, appSource] = await Promise.all([
    readFile(new URL("../src/components/layout/DashboardNavbar.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/pages/NotificationsPage.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/pages/SettingsSubpage.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/api/services/notificationService.js", import.meta.url), "utf8"),
    readFile(new URL("../src/App.jsx", import.meta.url), "utf8"),
  ]);

  // DashboardNavbar: semantic Link to /notifications + numeric badge + mobile visibility
  assert.match(navbar, /to="\/notifications"/);
  assert.match(navbar, /aria-label=\{notificationsAriaLabel\}/);
  assert.match(navbar, /\{unreadBadgeText\}/);
  assert.doesNotMatch(navbar, /dashboard-notifications-action[^"]*hidden md:flex/);

  // notificationService & NotificationsPage: no /api/messages, no inert Archives/Blocked
  assert.doesNotMatch(serviceSource, /\/api\/messages/);
  assert.doesNotMatch(notificationsPage, /getMessages\s*\(/);
  assert.doesNotMatch(notificationsPage, />\s*Archives\s*<|>\s*Blocked\s*</);
  assert.match(notificationsPage, /markAllNotificationsRead/);
  assert.match(notificationsPage, /loadThreads/);

  // SettingsSubpage: truthful delivery channel messaging, no localStorage silent success fallback
  assert.doesNotMatch(settingsPage, /localStorage\.setItem/);
  assert.match(settingsPage, /Only in-app notifications are currently delivered/);
  assert.match(settingsPage, /setPushEnabled\(prevPrefs\.pushEnabled\)/);

  // App-level realtime notification bridge is mounted
  assert.match(appSource, /NotificationRealtimeBridge/);
});
