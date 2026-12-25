import ApplicationIcon from "../../components/icons/ApplicationIcon.jsx";
import { useMemo, useState } from "react";
import { FiCheckCircle, FiClock, FiXCircle } from "react-icons/fi";
import { useDashboardStore } from "../../store/dashboardStore";
import WelcomeHeader from "../../components/common/WelcomeHeader";
import DashboardStats from "../../components/common/DashboardStats";
import { PAGINATION } from "../../constants/pagination";
import { usePagination } from "../../hooks/usePagination";
import ApplicationsList from "./components/ApplicationsList";
import ApplicationDetailsModal from "./components/ApplicationDetailsModal";

const getStatusStyle = (status) => {
  switch ((status || "").toLowerCase()) {
    case "under review":
    case "pending":
    case "submitted": return "bg-orange-50 text-orange-500";
    case "accepted":
    case "hired":
    case "approved": return "bg-emerald-50 text-emerald-600";
    case "rejected":
    case "declined": return "bg-red-50 text-red-500";
    default: return "bg-gray-50 text-gray-500";
  }
};

const ApplicationsSubpage = () => {
  const { applications = [], setActiveTab } = useDashboardStore();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedAppModal, setSelectedAppModal] = useState(null);

  const normalizedApplications = useMemo(() => applications.map((app, idx) => ({
    ...app,
    id: app.id || app._id || idx + 1,
    jobId: app.jobId || app.job_id || app.job?.id || `JOB-${idx + 1}`,
    title: app.job?.title || app.title || app.jobTitle || "Submitted Application",
    client: app.job?.client?.fullName || app.client?.fullName || app.client?.name || app.client || app.employerName || "Direct Buyer",
    category: app.job?.skill?.name || app.job?.category?.name || app.job?.category || app.job?.skill?.category || app.category || "General Service",
    appliedOn: app.appliedOn || (app.createdAt ? new Date(app.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "Recently"),
    status: app.status || "Under review",
    lastUpdate: app.lastUpdate || (app.updatedAt ? new Date(app.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "Recently"),
    budget: Number(app.bidAmount || app.proposedBudget || app.budget || 0),
    coverLetter: app.coverLetter || app.proposal || "No cover letter provided.",
  })), [applications]);

  const stats = useMemo(() => {
    const count = (statuses) => normalizedApplications.filter((app) => statuses.includes(app.status.toLowerCase())).length;
    return [
      { id: "application-sent", title: "Applications Sent", value: String(normalizedApplications.length), icon: ApplicationIcon, iconColor: "text-blue-500", iconBg: "bg-blue-50" },
      { id: "under-review", title: "Under Review", value: String(count(["under review", "pending", "submitted"])), icon: FiClock, iconColor: "text-orange-500", iconBg: "bg-orange-50" },
      { id: "accepted", title: "Accepted / Hired", value: String(count(["accepted", "hired", "approved"])), icon: FiCheckCircle, iconColor: "text-emerald-500", iconBg: "bg-emerald-50" },
      { id: "rejected", title: "Declined", value: String(count(["rejected", "declined"])), icon: FiXCircle, iconColor: "text-red-500", iconBg: "bg-red-50" },
    ];
  }, [normalizedApplications]);

  const filteredApps = useMemo(() => normalizedApplications.filter((app) => {
    const query = search.toLowerCase();
    const matchesSearch = !search || [app.title, app.client, app.category].some((value) => value.toLowerCase().includes(query));
    const matchesCategory = !categoryFilter || app.category.toLowerCase() === categoryFilter.toLowerCase();
    const matchesStatus = !statusFilter || app.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesCategory && matchesStatus;
  }), [normalizedApplications, search, categoryFilter, statusFilter]);
  const { pagination, currentItems, handlePageChange } = usePagination(filteredApps, PAGINATION.BROWSE_JOBS);

  return (
    <div className="space-y-8 animate-fade-in">
      <WelcomeHeader />
      <DashboardStats stats={stats} />
      <ApplicationsList applications={normalizedApplications} currentItems={currentItems} pagination={pagination} onPageChange={handlePageChange} search={search} onSearchChange={setSearch} categoryFilter={categoryFilter} onCategoryChange={setCategoryFilter} statusFilter={statusFilter} onStatusChange={setStatusFilter} onView={setSelectedAppModal} onBrowseJobs={() => setActiveTab("browse-jobs")} onResetFilters={() => { setSearch(""); setCategoryFilter(""); setStatusFilter(""); }} getStatusStyle={getStatusStyle} />
      <ApplicationDetailsModal application={selectedAppModal} onClose={() => setSelectedAppModal(null)} getStatusStyle={getStatusStyle} />
    </div>
  );
};

export default ApplicationsSubpage;
