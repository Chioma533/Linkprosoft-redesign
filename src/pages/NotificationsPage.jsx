import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Briefcase,
  CheckCheck,
  ChevronLeft,
  CreditCard,
  MessageSquare,
  MessageSquareText,
  RefreshCw,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import NotificationIcon from "../components/icons/NotificationIcon";
import { useAuthStore } from "../store/authStore";
import { useDashboardStore } from "../store/dashboardStore";
import { useMessagingStore } from "../store/messagingStore";
import { projectService } from "../api/services/projectService";
import Avatar from "../components/common/Avatar";
import EmptyState from "../components/ui/EmptyState";
import {
  NOTIFICATION_CATEGORIES,
  formatNotificationRelativeTime,
  getNotificationDestination,
  sanitizeResourceId,
} from "../utils/notificationMapper";
import { navigateToNotification } from "../utils/notificationNavigation";
import {
  formatUnreadBadgeCount,
  getNotificationBellAriaLabel,
  getUnreadNotificationsCount,
} from "../utils/dashboardNavbar";

const tabDefinitions = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: NOTIFICATION_CATEGORIES.JOBS, label: "Jobs" },
  { key: NOTIFICATION_CATEGORIES.MESSAGES, label: "Messages" },
  { key: NOTIFICATION_CATEGORIES.PAYMENTS, label: "Payments" },
  { key: NOTIFICATION_CATEGORIES.DISPUTES, label: "Disputes" },
  { key: NOTIFICATION_CATEGORIES.VERIFICATION, label: "Verification" },
  { key: NOTIFICATION_CATEGORIES.SYSTEM, label: "Reviews & Updates" },
];

const chatFilterTabs = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "requests", label: "Requests" },
];

const avatarPalette = [
  "from-[#c7d4de] to-[#8aa3bb]",
  "from-[#d8c2a7] to-[#c38d60]",
  "from-[#8fb0d9] to-[#4a7ec7]",
  "from-[#d0d7dc] to-[#9eaab7]",
];

const categoryIconConfig = {
  [NOTIFICATION_CATEGORIES.JOBS]: {
    Icon: Briefcase,
    tone: "bg-sky-50 text-[#016EA6]",
    label: "Jobs",
  },
  [NOTIFICATION_CATEGORIES.MESSAGES]: {
    Icon: MessageSquare,
    tone: "bg-indigo-50 text-indigo-600",
    label: "Messages",
  },
  [NOTIFICATION_CATEGORIES.PAYMENTS]: {
    Icon: CreditCard,
    tone: "bg-emerald-50 text-emerald-600",
    label: "Payments",
  },
  [NOTIFICATION_CATEGORIES.DISPUTES]: {
    Icon: Scale,
    tone: "bg-amber-50 text-amber-600",
    label: "Disputes",
  },
  [NOTIFICATION_CATEGORIES.VERIFICATION]: {
    Icon: ShieldCheck,
    tone: "bg-purple-50 text-purple-600",
    label: "Verification",
  },
  [NOTIFICATION_CATEGORIES.SYSTEM]: {
    Icon: Sparkles,
    tone: "bg-slate-100 text-slate-600",
    label: "Updates",
  },
};

const getInitials = (text = "Conversation") =>
  String(text || "Conversation")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "N";

const NotificationRow = ({
  item,
  role,
  selected,
  onClick,
  invitationState,
  onRespondInvitation,
}) => {
  const config =
    categoryIconConfig[item.category] || categoryIconConfig[NOTIFICATION_CATEGORIES.SYSTEM];
  const CategoryIcon = config.Icon;
  const destination = getNotificationDestination(item, role);
  const relativeTime = formatNotificationRelativeTime(item.createdAt);
  const assignmentId =
    role === "professional" && item.type === "project_invitation"
      ? sanitizeResourceId(item.data?.assignmentId)
      : null;

  return (
    <div
      className={`group border-b border-[#e7eaee] transition-colors ${
        selected ? "bg-white" : item.isRead ? "bg-[#f8f8f9]" : "bg-[#f0f7fb]"
      } hover:bg-white`}
    >
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-start gap-3 sm:gap-4 px-3 sm:px-5 py-4 text-left cursor-pointer"
      >
        <div
          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${config.tone}`}
        >
          <CategoryIcon className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p
                  className={`truncate text-[15px] ${
                    item.isRead
                      ? "font-medium text-[#2b313d]"
                      : "font-semibold text-[#111827]"
                  }`}
                >
                  {item.title}
                </p>
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-500">
                  {config.label}
                </span>
              </div>
              {item.body && (
                <p className="mt-1 break-words text-[14px] text-[#3b3e45]">{item.body}</p>
              )}
            </div>

            {!item.isRead && (
              <span
                aria-label="Unread"
                className="mt-1.5 h-3 w-3 shrink-0 rounded-full bg-[#016EA6]"
              />
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[12px] text-[#6d7681]">{relativeTime}</span>
            {destination?.label && (
              <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#016EA6] group-hover:underline">
                <span>{destination.label}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
        </div>
      </button>

      {assignmentId && (
        <div className="flex flex-wrap items-center gap-2 px-3 sm:px-5 pb-3 pl-[52px] sm:pl-[76px]">
          {invitationState?.resolvedStatus ? (
            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
              Invitation {invitationState.resolvedStatus}
            </span>
          ) : (
            <>
              <button
                type="button"
                disabled={Boolean(invitationState?.loading)}
                onClick={(event) => {
                  event.stopPropagation();
                  onRespondInvitation(item, assignmentId, "accept");
                }}
                className="rounded-full bg-[#016EA6] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#01507B] disabled:opacity-50 cursor-pointer"
              >
                {invitationState?.loading === "accept" ? "Accepting..." : "Accept Invitation"}
              </button>
              <button
                type="button"
                disabled={Boolean(invitationState?.loading)}
                onClick={(event) => {
                  event.stopPropagation();
                  onRespondInvitation(item, assignmentId, "decline");
                }}
                className="rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50 cursor-pointer"
              >
                {invitationState?.loading === "decline" ? "Declining..." : "Decline"}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

const NotificationsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const role = user?.role || "professional";
  const currentUserId = user?.id || user?.userId;

  const {
    notifications,
    unreadCount,
    notificationsLoading,
    notificationsError,
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    fetchMyJobs,
    myJobs,
    setActiveTab: setDashboardTab,
    setPreviousTab,
    setSelectedJob,
  } = useDashboardStore();

  const {
    threads,
    threadsLoading,
    threadsError,
    loadThreads,
    setActiveThread,
  } = useMessagingStore();

  const [activeTab, setActiveTab] = useState("all");
  const [selectedNotificationId, setSelectedNotificationId] = useState(null);
  const [notificationSearch, setNotificationSearch] = useState("");
  const [chatTab, setChatTab] = useState("all");
  const [threadSearch, setThreadSearch] = useState("");
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [invitationStates, setInvitationStates] = useState({});

  useEffect(() => {
    fetchNotifications({ filter: "all", limit: 50, role }).catch(() => {});
    if (currentUserId && role !== "admin") {
      loadThreads(currentUserId);
    }
  }, [currentUserId, fetchNotifications, loadThreads, role]);

  const effectiveUnreadCount = getUnreadNotificationsCount(notifications, unreadCount);
  const unreadBadgeText = formatUnreadBadgeCount(effectiveUnreadCount);
  const bellAriaLabel = getNotificationBellAriaLabel(effectiveUnreadCount);

  const filteredNotifications = useMemo(() => {
    const query = notificationSearch.trim().toLowerCase();
    return (notifications || []).filter((item) => {
      if (activeTab === "unread" && item.isRead) return false;
      if (activeTab !== "all" && activeTab !== "unread" && item.category !== activeTab) {
        return false;
      }
      if (!query) return true;
      const haystack = `${item.title || ""} ${item.body || ""}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [activeTab, notificationSearch, notifications]);

  const selectedNotification =
    filteredNotifications.find((item) => String(item.id) === String(selectedNotificationId)) ||
    filteredNotifications[0] ||
    notifications[0] ||
    null;

  const uiThreads = useMemo(
    () =>
      (threads || []).map((thread, index) => {
        const participant = thread.participant ?? {};
        const sender = participant.fullName || participant.name || "Conversation";
        return {
          ...thread,
          sender,
          avatar: participant.avatarUrl || participant.avatar || null,
          preview: thread.lastMessage || "No messages yet",
          time: formatNotificationRelativeTime(thread.lastMessageAt || thread.updatedAt),
          unreadCount: Math.max(0, Number(thread.unreadCount || 0)),
          isIncomingRequest:
            thread.status === "request" &&
            String(thread.initiatorId || "") !== String(currentUserId || ""),
          palette: avatarPalette[index % avatarPalette.length],
        };
      }),
    [currentUserId, threads]
  );

  const filteredThreads = useMemo(() => {
    const query = threadSearch.trim().toLowerCase();
    return uiThreads.filter((thread) => {
      if (chatTab === "unread" && thread.unreadCount <= 0) return false;
      if (chatTab === "requests" && !thread.isIncomingRequest) return false;
      if (!query) return true;
      return `${thread.sender} ${thread.preview}`.toLowerCase().includes(query);
    });
  }, [chatTab, threadSearch, uiThreads]);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    if (role === "admin") navigate("/admin/dashboard");
    else if (role === "employer") navigate("/employer/dashboard");
    else navigate("/professional/dashboard");
  };

  const handleOpenMessagesPage = (threadId = null) => {
    if (role === "admin") return;
    const chatDashboardTab = role === "employer" ? "messages" : "chat";
    const dashboardPath =
      role === "employer" ? "/employer/dashboard" : "/professional/dashboard";
    if (threadId) {
      setActiveThread(threadId);
    }
    setDashboardTab(chatDashboardTab);
    navigate(dashboardPath, {
      state: {
        tab: chatDashboardTab,
        ...(threadId ? { threadId } : {}),
      },
    });
  };

  const handleNotificationRowClick = async (item) => {
    if (!item) return;
    setSelectedNotificationId(item.id);

    if (!item.isRead && item.id !== null && item.id !== undefined) {
      try {
        await markNotificationRead(item.id);
      } catch (err) {
        toast.error(
          err?.response?.data?.message || "Could not mark notification as read."
        );
      }
    }

    navigateToNotification(item, {
      role,
      navigate,
      locationPathname: "/notifications",
      setActiveTab: setDashboardTab,
      setPreviousTab,
      setSelectedJob,
      myJobs,
      setActiveThread,
      fallbackToNotificationsPage: false,
    });
  };

  const handleMarkAllRead = async () => {
    if (effectiveUnreadCount <= 0 || isMarkingAll) return;
    setIsMarkingAll(true);
    try {
      await markAllNotificationsRead();
      toast.success("All notifications marked as read.");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to mark all notifications as read."
      );
    } finally {
      setIsMarkingAll(false);
    }
  };

  const handleRespondInvitation = async (notificationItem, assignmentId, decision) => {
    setInvitationStates((prev) => ({
      ...prev,
      [assignmentId]: { loading: decision, resolvedStatus: null },
    }));

    try {
      if (decision === "accept") {
        await projectService.acceptInvitation(assignmentId);
      } else {
        await projectService.declineInvitation(assignmentId);
      }

      setInvitationStates((prev) => ({
        ...prev,
        [assignmentId]: {
          loading: null,
          resolvedStatus: decision === "accept" ? "accepted" : "declined",
        },
      }));

      if (!notificationItem.isRead && notificationItem.id !== null) {
        markNotificationRead(notificationItem.id).catch(() => {});
      }
      fetchMyJobs().catch(() => {});
      toast.success(
        decision === "accept"
          ? "Project invitation accepted."
          : "Project invitation declined."
      );
    } catch (err) {
      const status = err?.response?.status;
      if (status === 409) {
        setInvitationStates((prev) => ({
          ...prev,
          [assignmentId]: { loading: null, resolvedStatus: "already updated" },
        }));
      } else {
        setInvitationStates((prev) => ({
          ...prev,
          [assignmentId]: { loading: null, resolvedStatus: null },
        }));
      }
      toast.error(
        err?.response?.data?.message ||
          `Unable to ${decision} invitation. Please review the project status.`
      );
    }
  };

  const userName = user?.fullName || user?.full_name || user?.name || "User";
  const userAvatar = user?.avatar || user?.profileImage || user?.profile_image;
  const hasActiveFilters = activeTab !== "all" || Boolean(notificationSearch.trim());

  return (
    <div className="notifications-page min-h-screen bg-[#f3f4f7] text-[#1e232b]">
      <header className="border-b border-[#e8ebee] bg-[#f8f8f9] px-3 py-3 sm:px-5 sm:py-4 md:px-8">
        <div className="mx-auto flex min-w-0 max-w-[1360px] items-center gap-2 sm:gap-4">
          <button
            type="button"
            aria-label="Back"
            onClick={handleBack}
            className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border border-[#dfe4ea] bg-white text-[#303843] transition hover:bg-[#f3f8ff] cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <h1 className="min-w-0 flex-1 truncate text-[18px] sm:text-[22px] font-semibold tracking-[-0.02em] text-[#1d252d]">
            Notifications
          </h1>

          <div className="hidden min-w-[320px] lg:min-w-[420px] items-center rounded-full border border-[#e4e7eb] bg-white px-4 py-2.5 md:flex">
            <Search className="h-4 w-4 text-[#7a818b] shrink-0" />
            <input
              type="text"
              value={notificationSearch}
              onChange={(event) => setNotificationSearch(event.target.value)}
              placeholder="Search notifications..."
              aria-label="Search notifications"
              className="ml-3 w-full border-0 bg-transparent text-[14px] text-[#495260] placeholder:text-[#8b919b] focus:outline-none"
            />
            {notificationSearch && (
              <button
                type="button"
                aria-label="Clear notification search"
                onClick={() => setNotificationSearch("")}
                className="ml-2 text-[#7a818b] hover:text-[#303843] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            {role !== "admin" && (
              <button
                type="button"
                aria-label="Open messages"
                onClick={() => handleOpenMessagesPage()}
                className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-[#e4e7eb] bg-white text-[#3b4450] transition hover:bg-[#f4f9ff] cursor-pointer"
              >
                <MessageSquareText className="h-4 w-4" />
              </button>
            )}

            <div
              aria-label={bellAriaLabel}
              title={bellAriaLabel}
              className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-[#e4e7eb] bg-white text-[#3b4450]"
            >
              <NotificationIcon size={18} />
              {effectiveUnreadCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white"
                >
                  {unreadBadgeText}
                </span>
              )}
            </div>

            <div className="flex min-w-0 items-center gap-2 sm:gap-3 rounded-full border border-[#e4e7eb] bg-white px-1.5 sm:px-2 py-1">
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#f2d4ce] via-[#d7b7a0] to-[#7d8dae] text-[10px] font-bold text-white">
                <Avatar
                  name={userName}
                  avatar={userAvatar}
                  imageClassName="h-full w-full object-cover"
                  fallback={getInitials(userName)}
                />
              </div>
              <span className="mr-1 hidden max-w-36 truncate text-[15px] font-medium text-[#2c3138] sm:block">
                {userName}
              </span>
            </div>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="mt-3 flex items-center rounded-full border border-[#e4e7eb] bg-white px-3.5 py-2 md:hidden">
          <Search className="h-4 w-4 text-[#7a818b] shrink-0" />
          <input
            type="text"
            value={notificationSearch}
            onChange={(event) => setNotificationSearch(event.target.value)}
            placeholder="Search notifications..."
            aria-label="Search notifications"
            className="ml-2.5 w-full border-0 bg-transparent text-[13px] text-[#495260] placeholder:text-[#8b919b] focus:outline-none"
          />
          {notificationSearch && (
            <button
              type="button"
              aria-label="Clear notification search"
              onClick={() => setNotificationSearch("")}
              className="ml-2 text-[#7a818b] hover:text-[#303843]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1360px] px-3 py-5 sm:px-5 sm:py-8 md:px-8">
        <div className="mb-4 sm:mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex max-w-full items-center gap-2 overflow-x-auto pb-1">
            {tabDefinitions.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 sm:px-4 py-2 sm:py-2.5 text-[13px] sm:text-[14px] font-semibold transition cursor-pointer ${
                    isActive
                      ? "border-[#016EA6] bg-[#016EA6] text-white"
                      : "border-[#e3e5e8] bg-transparent text-[#5b6670] hover:bg-white"
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.key === "unread" && effectiveUnreadCount > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-[#016EA6]/10 text-[#016EA6]"
                      }`}
                    >
                      {unreadBadgeText}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={effectiveUnreadCount <= 0 || isMarkingAll}
            onClick={handleMarkAllRead}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#d6e4ee] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#016EA6] transition hover:bg-[#eff7fc] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            <CheckCheck className="h-4 w-4" />
            <span>{isMarkingAll ? "Marking..." : "Mark all as read"}</span>
          </button>
        </div>

        <div className="w-full min-w-0 overflow-hidden rounded-2xl sm:rounded-[28px] border border-[#e6e8eb] bg-[#f7f7f8]">
          <div className="grid min-h-0 grid-cols-1 xl:min-h-[720px] xl:grid-cols-[1.58fr_0.92fr]">
            <section className="min-w-0 border-b border-[#edf0f3] bg-[#f8f8f9] xl:border-b-0 xl:border-r">
              {notificationsError && (
                <div
                  role="alert"
                  className="m-3 sm:m-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                    <span className="font-medium break-words">
                      {notificationsError}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      fetchNotifications({ filter: "all", limit: 50, role }).catch(
                        () => {}
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-red-700 border border-red-200 hover:bg-red-100 transition cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Retry</span>
                  </button>
                </div>
              )}

              <div className="space-y-0">
                {notificationsLoading && notifications.length === 0 ? (
                  <div className="flex h-48 sm:h-64 items-center justify-center px-4 text-center text-[#6b7280]">
                    Loading notifications...
                  </div>
                ) : notificationsError && notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                    <AlertCircle className="h-10 w-10 text-red-500 mb-3" />
                    <h2 className="text-base font-semibold text-[#1f2430]">
                      Unable to load notifications
                    </h2>
                    <p className="mt-1 max-w-md text-sm text-[#6b7280]">
                      We couldn’t reach the notification service. Check your connection and try again.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        fetchNotifications({ filter: "all", limit: 50, role }).catch(
                          () => {}
                        )
                      }
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#016EA6] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#01507B] transition cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Try again</span>
                    </button>
                  </div>
                ) : filteredNotifications.length > 0 ? (
                  filteredNotifications.map((item) => {
                    const assignmentId = sanitizeResourceId(item.data?.assignmentId);
                    return (
                      <NotificationRow
                        key={item.id}
                        item={item}
                        role={role}
                        selected={String(selectedNotification?.id) === String(item.id)}
                        onClick={() => handleNotificationRowClick(item)}
                        invitationState={
                          assignmentId ? invitationStates[assignmentId] : null
                        }
                        onRespondInvitation={handleRespondInvitation}
                      />
                    );
                  })
                ) : (
                  <div className="py-8 px-4 text-center">
                    <EmptyState
                      icon={Bell}
                      title={
                        hasActiveFilters
                          ? "No matching notifications"
                          : "No notifications yet"
                      }
                      description={
                        hasActiveFilters
                          ? "No notifications match your selected category or search query."
                          : "You're all caught up! New updates regarding your jobs, proposals, payments, and account will appear here."
                      }
                      className="my-4 border-0 bg-transparent"
                      compact
                    />
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab("all");
                          setNotificationSearch("");
                        }}
                        className="mt-2 rounded-full bg-[#016EA6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#01507B] transition cursor-pointer"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                )}
              </div>
            </section>

            <aside className="min-w-0 bg-[#f4f5f6] p-2.5 sm:p-4">
              {role === "admin" ? (
                <div className="min-w-0 rounded-2xl sm:rounded-[26px] border border-[#e7eaee] bg-[#f8f8f8] p-4 sm:p-5">
                  <h2 className="text-sm font-semibold text-[#1f2430]">
                    Notification Details
                  </h2>
                  {selectedNotification ? (
                    <div className="mt-4 space-y-3">
                      <p className="text-base font-semibold text-[#111827]">
                        {selectedNotification.title}
                      </p>
                      <p className="text-sm leading-relaxed text-[#4b5563]">
                        {selectedNotification.body || "No additional details."}
                      </p>
                      {selectedNotification.createdAt && (
                        <p className="text-xs text-[#6d7681]">
                          {formatNotificationRelativeTime(selectedNotification.createdAt)}
                        </p>
                      )}
                      {getNotificationDestination(selectedNotification, role) && (
                        <button
                          type="button"
                          onClick={() => handleNotificationRowClick(selectedNotification)}
                          className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#016EA6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#01507B] transition cursor-pointer"
                        >
                          <span>
                            {getNotificationDestination(selectedNotification, role).label}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-[#6d7681]">
                      Select any notification to inspect its details and jump to the related admin queue.
                    </p>
                  )}
                </div>
              ) : (
                <div className="min-w-0 rounded-2xl sm:rounded-[26px] border border-[#e7eaee] bg-[#f8f8f8] p-3 sm:p-4">
                  <div className="mb-3 flex items-center justify-between px-1">
                    <h2 className="text-sm font-semibold text-[#1f2430]">
                      Conversations
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleOpenMessagesPage()}
                      className="text-xs font-semibold text-[#016EA6] hover:underline cursor-pointer"
                    >
                      Open chat
                    </button>
                  </div>

                  <div className="flex items-center gap-1 sm:gap-2 rounded-full bg-[#eef1f4] p-1">
                    {chatFilterTabs.map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setChatTab(tab.key)}
                        className={`min-w-0 flex-1 rounded-full px-2 sm:px-4 py-2 text-[12px] sm:text-[13px] transition cursor-pointer ${
                          chatTab === tab.key
                            ? "bg-[#016EA6] font-semibold text-white"
                            : "font-medium text-[#5f6975] hover:bg-white/60"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 rounded-full border border-[#e3e6eb] bg-[#f1f3f5] px-4 py-2.5 text-[#6d7681]">
                    <div className="flex items-center gap-3">
                      <Search className="h-4 w-4 text-[#6d7681] shrink-0" />
                      <input
                        type="text"
                        value={threadSearch}
                        onChange={(event) => setThreadSearch(event.target.value)}
                        placeholder="Search conversations..."
                        aria-label="Search conversations"
                        className="w-full border-0 bg-transparent text-[14px] text-[#495260] placeholder:text-[#8a929b] focus:outline-none"
                      />
                      {threadSearch && (
                        <button
                          type="button"
                          aria-label="Clear conversation search"
                          onClick={() => setThreadSearch("")}
                          className="text-[#6d7681] hover:text-[#2a3038] cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 sm:mt-4 space-y-0">
                    {threadsLoading && uiThreads.length === 0 ? (
                      <div className="py-10 text-center text-xs text-[#6d7681]">
                        Loading conversations...
                      </div>
                    ) : threadsError && uiThreads.length === 0 ? (
                      <div className="py-8 px-3 text-center">
                        <p className="text-xs font-medium text-red-600">
                          {threadsError}
                        </p>
                        <button
                          type="button"
                          onClick={() => currentUserId && loadThreads(currentUserId)}
                          className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white border border-gray-200 px-3.5 py-1.5 text-xs font-semibold text-[#016EA6] hover:bg-sky-50 cursor-pointer"
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>Retry</span>
                        </button>
                      </div>
                    ) : filteredThreads.length > 0 ? (
                      filteredThreads.map((chat, index) => (
                        <button
                          key={chat.id}
                          type="button"
                          onClick={() => handleOpenMessagesPage(chat.id)}
                          className={`flex w-full items-center gap-3 border-b border-[#edf0f2] px-2 py-3.5 text-left transition hover:bg-white rounded-xl cursor-pointer ${
                            index === 0 ? "pt-2.5" : ""
                          }`}
                        >
                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br ${chat.palette} text-[10px] font-bold text-white`}
                          >
                            {chat.avatar ? (
                              <img
                                src={chat.avatar}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              getInitials(chat.sender)
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="truncate text-[15px] font-medium text-[#2a3038]">
                                {chat.sender}
                              </p>
                              <span className="shrink-0 text-[11px] text-[#818892]">
                                {chat.time}
                              </span>
                            </div>
                            <div className="mt-1 flex items-center justify-between gap-3">
                              <p className="line-clamp-2 text-[13px] leading-5 text-[#4e5865]">
                                {chat.preview}
                              </p>
                              {chat.unreadCount > 0 && (
                                <span className="inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[#016EA6] px-1.5 text-[10px] font-bold text-white">
                                  {formatUnreadBadgeCount(chat.unreadCount)}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      ))
                    ) : (
                      <EmptyState
                        icon={MessageSquare}
                        title={
                          chatTab !== "all" || threadSearch.trim()
                            ? "No matching conversations"
                            : "No conversations yet"
                        }
                        description={
                          chatTab !== "all" || threadSearch.trim()
                            ? "Try switching conversation tabs or clearing your search."
                            : "Direct messages with clients or professionals will appear here."
                        }
                        className="my-4 border-0 bg-transparent"
                        compact
                      />
                    )}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
};

export default NotificationsPage;
