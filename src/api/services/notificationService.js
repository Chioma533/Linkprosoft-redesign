import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import {
  normalizeNotificationPreferences,
  normalizeNotificationRecord,
  sanitizeNotificationId,
  sortNotificationsNewestFirst,
} from "../../utils/notificationMapper";

const extractList = (response) => {
  if (!response) return [];

  const payload = response.data;

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.data?.items)) return payload.data.items;
  if (Array.isArray(payload?.jobs)) return payload.jobs;
  if (Array.isArray(payload?.data?.jobs)) return payload.data.jobs;
  if (Array.isArray(payload?.applications)) return payload.applications;
  if (Array.isArray(payload?.data?.applications))
    return payload.data.applications;

  return [];
};

const normalizeDateValue = (value) => {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return date.toISOString().slice(0, 10);
};

const formatScheduleTime = (value) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const normalizeScheduleItem = (job, index) => {
  const scheduledDateSource =
    job.scheduledDate ||
    job.scheduleDate ||
    job.date ||
    job.createdAt ||
    job.updatedAt ||
    job.assignedAt ||
    job.startedAt ||
    job.completedAt;

  const normalizedDate =
    normalizeDateValue(scheduledDateSource) ||
    new Date().toISOString().slice(0, 10);

  return {
    id: job.id || job.assignmentId || `schedule-${index + 1}`,
    orderId:
      job.orderId ||
      job.order_id ||
      `ORD-${String(job.id || index + 1).slice(0, 6)}`,
    jobTitle: job.title || job.jobTitle || "Assigned Job",
    location: job.location || "Remote",
    client:
      job.client?.fullName ||
      job.client?.name ||
      job.employer?.fullName ||
      job.employer?.name ||
      job.employerName ||
      "Client",
    date: normalizedDate,
    time: formatScheduleTime(scheduledDateSource),
    status: job.status || "active",
    budget: Number(job.budget || job.totalAmount || job.acceptedBudget || 0),
    category: job.category?.name || job.category || "General Service",
    createdAt: scheduledDateSource,
  };
};

const extractNotificationsPayload = (responseData, options = {}) => {
  const envelopeData =
    responseData && typeof responseData === "object" && !Array.isArray(responseData)
      ? responseData.data ?? responseData
      : responseData;

  let rawList = [];
  if (Array.isArray(envelopeData)) {
    rawList = envelopeData;
  } else if (Array.isArray(envelopeData?.notifications)) {
    rawList = envelopeData.notifications;
  } else if (Array.isArray(envelopeData?.items)) {
    rawList = envelopeData.items;
  } else if (Array.isArray(responseData?.notifications)) {
    rawList = responseData.notifications;
  }

  const notifications = sortNotificationsNewestFirst(
    rawList
      .map((item, index) => {
        const normalized = normalizeNotificationRecord(item, options);
        if (!normalized) return null;
        if (normalized.id === null || normalized.id === undefined) {
          return { ...normalized, id: `notification-fallback-${index}` };
        }
        return normalized;
      })
      .filter(Boolean)
  );

  const rawUnreadCount =
    envelopeData?.unreadCount ??
    envelopeData?.unread_count ??
    responseData?.unreadCount ??
    responseData?.unread_count;

  const unreadCount =
    typeof rawUnreadCount === "number" && Number.isFinite(rawUnreadCount)
      ? Math.max(0, Math.floor(rawUnreadCount))
      : notifications.filter((item) => !item.isRead).length;

  return { notifications, unreadCount };
};

export const notificationService = {
  getNotifications: async (filter = "all", limit = 20, options = {}) => {
    const safeFilter = filter === "unread" ? "unread" : "all";
    const numericLimit = Number(limit);
    const safeLimit = Number.isFinite(numericLimit)
      ? Math.min(100, Math.max(1, Math.floor(numericLimit)))
      : 20;

    const response = await axiosInstance.get(API_PATHS.NOTIFICATIONS.GET_NOTIFICATIONS, {
      params: { filter: safeFilter, limit: safeLimit },
    });

    return extractNotificationsPayload(response?.data, options);
  },

  markAsRead: async (id) => {
    const safeId = sanitizeNotificationId(id);
    if (safeId === null) {
      throw new Error("A valid notification ID is required to mark as read.");
    }
    const response = await axiosInstance.patch(API_PATHS.NOTIFICATIONS.MARK_AS_READ(safeId));
    const payload = response?.data?.data ?? response?.data ?? {};
    return {
      success: Boolean(payload.success ?? true),
      unreadCount:
        typeof payload.unreadCount === "number" && Number.isFinite(payload.unreadCount)
          ? Math.max(0, Math.floor(payload.unreadCount))
          : undefined,
    };
  },

  markAllRead: async () => {
    const response = await axiosInstance.patch(API_PATHS.NOTIFICATIONS.MARK_ALL_READ);
    const payload = response?.data?.data ?? response?.data ?? {};
    return {
      success: Boolean(payload.success ?? true),
      markedCount:
        typeof payload.markedCount === "number" && Number.isFinite(payload.markedCount)
          ? Math.max(0, Math.floor(payload.markedCount))
          : 0,
      unreadCount:
        typeof payload.unreadCount === "number" && Number.isFinite(payload.unreadCount)
          ? Math.max(0, Math.floor(payload.unreadCount))
          : 0,
    };
  },

  getPerformanceMetrics: async (period = "this_week") => {
    try {
      const [metricsRes, perfRes] = await Promise.allSettled([
        axiosInstance.get(API_PATHS.PROFESSIONALS.DASHBOARD_METRICS),
        axiosInstance.get(API_PATHS.PROFESSIONALS.PERFORMANCE, {
          params: { period },
        }),
      ]);

      const metricsPayload =
        metricsRes.status === "fulfilled" ? metricsRes.value.data : {};
      const metricsData = metricsPayload?.data ?? metricsPayload ?? {};
      const perfPayload = perfRes.status === "fulfilled" ? perfRes.value.data : {};
      const perfData = perfPayload?.data ?? perfPayload ?? {};

      const defaultTrend = { direction: "neutral", percentage: 0, period: "this week" };
      const rawTrends = metricsData?.trends || {};

      return {
        earningsTotal:
          metricsData?.earningsTotal ??
          metricsData?.earnings_total ??
          metricsData?.totalEarnings ??
          0,
        activeJobsCount:
          metricsData?.activeJobsCount ??
          metricsData?.active_jobs_count ??
          0,
        pendingInvitationsCount:
          metricsData?.pendingInvitationsCount ??
          metricsData?.pending_invitations_count ??
          0,
        upcomingJobsCount:
          metricsData?.upcomingJobsCount ??
          metricsData?.upcoming_jobs_count ??
          0,
        completedJobsCount:
          metricsData?.completedJobsCount ??
          metricsData?.completed_jobs_count ??
          0,
        performancePercentage:
          metricsData?.performancePercentage ??
          metricsData?.performance_percentage ??
          0,
        trends: {
          earnings: rawTrends.earnings || defaultTrend,
          upcomingJobs: rawTrends.upcomingJobs || defaultTrend,
          completedJobs: rawTrends.completedJobs || defaultTrend,
          performance: rawTrends.performance || defaultTrend,
        },
        responseRate:
          perfData?.responseRate ??
          perfData?.response_rate ??
          metricsData?.responseRate ??
          0,
        successRate:
          perfData?.successRate ??
          perfData?.success_rate ??
          metricsData?.successRate ??
          0,
        averageRating:
          perfData?.averageRating ??
          perfData?.avg_rating ??
          perfData?.rating ??
          0,
        reviewsCount: perfData?.reviewsCount ?? perfData?.reviews_count ?? 0,
      };
    } catch (error) {
      console.warn(
        "Live performance metrics endpoint not reachable:",
        error.message,
      );
      const defaultTrend = { direction: "neutral", percentage: 0, period: "this week" };
      return {
        earningsTotal: 0,
        upcomingJobsCount: 0,
        completedJobsCount: 0,
        performancePercentage: 0,
        trends: {
          earnings: defaultTrend,
          upcomingJobs: defaultTrend,
          completedJobs: defaultTrend,
          performance: defaultTrend,
        },
        responseRate: 0,
        successRate: 0,
        averageRating: 0,
        reviewsCount: 0,
      };
    }
  },

  getSchedules: async () => {
    try {
      const response = await axiosInstance.get(API_PATHS.JOBS.GET_MY_JOBS);
      const rawSchedules = extractList(response);

      return rawSchedules.map(normalizeScheduleItem);
    } catch (error) {
      console.warn("Live schedules endpoint not reachable:", error.message);
      return [];
    }
  },

  getPreferences: async () => {
    const response = await axiosInstance.get(API_PATHS.NOTIFICATIONS.PREFERENCES);
    return normalizeNotificationPreferences(response?.data?.data ?? response?.data);
  },

  updatePreferences: async (preferences = {}) => {
    const body = {};
    if (typeof preferences.pushEnabled === "boolean") {
      body.pushEnabled = preferences.pushEnabled;
    }
    if (typeof preferences.emailEnabled === "boolean") {
      body.emailEnabled = preferences.emailEnabled;
    }
    const response = await axiosInstance.patch(API_PATHS.NOTIFICATIONS.PREFERENCES, body);
    return normalizeNotificationPreferences(response?.data?.data ?? response?.data);
  },

  getNotificationPreferences: async () => notificationService.getPreferences(),

  updateNotificationPreferences: async (preferences) =>
    notificationService.updatePreferences(preferences),
};
