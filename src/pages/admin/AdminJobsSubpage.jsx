import CaseIcon from "../../components/icons/CaseIcon.jsx";
import { useState } from "react";
import { ArrowUpRight, CheckCircle2, PauseCircle, Users } from "lucide-react";
import JobDetailModal from "./components/JobDetailModal";
import AdminJobsTable from "./components/AdminJobsTable";
import { useAdminJobsData } from "./hooks/useAdminJobsData";

const formatNumber = (value) => {
  if (value === undefined || value === null) return null;
  return typeof value === "number" ? value.toLocaleString() : value;
};

const formatTrend = (trend) => {
  if (trend === undefined || trend === null) return "";
  if (typeof trend === "number") return `${trend >= 0 ? "+" : ""}${trend}% this week`;
  return trend;
};

const AdminJobsSubpage = () => {
  const { isLoading, metrics, jobs } = useAdminJobsData();
  const [selectedJob, setSelectedJob] = useState(null);
  const cards = [
    { id: "total-jobs", title: "Total Jobs", value: metrics?.totalJobs?.value ?? metrics?.totalJobs, trend: metrics?.totalJobs?.growthPercentage ?? metrics?.totalJobsTrend, icon: Users, iconColor: "text-[#016EA6]" },
    { id: "active-jobs", title: "Active Jobs", value: metrics?.activeJobs?.value ?? metrics?.activeJobs ?? metrics?.inProgress, trend: metrics?.activeJobs?.growthPercentage ?? metrics?.activeJobsTrend, icon: CaseIcon, iconColor: "text-[#016EA6]" },
    { id: "completed-jobs", title: "Completed Jobs", value: metrics?.completedJobs?.value ?? metrics?.completedJobs ?? metrics?.completed, trend: metrics?.completedJobs?.growthPercentage ?? metrics?.completedJobsTrend, icon: CheckCircle2, iconColor: "text-[#016EA6]" },
    { id: "disputed-jobs", title: "Disputed", value: metrics?.disputedJobs?.value ?? metrics?.disputedJobs ?? metrics?.disputed, trend: metrics?.disputedJobs?.growthPercentage ?? metrics?.disputedJobsTrend, icon: PauseCircle, iconColor: "text-rose-500", iconBg: "bg-rose-50" },
  ];

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto pb-12">
      <div>
        <h1 className="text-2xl sm:text-[28px] font-extrabold text-gray-900 tracking-tight">Good Morning Admin</h1>
        <p className="text-xs sm:text-sm text-gray-400 font-medium mt-1">Review identity documents, certifications, and portfolios before approving professionals to join the marketplace.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          const value = formatNumber(card.value) || (isLoading ? "..." : "0");
          return (
            <div key={card.id} className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 flex flex-col justify-between border-none shadow-xs">
              <div className="flex items-center justify-between gap-2"><span className="text-xs sm:text-[13px] font-medium text-gray-500 tracking-tight">{card.title}</span><div className={`p-1.5 rounded-full ${card.iconBg || ""}`}><Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${card.iconColor} stroke-[1.8]`} /></div></div>
              <div className="mt-3 mb-2"><span className="text-2xl sm:text-[28px] font-bold text-gray-900 tracking-tight block leading-none">{value}</span></div>
              <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-emerald-500"><ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" /><span>{formatTrend(card.trend)}</span></div>
            </div>
          );
        })}
      </div>
      <AdminJobsTable jobs={jobs} isLoading={isLoading} onSelectJob={setSelectedJob} />
      {selectedJob && <JobDetailModal job={selectedJob} onClose={() => setSelectedJob(null)} />}
    </div>
  );
};

export default AdminJobsSubpage;
