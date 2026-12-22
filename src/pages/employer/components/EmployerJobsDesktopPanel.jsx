import CaseIcon from "../../../components/icons/CaseIcon.jsx";
import {
  FiCheckCircle,
  FiClock,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiXCircle,
} from "react-icons/fi";
import StatsCard from "../../../components/ui/StatsCard";
import VerificationBadge from "../../../components/common/VerificationBadge";
import { formatEmployerJobCurrency, getEmployerJobStatusStyle } from "../../../utils/employerJobFormatting";
import { formatStatusLabel } from "../../../utils/status";

const EmployerJobsDesktopPanel = ({
  greeting,
  userName,
  verificationUser,
  onPostJob,
  totalAllJobs,
  upcomingJobsCount,
  completedJobsCount,
  cancelledJobsCount,
  searchTerm,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  onRefresh,
  subTabs,
  activeSubTab,
  onSubTabChange,
  isLoading,
  error,
  filteredJobs,
  onRetry,
  onRequestDelete,
  onViewProject,
}) => (
  <div className="hidden md:block space-y-8">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-normal text-gray-900">{greeting} {userName}</h2>
          <VerificationBadge user={{ ...verificationUser, role: verificationUser?.role || "employer" }} size="md" />
        </div>
        <p className="text-sm text-gray-400 mt-1 font-light">Manage your jobs and payments effortlessly.</p>
      </div>
      <button onClick={onPostJob} className="flex items-center justify-center gap-2 bg-[#016EA6] hover:bg-[#061EA6] text-white px-6 py-2.5 rounded-full text-xs font-bold transition-all duration-300 cursor-pointer self-start sm:self-center"><FiPlus className="w-4 h-4" /><span>Post a Job</span></button>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatsCard title="All Jobs" value={totalAllJobs} icon={CaseIcon} iconColor="text-blue-500" />
      <StatsCard title="Upcoming jobs" value={upcomingJobsCount} icon={FiClock} iconColor="text-orange-500" />
      <StatsCard title="Completed jobs" value={completedJobsCount} icon={FiCheckCircle} iconColor="text-green-500" />
      <StatsCard title="Cancelled jobs" value={cancelledJobsCount} icon={FiXCircle} iconColor="text-red-500" />
    </div>

    <div className="rounded-full flex flex-col md:flex-row gap-4 items-center justify-between">
      <div className="relative w-full md:flex-1">
        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
        <input type="text" placeholder="Search by job ID or Title" value={searchTerm} onChange={(event) => onSearchChange(event.target.value)} className="w-full pl-11 pr-4 py-3 bg-white border border-[#e9e8e7] rounded-full text-xs outline-none focus:border-[#016EA6] transition-all duration-200" />
      </div>
      <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
        <select value={selectedCategory} onChange={(event) => onCategoryChange(event.target.value)} className="w-full sm:w-44 pl-4 pr-8 py-2.5 bg-gray-50 border border-[#e9e8e7] rounded-full text-xs outline-none cursor-pointer text-gray-500 font-semibold"><option value="">All Categories</option><option value="Carpentry">Carpentry</option><option value="Plumbing">Plumbing</option><option value="Electrical">Electrical</option><option value="General">General</option></select>
        <select className="w-full sm:w-44 pl-4 pr-8 py-2.5 bg-gray-50 border border-[#e9e8e7] rounded-full text-xs outline-none cursor-pointer text-gray-500 font-semibold"><option>Sort by: Newest</option><option>Sort by: Oldest</option></select>
        <button onClick={onRefresh} className="bg-[#016EA6] hover:bg-[#061EA6] text-white px-6 py-2.5 rounded-full text-xs font-bold transition-all duration-300 cursor-pointer">Refresh</button>
      </div>
    </div>

    <div className="bg-white p-[50px] rounded-3xl">
      <div className="overflow-x-auto pb-2 border-b border-[#e9e8e7]/50">
        <div className="flex items-center gap-6 min-w-max">
          {subTabs.map((tab) => <button key={tab.label} onClick={() => onSubTabChange(tab.label)} className={`pb-3 text-[18px] font-regular transition-all border-b-2 cursor-pointer ${activeSubTab === tab.label ? "border-[#016EA6] text-[#016EA6]" : "border-transparent text-gray-400 hover:text-gray-900"}`} style={{ fontFamily: "Manrope, system-ui, sans-serif" }}><span>{tab.label}</span><span className="ml-1.5 px-2 py-0.5 bg-gray-50 text-gray-400 font-semibold text-[9px] rounded-full">{tab.count}</span></button>)}
        </div>
      </div>

      <div className="space-y-4 mt-8">
        {isLoading ? (
          <div className="bg-white p-12 text-center rounded-3xl space-y-3"><div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-[#016EA6] border-t-transparent" /><p className="text-sm font-semibold text-gray-500">Loading your posted jobs...</p></div>
        ) : error ? (
          <div className="bg-rose-50 p-6 text-center rounded-3xl text-rose-600 text-sm font-medium">{error}<button onClick={onRetry} className="ml-3 underline font-bold hover:text-rose-800">Try Again</button></div>
        ) : filteredJobs.length ? filteredJobs.map((job) => (
          <div key={job.id} className="bg-[#f9f9f9] p-6 rounded-3xl border border-[#e9e8e7]/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-all duration-300 hover:border-gray-300">
            <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center w-full md:w-auto">
              <div className="w-20 h-20 bg-gradient-to-tr from-rose-500 to-rose-600 rounded-2xl shrink-0 flex items-center justify-center text-white text-xl font-bold shadow-inner">{job.title ? job.title.charAt(0).toUpperCase() : "J"}</div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-gray-900 text-sm">{job.title}</h3><span className={`px-2.5 py-0.5 rounded-md font-bold text-[9px] uppercase tracking-wider ${getEmployerJobStatusStyle(job.status)}`}>{formatStatusLabel(job.status)}</span></div>
                <p className="text-[10px] text-gray-400 font-bold">ID: {job.id} • <span className="text-gray-500">{job.category}</span></p>
                <p className="text-[11px] text-gray-500 font-semibold">📍 {job.location} • <span className="text-gray-900 font-extrabold">{formatEmployerJobCurrency(job.budget)}</span></p>
                <div className="flex items-center gap-1.5 mt-2 bg-slate-50 px-2 py-1 rounded-lg w-max"><div className="w-4 h-4 bg-sky-100 rounded-full flex items-center justify-center text-[#016EA6] font-bold text-[8px]">{job.professional ? job.professional.substring(0, 2).toUpperCase() : "JD"}</div><span className="text-[10px] text-gray-500 font-bold">{job.professional}</span></div>
              </div>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto justify-end">
              <button type="button" onClick={() => onRequestDelete(job)} title="Delete Job" aria-label="Delete Job" className="p-3 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-all cursor-pointer border border-transparent hover:border-rose-100"><FiTrash2 className="w-4 h-4" /></button>
              <button onClick={() => onViewProject(job.id)} className="w-full sm:w-auto bg-[#EBF3FA] hover:bg-[#016EA6] text-[#016EA6] hover:text-white px-6 py-3 rounded-full text-xs font-bold transition-all shadow-sm cursor-pointer text-center">View Project</button>
            </div>
          </div>
        )) : (
          <div className="bg-white p-8 text-center rounded-3xl"><p className="text-sm font-semibold text-gray-400">No jobs match your filter parameters.</p></div>
        )}
      </div>
    </div>
  </div>
);

export default EmployerJobsDesktopPanel;
