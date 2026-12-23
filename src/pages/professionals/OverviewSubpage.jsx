import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiCheckCircle, FiClock, FiMail, FiStar } from "react-icons/fi";
import { useDashboardStore } from "../../store/dashboardStore";
import { useMessagingStore } from "../../store/messagingStore";
import { navigateToNotification } from "../../utils/notificationNavigation";
import { formatStatusLabel } from "../../utils/status";
import WelcomeHeader from "../../components/common/WelcomeHeader";
import DashboardStats from "../../components/common/DashboardStats";
import MoneyBag02Icon from "../../components/icons/MoneyBag02Icon";
import { formatCurrency } from "../../utils/formatCurrency";
import { useAuthStore } from "../../store/authStore";
import ProfileCompletionBanner from "../../components/professional/ProfileCompletionBanner";
import { useExport } from "../../hooks/useExport";
import OverviewWidgets from "./components/OverviewWidgets";
import { getAssignmentStatus, partitionProfessionalJobs } from "../../utils/invitationHelpers";

const OverviewSubpage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [jobSearch, setJobSearch] = useState("");
  const [messageFilter, setMessageFilter] = useState("unread");
  const [notificationFilter, setNotificationFilter] = useState("all");
  const [performancePeriod, setPerformancePeriod] = useState("this_week");
  const {
    metrics,
    myJobs,
    notifications,
    markNotificationRead,
    setActiveTab,
    setPreviousTab,
    setSelectedJob,
  } = useDashboardStore();
  const { threads = [], setActiveThread } = useMessagingStore();
  const { exportData } = useExport();

  const defaultTrend = { direction: "neutral", percentage: 0, period: "this week" };
  const stats = [
    { id: "earnings", title: "Earnings", value: formatCurrency(metrics?.earningsTotal ?? 0), icon: MoneyBag02Icon, iconColor: "text-blue-500", iconBg: "bg-blue-50", trend: metrics?.trends?.earnings || defaultTrend },
    { id: "upcoming-jobs", title: "Upcoming jobs", value: String(metrics?.upcomingJobsCount ?? 0), icon: FiClock, iconColor: "text-orange-500", iconBg: "bg-orange-50", trend: metrics?.trends?.upcomingJobs || defaultTrend },
    { id: "completed-jobs", title: "Completed jobs", value: String(metrics?.completedJobsCount ?? 0), icon: FiCheckCircle, iconColor: "text-green-500", iconBg: "bg-green-50", trend: metrics?.trends?.completedJobs || defaultTrend },
    { id: "performance", title: "Performance", value: `${metrics?.performancePercentage ?? 0}%`, icon: FiStar, iconColor: "text-amber-500", iconBg: "bg-amber-50", trend: metrics?.trends?.performance || defaultTrend },
  ];
  const { pendingInvitations, contractedJobs } = useMemo(
    () => partitionProfessionalJobs(myJobs),
    [myJobs]
  );
  const pendingInvitationsCount = Math.max(
    pendingInvitations.length,
    Number(metrics?.pendingInvitationsCount ?? 0)
  );
  const jobsWithAssignmentStatus = contractedJobs.map((job) => ({
    ...job,
    status: getAssignmentStatus(job) || job.status || "Active",
  }));
  const allActiveJobs = jobsWithAssignmentStatus.filter((job) => {
    const status = String(job.status).toLowerCase();
    return status === "active" || status === "in progress" || status === "in_progress";
  });
  const activeJobs = allActiveJobs.filter((job) => {
    if (!jobSearch) return true;
    const query = jobSearch.toLowerCase();
    const title = (job.title || job.jobTitle || "").toLowerCase();
    const client = (job.client?.fullName || job.client?.name || job.client || job.employerName || "").toLowerCase();
    const category = (job.category?.name || job.category || "").toLowerCase();
    return title.includes(query) || client.includes(query) || category.includes(query);
  });
  const threadMessages = useMemo(
    () =>
      threads.map((thread) => ({
        id: thread.id,
        threadId: thread.id,
        sender: thread.participant?.fullName || "Conversation",
        avatar: thread.participant?.avatarUrl || thread.participant?.avatar || null,
        text: thread.lastMessage || "No messages yet",
        unread: Number(thread.unreadCount || 0) > 0,
      })),
    [threads]
  );
  const filteredMessages = threadMessages.filter(
    (message) => messageFilter !== "unread" || Boolean(message.unread)
  );
  const filteredNotifications = (notifications || []).filter(
    (item) => notificationFilter !== "unread" || Boolean(item.unread ?? !item.isRead)
  );

  const handleOpenChat = (msg) => {
    if (msg?.threadId) {
      setActiveThread(msg.threadId);
    }
    setActiveTab("chat");
  };

  const handleNotificationClick = (notif) => {
    if (notif && !notif.isRead && notif.id !== null && notif.id !== undefined) {
      markNotificationRead(notif.id).catch(() => {});
    }
    navigateToNotification(notif, {
      role: user?.role || "professional",
      navigate,
      locationPathname: "/professional/dashboard",
      setActiveTab,
      setPreviousTab,
      currentTab: "overview",
      setSelectedJob,
      myJobs,
      setActiveThread,
      fallbackToNotificationsPage: true,
    });
  };
  const formatJobsForExport = (jobs) => jobs.map((job) => ({
    "Order ID": job.orderId || job.order_id || (job.id ? `ORD-${job.id}` : "—"),
    "Job Title": job.title || job.jobTitle || "Untitled Job",
    Category: job.skill?.name || job.category?.name || job.category || job.skill?.category || "General",
    Client: job.client?.fullName || job.client?.name || job.client || job.employerName || "Direct Client",
    Status: formatStatusLabel(job.status || "Active"),
    Payment: formatStatusLabel(job.paymentStatus || job.payment_status || "Pending"),
  }));
  const handleExport = (type) => exportData({
    type, data: activeJobs, formatter: formatJobsForExport, filename: "active-jobs",
    sheetName: "Active Jobs", pdfTitle: "Active Jobs Report",
  });

  return (
    <div className="space-y-8 animate-fade-in">
      <WelcomeHeader />
      <ProfileCompletionBanner user={user} onNavigateToProfile={() => setActiveTab("profile")} />
      {pendingInvitationsCount > 0 && (
        <div
          role="region"
          aria-label="Pending project invitations"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-indigo-100 bg-indigo-50/70 px-5 py-4"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-xs">
              <FiMail className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-gray-900">
                You have {pendingInvitationsCount} pending project{" "}
                {pendingInvitationsCount === 1 ? "invitation" : "invitations"}
              </p>
              <p className="text-xs text-gray-600">
                Review the scope and budget, then accept or decline directly from My Jobs.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {pendingInvitations.length === 1 && (
              <button
                type="button"
                onClick={() => {
                  setPreviousTab("overview");
                  setSelectedJob(pendingInvitations[0]);
                  setActiveTab("project-details");
                }}
                className="rounded-full bg-[#016EA6] hover:bg-[#01507B] px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
              >
                Review Invitation
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab("my-jobs")}
              className="rounded-full border border-indigo-200 bg-white hover:bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-700 transition cursor-pointer"
            >
              View in My Jobs
            </button>
          </div>
        </div>
      )}
      <DashboardStats stats={stats} />
      <OverviewWidgets
        activeJobs={activeJobs}
        allActiveJobs={allActiveJobs}
        jobSearch={jobSearch}
        onJobSearchChange={setJobSearch}
        onClearJobSearch={() => setJobSearch("")}
        onExport={handleExport}
        onViewMyJobs={() => setActiveTab("my-jobs")}
        onFindJobs={() => setActiveTab("browse-jobs")}
        messages={filteredMessages}
        messageFilter={messageFilter}
        onMessageFilterChange={setMessageFilter}
        onOpenChat={handleOpenChat}
        notifications={filteredNotifications}
        notificationFilter={notificationFilter}
        onNotificationFilterChange={setNotificationFilter}
        onNotificationClick={handleNotificationClick}
        performancePeriod={performancePeriod}
        onPerformancePeriodChange={setPerformancePeriod}
        metrics={metrics}
      />
    </div>
  );
};

export default OverviewSubpage;
