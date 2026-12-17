# Frontend Notification Integration Implementation Plan

**Status:** Implementation plan; no application code changes are made by this document.  
**Scope:** Connect Linkprosoft notification API, dashboard indicators, notification page, messaging, and preferences to backend notification events.  
**Backend counterpart:** `C:\Users\HP\umarks\Linprosoft-Backend\LINKPROSOFT_BACKEND_NOTIFICATION_IMPLEMENTATION_PLAN.md`

## 1. Objective

Show accurate, actionable notifications for the signed-in user; keep unread state consistent across dashboard and notification page; route each event to its related resource; and use the existing chat UI for conversations rather than treating messages as a second notification API.

## 2. Existing frontend surfaces and blockers

- Notification API wrapper: `src/api/services/notificationService.js`.
- API paths: `src/utils/apiPaths.js` (`API_PATHS.NOTIFICATIONS` and `API_PATHS.MESSAGING`).
- Notification page: `src/pages/NotificationsPage.jsx`; route is registered in `src/App.jsx`.
- Dashboard data and badge/search state: `src/store/dashboardStore.js`, `src/components/layout/DashboardNavbar.jsx`, and `src/utils/dashboardNavbar.js`.
- Messaging already has its own API service, Zustand store, hooks, and Socket.IO integration: `src/api/services/messagingService.js`, `src/store/messagingStore.js`, `src/hooks/useMessaging.js`, and `src/utils/socketManager.js`.
- The notification service currently expects notification arrays at the wrong response level. The backend returns the standard envelope with `data.notifications` and `data.unreadCount`, so the current helper can return `[]` for a successful response.
- `getMessages()` calls `/api/messages`, while the backend chat routes are `/api/chat/...`. This errors and is caught as an empty list; it should use the existing messaging service/store or be removed from the notification page.
- `NotificationsPage` fetches notifications and messages but does not call mark-read or mark-all-read. Its “job” filter recognizes only `type === "job"` even though event types are more specific (for example, `application_accepted`).
- Dashboard notification icon is not currently an actionable navigation control. Badge calculation uses the loaded notification array rather than the backend’s full unread count.
- Settings saves push/email preference booleans, but corresponding delivery channels are not implemented by the backend yet.

## 3. Frontend/backend contract

Consume the backend standard envelope consistently:

```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": 123,
        "type": "application_accepted",
        "title": "Application accepted",
        "body": "Your application was accepted.",
        "is_read": false,
        "data_json": {
          "jobId": "uuid",
          "applicationId": 456,
          "assignmentId": "uuid"
        },
        "created_at": "2026-12-15T10:00:00.000Z"
      }
    ],
    "unreadCount": 1
  }
}
```

Normalize once in the service into a predictable client model:

```js
{
  id,
  type,
  title,
  body,
  isRead,
  createdAt,
  data,
  category,
  destination
}
```

Preserve the backend’s unread count separately from the visible page. Never synthesize a success/empty response when a request fails: show an error/retry state or keep the last known state with an explicit stale/error indicator.

## 4. Implementation tasks

### A. Notification API service and state

1. Update `notificationService.getNotifications(filter, limit)` to unwrap `response.data.data.notifications` and `response.data.data.unreadCount`. Continue supporting legacy payload shapes only if they are actually required by a deployed API version.
2. Return an explicit result such as `{ notifications, unreadCount }`; do not discard unread count or silently convert HTTP errors into `[]`.
3. Add service methods for `markAsRead(id)` and `markAllRead()` using existing `API_PATHS.NOTIFICATIONS` constants. Keep preferences methods and normalize snake_case/camelCase at the service boundary.
4. Extend `src/store/dashboardStore.js` with unread count, loading/error state where appropriate, and actions to fetch, mark one read, mark all read, and apply a realtime notification without duplicates.
5. Use one canonical notification list/state for the dashboard badge and `/notifications` page. Refresh after authentication/session changes and clear user-specific state on logout/account switch.

### B. Dashboard navigation and unread indicators

1. In `src/components/layout/DashboardNavbar.jsx`, make the notification icon a semantic button/link to `/notifications`, with an accessible label and keyboard focus.
2. **Mandatory numeric badge:** display the backend `unreadCount` as a number on the notification icon whenever the count is greater than zero. A dot-only indicator is not sufficient. Hide the badge at zero; keep the accessible label descriptive (for example, “Notifications, 3 unread”).
3. Ensure the control is visible/usable on mobile layouts as well as desktop.
4. Keep dashboard search suggestions based on normalized `title` and `body`; selecting a notification suggestion should navigate to the correct resource.

### C. Notification page behavior

1. Load only notification data through the notification service. Remove the `/api/messages` request from this page or populate any message panel via `messagingService` and `messagingStore`.
2. On row selection, call mark-read for unread items, then update shared store and unread badge optimistically only after API success (or roll back on failure).
3. Add a mark-all-read action if the UI offers it, connected to the existing endpoint.
4. Replace the `type === "job"` check with an explicit category mapping for event types, for example:
   - `application_accepted`, `proposal_received`, `application_not_selected`, `project_invitation`, `invitation_accepted`
   - `message_request`, `new_message`, `message_request_accepted`
   - `payment_pending_admin_review`, `payment_approved`, `payment_rejected`, `payment_released`
   - `verification_submitted`, `verification_approved`, `verification_rejected`
   - `work_disputed`, `dispute_opened`, `dispute_resolved`
5. Add an event-to-destination mapper using `type` and resource IDs from `data`. Examples: proposal → job/application detail; invitation → assignment/project detail; message → chat thread; payment → payment/escrow detail; verification → verification status; dispute → dispute detail.
6. Validate missing IDs and unsupported event types: provide a safe fallback destination or display the notification without a broken link. Server-supplied route hints must not bypass normal authorization.
7. Keep search, filters, empty, loading, and error states aligned to actual available functionality; do not present inert “archives” or “blocked” controls as functional.

### D. Messaging and realtime

1. Treat chat threads and message-level unread counts as owned by `messagingStore`; do not duplicate them as a second inbox in notification state.
2. For the notifications page’s conversation panel, use `messagingService.getThreads()`/existing store and link each conversation to its thread in `MessagesPage`.
3. Subscribe to the backend’s authenticated user-scoped notification Socket.IO event from an app-level authenticated hook/provider so updates arrive when the user is not currently on `MessagesPage`.
4. Apply realtime events idempotently by notification ID, update `unreadCount`, and link to the resource; refetch REST data on reconnect to recover missed events.
5. Continue using existing chat `newMessage` events for the open thread. For a message/request outside the active thread, show a notification/toast and refresh the chat thread unread count; avoid duplicate toast and notification records for the same event.
6. Ensure socket listeners are removed on logout/unmount and never accept another user’s notifications.

### E. Preferences

1. Keep Settings toggles synchronized with the backend preference endpoint and the user-scoped client state.
2. Do not report push/email delivery as active until those backend channels exist. If only in-app notifications work, label the controls accurately or keep future-channel controls disabled with an explanation.
3. Do not use a successful localStorage fallback to imply that server preferences were saved. Clearly indicate when only local preferences are retained; restore prior UI state on failed server updates.
4. Request browser notification permission only as an explicit user action if browser push/toasts are implemented, and honor the user’s preference.

## 5. Event display and navigation conventions

| Event family | Example display | Expected destination |
|---|---|---|
| Proposal/application | “A professional sent a proposal” / “Your proposal was accepted” | Employer job applications or professional application/project view |
| Project invitation | “You’ve been invited to a project” | Project/assignment detail with accept/decline actions when backend routes are available |
| Chat | “New message request” / “New message from …” | `/messages` and the identified thread |
| Payment/escrow | “Payment is awaiting review” / “Escrow was funded” / “Payment was rejected” | Payment or project financial detail; show only authoritative status |
| Work/dispute | “Work was approved” / “A dispute was opened” / “Dispute resolved” | Assignment or dispute detail |
| Verification | “Verification approved” / “More information is needed” | Verification status/review page |
| Review | “You received a review” | Professional reviews section |
| Announcement/community | Event-specific title and safe summary | Announcement, post, comment, or profile |

Use backend-provided title/body for notification content, but keep category, icon, and destination mapping in a centralized frontend helper. Display timestamps with a valid-date fallback. Do not infer identity or show sensitive/private content from notification payloads.

## 6. Suggested implementation order

### Phase A — make existing API work

- Fix response-envelope parsing and preserve `unreadCount`.
- Add notification state actions and surface errors.
- Make dashboard bell navigable and wire notification row selection to mark-read.
- Add tests for backend envelope parsing, unread count, and API error behavior.

### Phase B — job lifecycle

- Connect proposal received/not-selected, acceptance, and project invitation event types to categories and destinations.
- Add invitation accept/decline UI only after backend routes and authorization are implemented.
- Test navigation with missing/invalid resource IDs and each supported role.

### Phase C — messaging

- Replace `/api/messages` with the existing chat service/store.
- Add app-level notification socket subscription and notification/thread unread synchronization.
- Test notification arrives while on a different route, no duplicate on active thread, reconnect refresh, and logout cleanup.

### Phase D — payment, disputes, verification, reviews

- Add mappings for only backend event types that are actually emitted.
- Ensure financial messages reflect backend statuses and avoid optimistic claims of release/refund.
- Test both employer and professional role destinations and permission-safe fallbacks.

### Phase E — preferences and secondary events

- Align UI controls with actually supported delivery channels.
- Add announcement/review/community event rendering as those backend producers are shipped.
- Add browser/email/push behavior only when backed by approved delivery implementation.

## 7. Frontend acceptance criteria

- Successful backend notification responses render their items and use the full unread count in a mandatory numeric dashboard badge; a dot-only indicator does not meet this requirement.
- Failed requests are distinguishable from a genuine empty inbox.
- Mark-read and mark-all-read update the page and header consistently and are scoped to the signed-in user.
- Clicking each supported event opens the correct, authorized resource; unknown/malformed event payloads do not crash or navigate to an invalid URL.
- Chat previews and unread thread counts come from the chat API/store; `/api/messages` is not used.
- Realtime updates are deduplicated and recoverable after reconnect.
- Settings do not claim push/email is delivered when those channels are not implemented.
- Focused frontend tests and the normal build/lint checks pass.
