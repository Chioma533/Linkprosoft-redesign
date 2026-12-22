export const NOTIFICATION_CATEGORIES = {
  JOBS: "jobs",
  MESSAGES: "messages",
  PAYMENTS: "payments",
  DISPUTES: "disputes",
  VERIFICATION: "verification",
  SYSTEM: "system",
};

const CATEGORY_BY_TYPE = {
  // Job lifecycle
  proposal_received: NOTIFICATION_CATEGORIES.JOBS,
  application_accepted: NOTIFICATION_CATEGORIES.JOBS,
  application_not_selected: NOTIFICATION_CATEGORIES.JOBS,
  project_invitation: NOTIFICATION_CATEGORIES.JOBS,
  invitation_accepted: NOTIFICATION_CATEGORIES.JOBS,
  invitation_declined: NOTIFICATION_CATEGORIES.JOBS,
  work_submitted: NOTIFICATION_CATEGORIES.JOBS,
  work_approved: NOTIFICATION_CATEGORIES.JOBS,
  assignment_cancelled: NOTIFICATION_CATEGORIES.JOBS,
  job: NOTIFICATION_CATEGORIES.JOBS,

  // Messaging
  message_request: NOTIFICATION_CATEGORIES.MESSAGES,
  new_message: NOTIFICATION_CATEGORIES.MESSAGES,
  message_request_accepted: NOTIFICATION_CATEGORIES.MESSAGES,
  message_request_declined: NOTIFICATION_CATEGORIES.MESSAGES,

  // Payments
  payment_pending_admin_review: NOTIFICATION_CATEGORIES.PAYMENTS,
  payment_approved: NOTIFICATION_CATEGORIES.PAYMENTS,
  payment_rejected: NOTIFICATION_CATEGORIES.PAYMENTS,
  payment_released: NOTIFICATION_CATEGORIES.PAYMENTS,

  // Disputes
  work_disputed: NOTIFICATION_CATEGORIES.DISPUTES,
  dispute_opened: NOTIFICATION_CATEGORIES.DISPUTES,
  dispute_evidence_added: NOTIFICATION_CATEGORIES.DISPUTES,
  dispute_resolved: NOTIFICATION_CATEGORIES.DISPUTES,

  // Verification
  verification_submitted: NOTIFICATION_CATEGORIES.VERIFICATION,
  verification_approved: NOTIFICATION_CATEGORIES.VERIFICATION,
  verification_rejected: NOTIFICATION_CATEGORIES.VERIFICATION,

  // Secondary / System
  review_received: NOTIFICATION_CATEGORIES.SYSTEM,
  announcement: NOTIFICATION_CATEGORIES.SYSTEM,
};

const SAFE_ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
const INVALID_ID_LITERALS = new Set(["null", "undefined", "nan", "true", "false"]);

export const sanitizeResourceId = (value) => {
  if (typeof value === "number") {
    return Number.isFinite(value) && value > 0 ? String(Math.trunc(value)) : null;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed || INVALID_ID_LITERALS.has(trimmed.toLowerCase())) return null;
    return SAFE_ID_PATTERN.test(trimmed) ? trimmed : null;
  }
  return null;
};

export const sanitizeNotificationId = (value) => {
  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 ? value : null;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed || INVALID_ID_LITERALS.has(trimmed.toLowerCase())) return null;
    return trimmed.length <= 128 ? trimmed : null;
  }
  return null;
};

export const parseNotificationData = (rawData) => {
  if (!rawData) return {};
  if (typeof rawData === "object" && !Array.isArray(rawData)) {
    return { ...rawData };
  }
  if (typeof rawData === "string") {
    try {
      const parsed = JSON.parse(rawData);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return { ...parsed };
      }
    } catch {
      return {};
    }
  }
  return {};
};

export const normalizeTimestamp = (value) => {
  if (!value && value !== 0) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
};

export const formatNotificationRelativeTime = (value, nowMs = Date.now()) => {
  const iso = normalizeTimestamp(value);
  if (!iso) return "";
  const timestamp = new Date(iso).getTime();
  const diffSeconds = Math.floor((nowMs - timestamp) / 1000);
  if (diffSeconds < 60) return "Just now";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const resolveNotificationCategory = (type) => {
  const normalizedType = typeof type === "string" ? type.trim().toLowerCase() : "";
  return CATEGORY_BY_TYPE[normalizedType] || NOTIFICATION_CATEGORIES.SYSTEM;
};

const normalizeRole = (role) => {
  const value = typeof role === "string" ? role.trim().toLowerCase() : "";
  if (value === "employer" || value === "buyer" || value === "client") {
    return "employer";
  }
  if (value === "professional") {
    return "professional";
  }
  if (value === "admin" || value === "super_admin" || value === "superadmin") {
    return "admin";
  }
  return null;
};

/**
 * Computes an authorized, role-aware client destination strictly from event type
 * and sanitized resource IDs. Server-supplied route/URL hints in data are ignored.
 */
export const resolveNotificationDestination = (type, rawData = {}, role = null) => {
  const normalizedType = typeof type === "string" ? type.trim().toLowerCase() : "";
  const normalizedRole = normalizeRole(role);
  if (!normalizedType || !normalizedRole) return null;

  const data = parseNotificationData(rawData);
  const jobId = sanitizeResourceId(data.jobId);
  const applicationId = sanitizeResourceId(data.applicationId);
  const assignmentId = sanitizeResourceId(data.assignmentId);
  const threadId = sanitizeResourceId(data.threadId);
  const paymentId = sanitizeResourceId(data.paymentId);
  const disputeId = sanitizeResourceId(data.disputeId);
  const verificationId = sanitizeResourceId(data.verificationId);
  const rejectedStep = sanitizeResourceId(data.rejectedStep);
  const reviewId = sanitizeResourceId(data.reviewId);

  switch (normalizedType) {
    // ── Job Lifecycle ───────────────────────────────────────────────
    case "proposal_received": {
      if (normalizedRole !== "employer") return null;
      if (jobId) {
        return {
          path: "/employer/dashboard",
          tab: "job-details",
          jobId,
          applicationId,
          state: { tab: "job-details", jobId, ...(applicationId ? { applicationId } : {}) },
          label: "View proposal",
        };
      }
      return {
        path: "/employer/dashboard",
        tab: "manage-jobs",
        state: { tab: "manage-jobs" },
        label: "View jobs",
      };
    }

    case "application_accepted": {
      if (normalizedRole !== "professional") return null;
      if (assignmentId || jobId) {
        return {
          path: "/professional/dashboard",
          tab: "project-details",
          jobId,
          assignmentId,
          applicationId,
          state: {
            tab: "project-details",
            ...(jobId ? { jobId } : {}),
            ...(assignmentId ? { assignmentId } : {}),
            ...(applicationId ? { applicationId } : {}),
          },
          label: "View project",
        };
      }
      return {
        path: "/professional/dashboard",
        tab: "applications",
        applicationId,
        state: { tab: "applications", ...(applicationId ? { applicationId } : {}) },
        label: "View applications",
      };
    }

    case "application_not_selected": {
      if (normalizedRole !== "professional") return null;
      return {
        path: "/professional/dashboard",
        tab: "applications",
        jobId,
        applicationId,
        state: {
          tab: "applications",
          ...(jobId ? { jobId } : {}),
          ...(applicationId ? { applicationId } : {}),
        },
        label: "View applications",
      };
    }

    case "project_invitation": {
      if (normalizedRole !== "professional") return null;
      if (assignmentId || jobId) {
        return {
          path: "/professional/dashboard",
          tab: "project-details",
          assignmentId,
          jobId,
          state: {
            tab: "project-details",
            isInvitation: true,
            ...(assignmentId ? { assignmentId } : {}),
            ...(jobId ? { jobId } : {}),
          },
          label: "Review invitation",
        };
      }
      return {
        path: "/professional/dashboard",
        tab: "my-jobs",
        state: { tab: "my-jobs" },
        label: "View contracted jobs",
      };
    }

    case "invitation_accepted":
    case "invitation_declined": {
      if (normalizedRole !== "employer") return null;
      if (jobId) {
        return {
          path: "/employer/dashboard",
          tab: "job-details",
          jobId,
          assignmentId,
          state: {
            tab: "job-details",
            jobId,
            ...(assignmentId ? { assignmentId } : {}),
          },
          label: "View project",
        };
      }
      return {
        path: "/employer/dashboard",
        tab: "manage-jobs",
        assignmentId,
        state: { tab: "manage-jobs", ...(assignmentId ? { assignmentId } : {}) },
        label: "View jobs",
      };
    }

    case "work_submitted": {
      if (normalizedRole !== "employer") return null;
      if (jobId) {
        return {
          path: "/employer/dashboard",
          tab: "job-details",
          jobId,
          assignmentId,
          state: {
            tab: "job-details",
            jobId,
            ...(assignmentId ? { assignmentId } : {}),
          },
          label: "Review submitted work",
        };
      }
      return {
        path: "/employer/dashboard",
        tab: "manage-jobs",
        assignmentId,
        state: { tab: "manage-jobs", ...(assignmentId ? { assignmentId } : {}) },
        label: "View jobs",
      };
    }

    case "assignment_cancelled": {
      if (normalizedRole === "employer") {
        if (jobId) {
          return {
            path: "/employer/dashboard",
            tab: "job-details",
            jobId,
            assignmentId,
            state: { tab: "job-details", jobId, ...(assignmentId ? { assignmentId } : {}) },
            label: "View project",
          };
        }
        return {
          path: "/employer/dashboard",
          tab: "manage-jobs",
          assignmentId,
          state: { tab: "manage-jobs", ...(assignmentId ? { assignmentId } : {}) },
          label: "View jobs",
        };
      }
      if (normalizedRole === "professional") {
        return {
          path: "/professional/dashboard",
          tab: "my-jobs",
          assignmentId,
          state: { tab: "my-jobs", ...(assignmentId ? { assignmentId } : {}) },
          label: "View contracted jobs",
        };
      }
      return null;
    }

    case "work_approved": {
      if (normalizedRole !== "professional") return null;
      if (assignmentId || jobId) {
        return {
          path: "/professional/dashboard",
          tab: "project-details",
          assignmentId,
          jobId,
          state: {
            tab: "project-details",
            ...(assignmentId ? { assignmentId } : {}),
            ...(jobId ? { jobId } : {}),
          },
          label: "View project",
        };
      }
      return {
        path: "/professional/dashboard",
        tab: "my-jobs",
        state: { tab: "my-jobs" },
        label: "View contracted jobs",
      };
    }

    // ── Messaging ───────────────────────────────────────────────────
    case "message_request":
    case "new_message":
    case "message_request_accepted":
    case "message_request_declined": {
      const targetThreadId = normalizedType === "message_request_declined" ? null : threadId;
      if (normalizedRole === "employer") {
        return {
          path: "/employer/dashboard",
          tab: "messages",
          threadId: targetThreadId,
          state: { tab: "messages", ...(targetThreadId ? { threadId: targetThreadId } : {}) },
          label: "Open messages",
        };
      }
      if (normalizedRole === "professional") {
        return {
          path: "/professional/dashboard",
          tab: "chat",
          threadId: targetThreadId,
          state: { tab: "chat", ...(targetThreadId ? { threadId: targetThreadId } : {}) },
          label: "Open chat",
        };
      }
      return null;
    }

    // ── Payments ────────────────────────────────────────────────────
    case "payment_pending_admin_review": {
      if (normalizedRole !== "admin") return null;
      return {
        path: "/admin/dashboard",
        tab: "finance",
        paymentId,
        assignmentId,
        state: {
          tab: "finance",
          ...(paymentId ? { paymentId } : {}),
          ...(assignmentId ? { assignmentId } : {}),
        },
        label: "Review payment",
      };
    }

    case "payment_approved":
    case "payment_rejected":
    case "payment_released": {
      if (normalizedRole === "employer") {
        if (jobId) {
          return {
            path: "/employer/dashboard",
            tab: "job-details",
            jobId,
            assignmentId,
            paymentId,
            state: {
              tab: "job-details",
              jobId,
              ...(assignmentId ? { assignmentId } : {}),
              ...(paymentId ? { paymentId } : {}),
            },
            label: "View project payment",
          };
        }
        return {
          path: "/employer/dashboard",
          tab: "wallet",
          paymentId,
          assignmentId,
          state: {
            tab: "wallet",
            ...(paymentId ? { paymentId } : {}),
            ...(assignmentId ? { assignmentId } : {}),
          },
          label: "View wallet",
        };
      }
      if (normalizedRole === "professional") {
        if (assignmentId || jobId) {
          return {
            path: "/professional/dashboard",
            tab: "project-details",
            assignmentId,
            jobId,
            paymentId,
            state: {
              tab: "project-details",
              ...(assignmentId ? { assignmentId } : {}),
              ...(jobId ? { jobId } : {}),
              ...(paymentId ? { paymentId } : {}),
            },
            label: "View project payment",
          };
        }
        return {
          path: "/professional/dashboard",
          tab: "wallet",
          paymentId,
          state: { tab: "wallet", ...(paymentId ? { paymentId } : {}) },
          label: "View wallet",
        };
      }
      if (normalizedRole === "admin") {
        return {
          path: "/admin/dashboard",
          tab: "finance",
          paymentId,
          assignmentId,
          state: {
            tab: "finance",
            ...(paymentId ? { paymentId } : {}),
            ...(assignmentId ? { assignmentId } : {}),
          },
          label: "View finance",
        };
      }
      return null;
    }

    // ── Disputes ────────────────────────────────────────────────────
    case "dispute_opened": {
      if (normalizedRole !== "admin") return null;
      return {
        path: "/admin/dashboard",
        tab: "disputes",
        disputeId,
        assignmentId,
        state: {
          tab: "disputes",
          ...(disputeId ? { disputeId } : {}),
          ...(assignmentId ? { assignmentId } : {}),
        },
        label: "Review dispute",
      };
    }

    case "work_disputed":
    case "dispute_evidence_added":
    case "dispute_resolved": {
      if (normalizedRole === "admin") {
        return {
          path: "/admin/dashboard",
          tab: "disputes",
          disputeId,
          assignmentId,
          state: {
            tab: "disputes",
            ...(disputeId ? { disputeId } : {}),
            ...(assignmentId ? { assignmentId } : {}),
          },
          label: "Review dispute",
        };
      }
      if (normalizedRole === "employer") {
        if (jobId) {
          return {
            path: "/employer/dashboard",
            tab: "job-details",
            jobId,
            assignmentId,
            disputeId,
            state: {
              tab: "job-details",
              jobId,
              ...(assignmentId ? { assignmentId } : {}),
              ...(disputeId ? { disputeId } : {}),
            },
            label: "View project dispute",
          };
        }
        return {
          path: "/employer/dashboard",
          tab: "manage-jobs",
          assignmentId,
          disputeId,
          state: {
            tab: "manage-jobs",
            ...(assignmentId ? { assignmentId } : {}),
            ...(disputeId ? { disputeId } : {}),
          },
          label: "View jobs",
        };
      }
      if (normalizedRole === "professional") {
        if (assignmentId || jobId) {
          return {
            path: "/professional/dashboard",
            tab: "project-details",
            assignmentId,
            jobId,
            disputeId,
            state: {
              tab: "project-details",
              ...(assignmentId ? { assignmentId } : {}),
              ...(jobId ? { jobId } : {}),
              ...(disputeId ? { disputeId } : {}),
            },
            label: "View project dispute",
          };
        }
        return {
          path: "/professional/dashboard",
          tab: "my-jobs",
          disputeId,
          state: { tab: "my-jobs", ...(disputeId ? { disputeId } : {}) },
          label: "View contracted jobs",
        };
      }
      return null;
    }

    // ── Verification ────────────────────────────────────────────────
    case "verification_submitted": {
      if (normalizedRole === "admin") {
        return {
          path: "/admin/dashboard",
          tab: "verifications",
          verificationId,
          state: {
            tab: "verifications",
            ...(verificationId ? { verificationId } : {}),
          },
          label: "Review verification",
        };
      }
      return null;
    }

    case "verification_approved":
    case "verification_rejected": {
      if (normalizedRole === "employer") {
        return {
          path: "/employer/verification",
          verificationId,
          rejectedStep,
          state: {
            ...(verificationId ? { verificationId } : {}),
            ...(rejectedStep ? { rejectedStep } : {}),
          },
          label: "View verification status",
        };
      }
      if (normalizedRole === "professional") {
        return {
          path: "/professional/verification",
          verificationId,
          rejectedStep,
          state: {
            ...(verificationId ? { verificationId } : {}),
            ...(rejectedStep ? { rejectedStep } : {}),
          },
          label: "View verification status",
        };
      }
      if (normalizedRole === "admin") {
        return {
          path: "/admin/dashboard",
          tab: "verifications",
          verificationId,
          state: {
            tab: "verifications",
            ...(verificationId ? { verificationId } : {}),
          },
          label: "View verifications",
        };
      }
      return null;
    }

    // ── Secondary / System ──────────────────────────────────────────
    case "review_received": {
      if (normalizedRole === "professional") {
        return {
          path: "/professional/dashboard",
          tab: "profile",
          reviewId,
          assignmentId,
          state: {
            tab: "profile",
            ...(reviewId ? { reviewId } : {}),
            ...(assignmentId ? { assignmentId } : {}),
          },
          label: "View profile reviews",
        };
      }
      if (normalizedRole === "admin") {
        return {
          path: "/admin/dashboard",
          tab: "disputes",
          reviewId,
          state: { tab: "disputes", ...(reviewId ? { reviewId } : {}) },
          label: "View reviews",
        };
      }
      return null;
    }

    case "announcement":
    default:
      return null;
  }
};

export const getNotificationDestination = (notification, role) => {
  if (!notification || typeof notification !== "object") return null;
  if (role) {
    return resolveNotificationDestination(notification.type, notification.data, role);
  }
  return notification.destination ?? null;
};

export const normalizeNotificationRecord = (raw, options = {}) => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;

  const id = sanitizeNotificationId(raw.id ?? raw.notificationId);
  const type =
    typeof raw.type === "string" && raw.type.trim() ? raw.type.trim().toLowerCase() : "general";
  const title =
    typeof raw.title === "string" && raw.title.trim() ? raw.title.trim() : "Notification";
  const body =
    typeof raw.body === "string"
      ? raw.body
      : typeof raw.message === "string"
        ? raw.message
        : "";

  let isRead = false;
  if (typeof raw.is_read === "boolean") {
    isRead = raw.is_read;
  } else if (typeof raw.isRead === "boolean") {
    isRead = raw.isRead;
  } else if (typeof raw.unread === "boolean") {
    isRead = !raw.unread;
  } else if (typeof raw.read === "boolean") {
    isRead = raw.read;
  }

  const createdAt = normalizeTimestamp(raw.created_at ?? raw.createdAt ?? raw.timestamp ?? null);
  const data = parseNotificationData(raw.data_json ?? raw.data);
  const category = resolveNotificationCategory(type);
  const destination = resolveNotificationDestination(type, data, options.role);

  return {
    id,
    type,
    title,
    body,
    isRead,
    unread: !isRead,
    createdAt,
    data,
    category,
    destination,
  };
};

export const sortNotificationsNewestFirst = (items = []) =>
  [...items].sort((a, b) => {
    const timeA = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeB - timeA;
  });

export const upsertNotificationList = (
  existingList = [],
  incomingRecord,
  currentUnreadCount = 0,
  options = {}
) => {
  const safeBaseUnread = Math.max(0, Number(currentUnreadCount) || 0);
  const normalized = normalizeNotificationRecord(incomingRecord, options);

  if (!normalized || normalized.id === null || normalized.id === undefined) {
    return {
      notifications: Array.isArray(existingList) ? existingList : [],
      unreadCount: safeBaseUnread,
      notification: null,
      wasDuplicate: false,
      inserted: false,
    };
  }

  const list = Array.isArray(existingList) ? [...existingList] : [];
  const targetId = String(normalized.id);
  const existingIndex = list.findIndex((item) => String(item?.id) === targetId);

  if (existingIndex === -1) {
    const notifications = sortNotificationsNewestFirst([normalized, ...list]);
    const unreadCount = normalized.isRead ? safeBaseUnread : safeBaseUnread + 1;
    return {
      notifications,
      unreadCount,
      notification: normalized,
      wasDuplicate: false,
      inserted: true,
    };
  }

  const existing = list[existingIndex];
  const wasDuplicate =
    existing.isRead === normalized.isRead &&
    existing.title === normalized.title &&
    existing.body === normalized.body &&
    existing.createdAt === normalized.createdAt &&
    Number(existing.data?.messageCount || 0) === Number(normalized.data?.messageCount || 0);

  let unreadCount = safeBaseUnread;
  if (existing.isRead && !normalized.isRead) {
    unreadCount = safeBaseUnread + 1;
  } else if (!existing.isRead && normalized.isRead) {
    unreadCount = Math.max(0, safeBaseUnread - 1);
  }

  list.splice(existingIndex, 1);
  const notifications = sortNotificationsNewestFirst([normalized, ...list]);

  return {
    notifications,
    unreadCount,
    notification: normalized,
    wasDuplicate,
    inserted: false,
  };
};

const toOptInBoolean = (value) => value === true || value === 1;

export const normalizeNotificationPreferences = (raw) => {
  const source = raw && typeof raw === "object" ? raw : {};
  const channels = source.channels && typeof source.channels === "object" ? source.channels : {};
  return {
    pushEnabled: Boolean(source.pushEnabled ?? source.push_enabled ?? false),
    emailEnabled: toOptInBoolean(source.emailEnabled ?? source.email_enabled),
    inAppEnabled: Boolean(source.inAppEnabled ?? source.in_app_enabled ?? true),
    channels: {
      inApp: Boolean(channels.inApp ?? channels.in_app ?? true),
      push: Boolean(channels.push ?? false),
      email: toOptInBoolean(channels.email),
    },
  };
};
