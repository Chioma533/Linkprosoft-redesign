import { useState } from "react";
import { FiCheckCircle, FiClock, FiStar } from "react-icons/fi";
import { useDashboardStore } from "../../store/dashboardStore";
import WelcomeHeader from "../../components/common/WelcomeHeader";
import DashboardStats from "../../components/common/DashboardStats";
import MoneyBag02Icon from "../../components/icons/MoneyBag02Icon";
import { formatCurrency } from "../../utils/formatCurrency";
import { useAuthStore } from "../../store/authStore";
import ProfileCompletionBanner from "../../components/professional/ProfileCompletionBanner";
import { useExport } from "../../hooks/useExport";
import OverviewWidgets from "./components/OverviewWidgets";

const OverviewSubpage = () => {
  const { user } = useAuthStore();
  const [jobSearch, setJobSearch] = useState("");
  const [messageFilter, setMessageFilter] = useState("unread");
  const [notificationFilter, setNotificationFilter] = useState("all");
  const [performancePeriod, setPerformancePeriod] = useState("this_week");
  const { metrics, myJobs, messages, notifications, setActiveTab } = useDashboardStore();
  const { exportData } = useExport();

  const stats = [
    { id: "earnings", title: "Earnings", value: formatCurrency(metrics?.earningsTotal ?? 0), icon: MoneyBag02Icon, iconColor: "text-blue-500", iconBg: "bg-blue-50" },
    { id: "upcoming-jobs", title: "Upcoming jobs", value: String(metrics?.upcomingJobsCount ?? 0), icon: FiClock, iconColor: "text-orange-500", iconBg: "bg-orange-50" },
    { id: "completed-jobs", title: "Completed jobs", value: String(metrics?.completedJobsCount ?? 0), icon: FiCheckCircle, iconColor: "text-green-500", iconBg: "bg-green-50" },
    { id: "performance", title: "Performance", value: `${metrics?.performancePercentage ?? 0}%`, icon: FiStar, iconColor: "text-amber-500", iconBg: "bg-amber-50" },
  ];
  const allActiveJobs = (myJobs || []).filter((job) => (job.status || "Active").toLowerCase() === "active" || (job.status || "").toLowerCase() === "in progress");
  const activeJobs = allActiveJobs.filter((job) => {
    if (!jobSearch) return true;
    const query = jobSearch.toLowerCase();
    const title = (job.title || job.jobTitle || "").toLowerCase();
    const client = (job.client?.fullName || job.client?.name || job.client || job.employerName || "").toLowerCase();
    const category = (job.category?.name || job.category || "").toLowerCase();
    return title.includes(query) || client.includes(query) || category.includes(query);
  });
  const filteredMessages = (messages || []).filter((message) => messageFilter !== "unread" || Boolean(message.unread));
  const filteredNotifications = (notifications || []).filter((item) => notificationFilter !== "unread" || Boolean(item.unread ?? !item.is_read));
  const formatJobsForExport = (jobs) => jobs.map((job) => ({
    "Order ID": job.orderId || job.order_id || (job.id ? `ORD-${job.id}` : "—"),
    "Job Title": job.title || job.jobTitle || "Untitled Job",
    Category: job.skill?.name || job.category?.name || job.category || job.skill?.category || "General",
    Client: job.client?.fullName || job.client?.name || job.client || job.employerName || "Direct Client",
    Status: job.status || "Active",
    Payment: job.paymentStatus || job.payment_status || "Pending",
  }));
  const handleExport = (type) => exportData({
    type, data: activeJobs, formatter: formatJobsForExport, filename: "active-jobs",
    sheetName: "Active Jobs", pdfTitle: "Active Jobs Report",
  });

  return (
    <div className="space-y-8 animate-fade-in">
      <WelcomeHeader />
      <ProfileCompletionBanner user={user} onNavigateToProfile={() => setActiveTab("profile")} />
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
        onOpenChat={() => setActiveTab("chat")}
        notifications={filteredNotifications}
        notificationFilter={notificationFilter}
        onNotificationFilterChange={setNotificationFilter}
        performancePeriod={performancePeriod}
        onPerformancePeriodChange={setPerformancePeriod}
        metrics={metrics}
      />
    </div>
  );
};

export default OverviewSubpage;
