import { FiChevronDown, FiChevronRight, FiSearch } from "react-icons/fi";
import ApplicationIcon from "../../../components/icons/ApplicationIcon.jsx";
import MobileJobCard from "../../../components/ui/MobileJobCard";
import SearchInput from "../../../components/filters/SearchInput";
import FilterSelect from "../../../components/filters/FilterSelect";
import { categoryOptions, statusOptions } from "../../../constants/filterOptions";
import Pagination from "../../../components/common/Pagination";
import EmptyState from "../../../components/ui/EmptyState";
import { formatCurrency } from "../../../utils/formatCurrency";
import { formatStatusLabel } from "../../../utils/status";

const ApplicationsList = ({
  applications,
  currentItems,
  pagination,
  onPageChange,
  search,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  statusFilter,
  onStatusChange,
  onView,
  onBrowseJobs,
  onResetFilters,
  getStatusStyle,
}) => (
  <>
    <div className="professional-applications-card bg-white p-6 rounded-3xl border border-gray-100/50 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-6 gap-3">
          <div className="flex items-center gap-2.5"><h3 className="md:text-base text-sm whitespace-nowrap font-bold text-gray-900">Submitted Proposals</h3>{applications.length > 0 && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-[#016EA6]">{applications.length}</span>}</div>
          <div className="hidden lg:flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            <SearchInput placeholder="Search proposals..." value={search} onChange={onSearchChange} debounce={300} className="w-37.5 sm:w-80 pr-4 py-2.5 rounded-full text-xs outline-none focus:border-[#016EA6] focus:bg-white transition-all duration-200" />
            <FilterSelect value={categoryFilter} onChange={onCategoryChange} options={categoryOptions} className="w-full sm:w-auto pr-4 py-2.5 rounded-full text-xs outline-none cursor-pointer text-gray-500 font-semibold" icon={FiChevronDown} />
            <FilterSelect value={statusFilter} onChange={onStatusChange} options={statusOptions} className="w-full sm:w-auto pr-4 py-2.5 rounded-full text-xs outline-none cursor-pointer text-gray-500 font-semibold" icon={FiChevronDown} />
          </div>
          <div className="relative lg:hidden max-w-32.5 sm:max-w-xs"><FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3" /><input type="text" placeholder="Search..." value={search} onChange={(event) => onSearchChange(event.target.value)} className="w-full pl-7 pr-3 py-1.5 bg-gray-50 border border-gray-100 rounded-full text-[10px] outline-none focus:border-[#016EA6] focus:bg-white transition-all font-medium text-gray-800" /></div>
        </div>

        {currentItems.length > 0 ? <>
          <div className="overflow-x-auto hidden md:block">
            <table className="w-full text-left text-xs border-collapse">
              <thead><tr className="border-b border-gray-50 text-gray-400 font-semibold"><th className="pb-3 font-semibold">Job Title</th><th className="pb-3 font-semibold">Client</th><th className="pb-3 font-semibold">Category</th><th className="pb-3 font-semibold">Proposed Bid</th><th className="pb-3 font-semibold">Applied On</th><th className="pb-3 font-semibold">Status</th><th className="pb-3 font-semibold text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-gray-50">{currentItems.map((app) => <tr key={app.id} className="hover:bg-gray-50/30 transition-colors">
                <td className="py-4 font-bold text-gray-800">{app.title}</td><td className="py-4 font-semibold text-gray-800">{app.client}</td><td className="py-4 font-medium text-gray-400">{app.category}</td><td className="py-4 font-bold text-gray-800">{app.budget ? formatCurrency(app.budget) : "—"}</td><td className="py-4 font-semibold text-gray-500">{app.appliedOn}</td><td className="py-4"><span className={`px-2.5 py-1 rounded-lg font-bold text-[10px] ${getStatusStyle(app.status)}`}>{formatStatusLabel(app.status)}</span></td>
                <td className="py-4 text-right"><button onClick={() => onView(app)} className="text-[#016EA6] hover:text-[#061EA6] font-bold transition-colors inline-flex items-center gap-1 cursor-pointer"><span>View</span><FiChevronRight className="w-3.5 h-3.5" /></button></td>
              </tr>)}</tbody>
            </table>
          </div>
          <div className="md:hidden space-y-4">{currentItems.map((app) => <MobileJobCard key={app.id} job={{ ...app, datePosted: app.appliedOn, status: ["under review", "pending", "submitted"].includes((app.status || "").toLowerCase()) ? "Pending" : ["accepted", "hired", "approved"].includes((app.status || "").toLowerCase()) ? "accepted" : "Cancelled" }} onViewDetails={() => onView(app)} />)}</div>
        </> : <EmptyState icon={ApplicationIcon} title="No Applications Found" description={search || categoryFilter || statusFilter ? "No proposals match your current filter parameters. Try clearing some filters." : "You haven't submitted proposals for any jobs yet. Browse open contracts in your area and submit your competitive bid."} actionLabel={search || categoryFilter || statusFilter ? "" : "Browse Open Jobs"} onAction={onBrowseJobs} secondaryActionLabel={search || categoryFilter || statusFilter ? "Reset Filters" : ""} onSecondaryAction={onResetFilters} className="my-4" />}
      </div>
    </div>
    {currentItems.length > 0 && <Pagination pagination={pagination} onPageChange={onPageChange} />}
  </>
);

export default ApplicationsList;
