import CaseIcon from "../../components/icons/CaseIcon.jsx";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  FiSearch,
  FiFilter,
  FiChevronRight,
  FiCheckCircle,
  FiChevronDown,
  FiArrowRight,
  FiMail,
  FiMapPin,
} from "react-icons/fi";
import { toast } from "react-hot-toast";
import MobileJobCard from "../../components/ui/MobileJobCard";
import { useDashboardStore } from "../../store/dashboardStore";
import WelcomeHeader from "../../components/common/WelcomeHeader";
import { formatCurrency } from "../../utils/formatCurrency";
import DashboardStats from "../../components/common/DashboardStats";
import { useJobFilter } from "../../hooks/useJobFilter";
import Pagination from "../../components/common/Pagination";
import { PAGINATION } from "../../constants/pagination";
import { usePagination } from "../../hooks/usePagination";
import SearchInput from "../../components/filters/SearchInput";
import FilterSelect from "../../components/filters/FilterSelect";
import { categoryOptions, statusOptions } from "../../constants/filterOptions";
import MoneyBag02Icon from "../../components/icons/MoneyBag02Icon";
import { getAssignmentId, partitionProfessionalJobs } from "../../utils/invitationHelpers";
import { formatStatusLabel } from "../../utils/status";

const MyJobsSubpage = () => {
  const {
    myJobs = [],
    metrics,
    setSelectedJob,
    setPreviousTab,
    setActiveTab,
    globalSearchQuery,
    respondToInvitation,
  } = useDashboardStore();
  const [respondingState, setRespondingState] = useState({ id: null, decision: null });

  const stats = [
    {
      id: "active-jobs",
      title: "Active Jobs",
      value: String(metrics?.activeJobsCount ?? 0),
      icon: CaseIcon,
      iconColor: "text-blue-500",
      iconBg: "bg-blue-50",
    },
    {
      id: "upcoming-jobs",
      title: "Upcoming Jobs",
      value: String(metrics?.upcomingJobsCount ?? 0),
      icon: CaseIcon,
      iconColor: "text-orange-500",
      iconBg: "bg-orange-50",
    },
    {
      id: "completed-jobs",
      title: "Completed Jobs",
      value: String(metrics?.completedJobsCount ?? 0),
      icon: FiCheckCircle,
      iconColor: "text-green-500",
      iconBg: "bg-green-50",
    },
    {
      id: "earnings",
      title: "Total Earnings",
      value: formatCurrency(metrics?.earningsTotal ?? 0),
      icon: MoneyBag02Icon,
      iconColor: "text-blue-500",
      iconBg: "bg-blue-50",
    },
  ];

  const { pendingInvitations, contractedJobs } = useMemo(
    () => partitionProfessionalJobs(myJobs),
    [myJobs]
  );

  const normalizeJobItem = useCallback((job, idx) => ({
    ...job,
    id: job.id || idx + 1,
    assignmentId: getAssignmentId(job),
    orderId: job.orderId || job.order_id || (job.id ? `ORD-${String(job.id).slice(0, 6)}` : `ORD-${idx + 1}`),
    title: job.title || job.jobTitle || "Contracted Assignment",
    category: job.skill?.name || job.category?.name || job.category || job.skill?.category || "General Service",
    client: job.client?.fullName || job.client?.name || job.client || job.employerName || "Direct Client",
    budget: Number(job.assignment?.acceptedBudget ?? job.budget ?? job.totalAmount ?? job.agreedAmount ?? 0),
    status: job.assignmentStatus || job.assignment?.status || job.status || "Active",
    schedule: job.schedule || job.datePosted || job.createdAt || "In Progress",
  }), []);

  const normalizedInvitations = useMemo(
    () => pendingInvitations.map(normalizeJobItem),
    [pendingInvitations, normalizeJobItem],
  );
  const normalizedJobs = useMemo(
    () => contractedJobs.map(normalizeJobItem),
    [contractedJobs, normalizeJobItem],
  );

  const handleInvitationResponse = async (job, decision) => {
    const assignmentId = getAssignmentId(job);
    if (!assignmentId || respondingState.id) return;
    setRespondingState({ id: assignmentId, decision });
    try {
      await respondToInvitation(assignmentId, decision);
      toast.success(
        decision === "accept"
          ? "Project invitation accepted."
          : "Project invitation declined."
      );
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          `Unable to ${decision} this invitation. Please try again.`
      );
    } finally {
      setRespondingState({ id: null, decision: null });
    }
  };

  const {
    search,
    setSearch,
    categoryFilter,
    setCategoryFilter,
    statusFilter,
    setStatusFilter,
    filteredJobs,
  } = useJobFilter(normalizedJobs);

  useEffect(() => {
    if (globalSearchQuery) {
      setSearch(globalSearchQuery);
    }
  }, [globalSearchQuery, setSearch]);

  const getStatusStyle = (status) => {
    switch ((status || "").toLowerCase()) {
      case "invited":
        return "bg-indigo-50 text-indigo-600";
      case "active":
      case "in progress":
      case "in_progress":
        return "bg-sky-50 text-sky-500";
      case "pending":
      case "accepted":
      case "under review":
        return "bg-orange-50 text-orange-500";
      case "completed":
        return "bg-emerald-50 text-emerald-600";
      case "cancelled":
      case "rejected":
        return "bg-red-50 text-red-500";
      default:
        return "bg-gray-50 text-gray-500";
    }
  };

  const { pagination, currentItems, handlePageChange } = usePagination(
    filteredJobs,
    PAGINATION.BROWSE_JOBS,
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <WelcomeHeader />
      <DashboardStats stats={stats} />

      {normalizedInvitations.length > 0 && (
        <section
          aria-label="Pending project invitations"
          className="bg-white p-5 sm:p-6 rounded-3xl border border-indigo-100 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <FiMail className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-gray-900">
                  Pending Invitations
                </h3>
                <p className="text-xs text-gray-500">
                  Review and respond to direct job invitations from employers.
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-600">
              {normalizedInvitations.length}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {normalizedInvitations.map((invite) => {
              const isBusy = respondingState.id === invite.assignmentId;
              return (
                <article
                  key={invite.assignmentId || invite.id}
                  className="rounded-2xl border border-gray-100 bg-slate-50/70 p-4 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-bold text-gray-900 line-clamp-1">
                        {invite.title}
                      </h4>
                      <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-600 uppercase tracking-wide">
                        Invited
                      </span>
                    </div>
                    <p className="text-xs text-gray-600">
                      From <span className="font-semibold text-gray-800">{invite.client}</span>
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <FiMapPin className="h-3.5 w-3.5 text-[#016EA6]" />
                        {invite.location || "Remote"}
                      </span>
                      <span className="font-bold text-gray-900">
                        {formatCurrency(invite.budget)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={Boolean(respondingState.id)}
                      onClick={() => handleInvitationResponse(invite, "accept")}
                      className="flex-1 min-w-[96px] rounded-full bg-[#016EA6] hover:bg-[#01507B] px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer disabled:opacity-50"
                    >
                      {isBusy && respondingState.decision === "accept" ? "Accepting…" : "Accept"}
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(respondingState.id)}
                      onClick={() => handleInvitationResponse(invite, "decline")}
                      className="flex-1 min-w-[96px] rounded-full bg-red-50 hover:bg-red-100 px-3.5 py-2 text-xs font-bold text-red-600 transition cursor-pointer disabled:opacity-50"
                    >
                      {isBusy && respondingState.decision === "decline" ? "Declining…" : "Decline"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPreviousTab("my-jobs");
                        setSelectedJob(invite);
                        setActiveTab("project-details");
                      }}
                      className="rounded-full border border-gray-200 bg-white hover:bg-gray-50 px-3.5 py-2 text-xs font-semibold text-gray-700 transition cursor-pointer"
                    >
                      Details
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Main Table Wrapper */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100/50 shadow-sm flex flex-col justify-between">
        <div>
          {/* Header and Filter Row */}
          <div className="flex items-center justify-between mb-6 gap-3">
            <div className="flex items-center gap-2.5">
              <h3 className="md:text-base text-sm whitespace-nowrap font-bold text-gray-900">
                All Contracted Jobs
              </h3>
              {normalizedJobs.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-[#016EA6]">
                  {normalizedJobs.length}
                </span>
              )}
            </div>

            {/* Desktop Filters */}
            <div className="hidden lg:flex flex-wrap items-center gap-3 w-full lg:w-auto">
              <SearchInput
                placeholder="Search by job or client..."
                value={search}
                onChange={setSearch}
                debounce={300}
                className="w-37.5 sm:w-80 pr-4 py-2.5 rounded-full text-xs outline-none focus:border-[#016EA6] focus:bg-white transition-all duration-200"
              />

              <FilterSelect
                value={categoryFilter}
                icon={FiChevronDown}
                onChange={setCategoryFilter}
                options={categoryOptions}
                className="w-full sm:w-auto pr-4 py-2.5 rounded-full text-xs outline-none cursor-pointer text-gray-500 font-semibold"
              />

              <FilterSelect
                value={statusFilter}
                icon={FiChevronDown}
                onChange={setStatusFilter}
                options={statusOptions}
                className="w-full sm:w-auto pr-4 py-2.5 rounded-full text-xs outline-none cursor-pointer text-gray-500 font-semibold"
              />
            </div>

            {/* Mobile Search input */}
            <div className="relative lg:hidden max-w-32.5 sm:max-w-xs">
              <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3" />
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-7 pr-3 py-1.5 bg-gray-50 border border-gray-100 rounded-full text-[10px] outline-none focus:border-[#016EA6] focus:bg-white transition-all font-medium text-gray-800"
              />
            </div>
          </div>

          {/* Desktop Job List Table / Empty State */}
          {currentItems.length > 0 ? (
            <>
              <div className="overflow-x-auto hidden md:block">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-gray-50 text-gray-400 font-semibold">
                      <th className="pb-3 font-semibold">Job Title</th>
                      <th className="pb-3 font-semibold">Client</th>
                      <th className="pb-3 font-semibold">Category</th>
                      <th className="pb-3 font-semibold">Schedule</th>
                      <th className="pb-3 font-semibold">Budget</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {currentItems.map((job) => (
                      <tr
                        key={job.id}
                        className="hover:bg-gray-50/30 transition-colors"
                      >
                        <td className="py-4 font-bold text-gray-800">
                          {job.title}
                        </td>
                        <td className="py-4 font-semibold text-gray-800">
                          {job.client}
                        </td>
                        <td className="py-4 font-medium text-gray-400">
                          {job.category}
                        </td>
                        <td className="py-4 font-semibold text-gray-500">
                          {job.schedule}
                        </td>
                        <td className="py-4 font-bold text-gray-800">
                          {formatCurrency(job.budget)}
                        </td>
                        <td className="py-4">
                          <span
                            className={`px-2.5 py-1 rounded-lg font-bold text-[10px] ${getStatusStyle(job.status)}`}
                          >
                            {formatStatusLabel(job.status)}
                          </span>
                        </td>
                        <td className="py-4 text-right">
                          <button
                            onClick={() => {
                              setSelectedJob(job);
                              setPreviousTab("my-jobs");
                              setActiveTab("project-details");
                            }}
                            className="text-[#016EA6] hover:text-[#061EA6] font-bold transition-colors inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>View</span>
                            <FiChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List View */}
              <div className="md:hidden space-y-4">
                {currentItems.map((job) => (
                  <MobileJobCard
                    key={job.id}
                    job={job}
                    onViewDetails={() => {
                      setSelectedJob(job);
                      setPreviousTab("my-jobs");
                      setActiveTab("project-details");
                    }}
                  />
                ))}
              </div>
            </>
          ) : (
            /* Modern Empty State */
            <div className="professional-dashboard-empty-state py-14 px-4 rounded-2xl bg-gradient-to-b from-gray-50/60 to-white border border-dashed border-gray-200 flex flex-col items-center justify-center text-center">
              <div className="text-[#016EA6] mb-3 flex items-center justify-center">
                <CaseIcon className="w-8 h-8 stroke-[2]" />
              </div>
              <h4 className="text-sm font-bold text-gray-900 mb-1">No Contracted Jobs Found</h4>
              <p className="text-xs text-gray-400 font-medium max-w-sm mb-5 leading-relaxed">
                {search || categoryFilter || statusFilter
                  ? "No jobs match your current filter criteria. Try clearing some filters."
                  : "You do not have any active or contracted jobs yet. Explore open job listings and submit proposals to get hired."}
              </p>
              <div className="flex items-center gap-3">
                {search || categoryFilter || statusFilter ? (
                  <button
                    onClick={() => {
                      setSearch("");
                      setCategoryFilter("");
                      setStatusFilter("");
                    }}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-xs font-bold transition-all cursor-pointer"
                  >
                    Reset Filters
                  </button>
                ) : (
                  <button
                    onClick={() => setActiveTab("browse-jobs")}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#016EA6] hover:bg-[#061EA6] text-white rounded-full text-xs font-bold transition-all shadow-sm cursor-pointer active:scale-95"
                  >
                    <span>Browse Open Jobs</span>
                    <FiArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {currentItems.length > 0 && (
        <div>
          <Pagination
            pagination={pagination}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
};

export default MyJobsSubpage;

