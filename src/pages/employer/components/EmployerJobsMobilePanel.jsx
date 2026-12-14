import {
  FiCalendar,
  FiMapPin,
  FiPlus,
  FiSearch,
} from "react-icons/fi";
import StatsCard from "../../../components/ui/StatsCard";
import MobileJobCard from "../../../components/ui/MobileJobCard";
import ToggleOffIcon from "../../../components/icons/ToggleOffIcon";
import InformationCircleIcon from "../../../components/icons/InformationCircleIcon";
import DatabaseLockedIcon from "../../../components/icons/DatabaseLockedIcon";
import BorderFullIcon from "../../../components/icons/BorderFullIcon";
import VerificationBadge from "../../../components/common/VerificationBadge";

const EmployerJobsMobilePanel = ({
  greeting,
  userName,
  verificationUser,
  onPostJob,
  upcomingJobsCount,
  completedJobsCount,
  searchTerm,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  activeSubTab,
  onSubTabChange,
  subTabs,
  isLoading,
  error,
  filteredJobs,
  onRetry,
  onViewProject,
  onDeleteJob,
}) => (
  <div className="md:hidden space-y-6">
    <div className="flex items-center justify-between gap-2">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-normal text-gray-900">{greeting} {userName}</h2>
          <VerificationBadge user={{ ...verificationUser, role: verificationUser?.role || "employer" }} size="md" />
        </div>
        <p className="text-xs text-gray-400 mt-1 font-light">Manage, jobs, appointment, finance and schedules</p>
      </div>
      <button onClick={onPostJob} className="flex items-center justify-center gap-1.5 bg-[#016EA6] hover:bg-[#061EA6] text-white px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer shrink-0">
        <FiPlus className="w-3.5 h-3.5" /><span>Post a Job</span>
      </button>
    </div>

    <div className="grid grid-cols-2 gap-4">
      <StatsCard title="Active jobs" value="₦500,000" icon={ToggleOffIcon} iconColor="text-blue-500" />
      <StatsCard title="Upcoming jobs" value={upcomingJobsCount || "172"} icon={InformationCircleIcon} iconColor="text-orange-500" BgColor="bg-[#fff4ea]" />
      <StatsCard title="Completed jobs" value={completedJobsCount || "1292"} icon={DatabaseLockedIcon} iconColor="text-green-500" />
      <StatsCard title="Total earnings" value="80%" icon={BorderFullIcon} iconColor="text-emerald-500" />
    </div>

    <div className="flex gap-2 items-center overflow-x-auto pb-2 scrollbar-none">
      <div className="relative flex-1 min-w-[130px] shrink-0">
        <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3" />
        <input type="text" placeholder="Search Jobs" value={searchTerm} onChange={(event) => onSearchChange(event.target.value)} className="w-full pl-8 pr-3 py-2 bg-white border border-[#e9e8e7] rounded-full text-[10px] font-medium outline-none focus:border-[#016EA6]" />
      </div>
      <div className="relative shrink-0">
        <FiMapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3" />
        <select value={selectedCategory} onChange={(event) => onCategoryChange(event.target.value)} className="pl-8 pr-6 py-2 bg-white border border-[#e9e8e7] rounded-full text-[10px] font-semibold text-gray-500 outline-none cursor-pointer appearance-none">
          <option value="">Location</option><option value="Carpentry">Carpentry</option><option value="Plumbing">Plumbing</option><option value="Electrical">Electrical</option><option value="General">General</option>
        </select>
      </div>
      <div className="relative shrink-0">
        <FiCalendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3" />
        <select className="pl-8 pr-6 py-2 bg-white border border-[#e9e8e7] rounded-full text-[10px] font-semibold text-gray-500 outline-none cursor-pointer appearance-none">
          <option>Date posted</option><option>Sort by: Newest</option><option>Sort by: Oldest</option>
        </select>
      </div>
    </div>

    <div className="bg-white border border-gray-100 rounded-3xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="relative">
          <select value={activeSubTab} onChange={(event) => onSubTabChange(event.target.value)} className="text-base font-bold text-gray-900 bg-transparent border-none outline-none cursor-pointer pr-6 appearance-none">
            {subTabs.map((tab) => <option key={tab.label} value={tab.label}>{tab.label === "All" ? "All jobs" : tab.label} ({tab.count})</option>)}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center text-gray-900"><svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg></div>
        </div>
        <div className="relative max-w-[130px]">
          <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3" />
          <input type="text" placeholder="Search Jobs" value={searchTerm} onChange={(event) => onSearchChange(event.target.value)} className="w-full pl-7 pr-3 py-1.5 bg-gray-50 border border-gray-100 rounded-lg text-[10px] outline-none focus:border-[#016EA6] focus:bg-white transition-all font-medium text-gray-800" />
        </div>
      </div>

      <div className="space-y-3 pt-2">
        {isLoading ? (
          <div className="bg-white p-8 text-center rounded-2xl space-y-2"><div className="inline-block animate-spin rounded-full h-6 w-6 border-3 border-[#016EA6] border-t-transparent" /><p className="text-xs font-semibold text-gray-400">Loading jobs...</p></div>
        ) : error ? (
          <div className="bg-rose-50 p-4 text-center rounded-2xl text-rose-600 text-xs font-medium">{error}<button onClick={onRetry} className="ml-3 underline font-bold">Retry</button></div>
        ) : filteredJobs.length ? (
          filteredJobs.map((job) => (
            <MobileJobCard key={job.id} job={{ ...job, client: job.professional || "Professional", datePosted: "July 10" }} onViewDetails={() => onViewProject(job.id)} onDelete={onDeleteJob} />
          ))
        ) : (
          <div className="bg-gray-50/50 p-6 text-center rounded-2xl"><p className="text-xs font-semibold text-gray-400">No jobs match your filter parameters.</p></div>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-gray-50">
        <span className="text-[10px] text-gray-400 font-semibold">Page 1 of 5</span>
        <div className="flex items-center gap-1">
          {[1, 2, 3].map((page) => <button key={page} className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center cursor-pointer ${page === 1 ? "bg-[#016EA6] text-white" : "border border-gray-100 text-gray-400 hover:border-[#016EA6] hover:text-[#016EA6]"}`}>{page}</button>)}
          <span className="text-[10px] text-gray-400 font-bold px-1">..</span>
          <button className="w-6 h-6 rounded-lg border border-gray-100 text-gray-400 text-xs font-bold">5</button>
        </div>
      </div>
    </div>
  </div>
);

export default EmployerJobsMobilePanel;
