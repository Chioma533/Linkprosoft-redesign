import { create } from "zustand";
import { projectService } from "../api/services/projectService";
import { notificationService } from "../api/services/notificationService";
import { upsertNotificationList } from "../utils/notificationMapper";

export const useDashboardStore = create((set, get) => ({
  jobs: [],
  myJobs: [],
  applications: [],
  messages: [],
  notifications: [],
  unreadCount: 0,
  notificationsLoading: false,
  notificationsError: null,
  metrics: null,
  schedules: [],
  activeTab: "overview", // overview, browse-jobs, my-jobs, applications, schedule, wallet
  selectedJob: null,
  previousTab: "overview",
  globalSearchQuery: "",
  highlightSection: null, // avatar, bio, skills, location, portfolio
  isLoading: true,
  error: null,

  setActiveTab: (tab) => set({ activeTab: tab }),
  setSelectedJob: (job) => set({ selectedJob: job }),
  setPreviousTab: (tab) => set({ previousTab: tab }),
  setGlobalSearchQuery: (query) => set({ globalSearchQuery: query }),
  setHighlightSection: (section) => set({ highlightSection: section }),
  clearNotifications: () =>
    set({
      notifications: [],
      unreadCount: 0,
      notificationsLoading: false,
      notificationsError: null,
    }),
  reset: () =>
    set({
      jobs: [],
      myJobs: [],
      applications: [],
      messages: [],
      notifications: [],
      unreadCount: 0,
      notificationsLoading: false,
      notificationsError: null,
      metrics: null,
      schedules: [],
      selectedJob: null,
      highlightSection: null,
      error: null,
      isLoading: false,
    }),

  fetchNotifications: async ({ filter = "all", limit = 50, role = null, silent = false } = {}) => {
    if (!silent) {
      set({ notificationsLoading: true, notificationsError: null });
    }
    try {
      const result = await notificationService.getNotifications(filter, limit, { role });
      set((state) => ({
        notifications: filter === "all" ? result.notifications : state.notifications,
        unreadCount: result.unreadCount,
        notificationsLoading: false,
        notificationsError: null,
      }));
      return result;
    } catch (err) {
      const message =
        err?.response?.data?.message || err.message || "Failed to load notifications";
      set({
        notificationsLoading: false,
        notificationsError: message,
      });
      throw err;
    }
  },

  markNotificationRead: async (notificationId) => {
    const existing = get().notifications.find(
      (item) => String(item?.id) === String(notificationId)
    );
    if (existing?.isRead) {
      return { success: true, unreadCount: get().unreadCount };
    }

    const result = await notificationService.markAsRead(notificationId);
    set((state) => {
      let decremented = false;
      const notifications = state.notifications.map((item) => {
        if (String(item?.id) !== String(notificationId)) return item;
        if (!item.isRead) decremented = true;
        return { ...item, isRead: true, unread: false };
      });
      const unreadCount =
        typeof result?.unreadCount === "number"
          ? result.unreadCount
          : decremented
            ? Math.max(0, state.unreadCount - 1)
            : state.unreadCount;
      return { notifications, unreadCount };
    });
    return result;
  },

  markAllNotificationsRead: async () => {
    const result = await notificationService.markAllRead();
    set((state) => ({
      notifications: state.notifications.map((item) => ({
        ...item,
        isRead: true,
        unread: false,
      })),
      unreadCount: typeof result?.unreadCount === "number" ? result.unreadCount : 0,
    }));
    return result;
  },

  applyRealtimeNotification: (rawNotification, options = {}) => {
    let outcome = { notification: null, wasDuplicate: false, inserted: false };
    set((state) => {
      const result = upsertNotificationList(
        state.notifications,
        rawNotification,
        state.unreadCount,
        options
      );
      outcome = {
        notification: result.notification,
        wasDuplicate: result.wasDuplicate,
        inserted: result.inserted,
      };
      return {
        notifications: result.notifications,
        unreadCount: result.unreadCount,
      };
    });
    return outcome;
  },

  /**
   * Fetch all dashboard sidebar data EXCEPT browse-jobs.
   * Jobs for the professional feed are loaded separately by BrowseJobsSubpage
   * with the correct skillId filter to prevent showing unmatched jobs.
   */
  fetchDashboardData: async (role = null) => {
    set({ isLoading: true, error: null });
    try {
      const [myJobs, applications, , metrics, schedules] = await Promise.all([
        projectService.getMyJobs(),
        projectService.getApplications(),
        get()
          .fetchNotifications({ filter: "all", limit: 30, role })
          .catch(() => null),
        notificationService.getPerformanceMetrics(),
        notificationService.getSchedules(),
      ]);

      set({
        myJobs,
        applications,
        metrics,
        schedules,
        isLoading: false,
      });
    } catch (err) {
      set({
        error: err.message || "Failed to fetch dashboard data",
        isLoading: false,
      });
    }
  },

  fetchJobs: async (params = {}) => {
    try {
      const jobs = await projectService.getJobs(params);
      set({ jobs, error: null });
      return jobs;
    } catch (err) {
      console.error("Failed to fetch jobs", err);
      set({ error: err?.response?.data?.message || err.message || "Failed to fetch jobs" });
      throw err;
    }
  },

  fetchMyJobs: async (params = {}) => {
    try {
      const myJobs = await projectService.getMyJobs(params);
      set({ myJobs, error: null });
      return myJobs;
    } catch (err) {
      console.error("Failed to fetch my jobs", err);
      set({ error: err?.response?.data?.message || err.message || "Failed to fetch my jobs" });
      throw err;
    }
  },

  fetchMetrics: async () => {
    try {
      const metrics = await notificationService.getPerformanceMetrics();
      set({ metrics });
      return metrics;
    } catch (err) {
      console.error("Failed to fetch metrics", err);
      return null;
    }
  },

  respondToInvitation: async (assignmentId, decision) => {
    const safeDecision = decision === "decline" ? "decline" : "accept";
    const updated =
      safeDecision === "accept"
        ? await projectService.acceptInvitation(assignmentId)
        : await projectService.declineInvitation(assignmentId);

    const nextStatus = updated?.assignment?.status || updated?.status || (safeDecision === "accept" ? "accepted" : "rejected");

    set((state) => {
      const currentSelected = state.selectedJob;
      const matchesSelected =
        currentSelected &&
        String(currentSelected.assignmentId || currentSelected.assignment_id || currentSelected.assignment?.id || "") ===
          String(assignmentId);

      const updatedSelectedJob = matchesSelected
        ? safeDecision === "accept"
          ? {
              ...currentSelected,
              assignmentStatus: nextStatus,
              status: nextStatus,
              assignment: {
                ...(currentSelected.assignment || {}),
                id: assignmentId,
                status: nextStatus,
              },
            }
          : null
        : currentSelected;

      return { selectedJob: updatedSelectedJob };
    });

    await Promise.allSettled([get().fetchMyJobs(), get().fetchMetrics()]);
    return updated;
  },

  fetchApplications: async (params = {}) => {
    try {
      const applications = await projectService.getApplications(params);
      set({ applications, error: null });
      return applications;
    } catch (err) {
      console.error("Failed to fetch applications", err);
      set({ error: err?.response?.data?.message || err.message || "Failed to fetch applications" });
      throw err;
    }
  },

  applyForJob: async (jobId, bidAmount, coverLetter, estimatedDeliveryDays = 7) => {
    set({ isLoading: true });
    try {
      const response = await projectService.applyForJob(jobId, bidAmount, coverLetter, estimatedDeliveryDays);
      if (response.success && response.application) {
        const updatedApplications = [response.application, ...get().applications];
        set({
          applications: updatedApplications,
          isLoading: false
        });
        return response;
      }
      return response;
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  }
}));
