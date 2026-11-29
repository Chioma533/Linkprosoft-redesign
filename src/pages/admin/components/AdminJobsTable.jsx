import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Eye, Loader2, Search } from "lucide-react";

const pageNumbers = (currentPage, totalPages) => {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, index) => index + 1);
  if (currentPage <= 3) return [1, 2, 3, "...", totalPages];
  if (currentPage >= totalPages - 2) return [1, "...", totalPages - 2, totalPages - 1, totalPages];
  return [1, "...", currentPage, "...", totalPages];
};

const AdminJobsTable = ({ jobs, isLoading, onSelectJob }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const filteredJobs = useMemo(() => jobs.filter((job) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = [job.title, job.client, job.professional, job.id]
      .some((value) => value.toLowerCase().includes(query));
    const matchesCategory = selectedCategory === "all" ||
      job.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesStatus = selectedStatus === "all" || job.status === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  }), [jobs, searchQuery, selectedCategory, selectedStatus]);

  useEffect(() => setCurrentPage(1), [searchQuery, selectedCategory, selectedStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / pageSize));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const paginatedJobs = filteredJobs.slice((validCurrentPage - 1) * pageSize, validCurrentPage * pageSize);
  const changePage = (page) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };
  const statusClass = (status) => status === "in_progress"
    ? "bg-[#FFF4E5] text-[#FF9800]"
    : status === "completed" ? "bg-[#E6F9F0] text-[#00CC66]" : "bg-[#FFEBEB] text-[#FF4D4D]";

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-7 mt-6 shadow-xs border-none">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <h3 className="font-extrabold text-gray-900 text-base sm:text-lg tracking-tight">All Jobs</h3>
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search by name, email or ID...." className="pl-9 pr-4 py-2 bg-gray-50/90 focus:bg-gray-100/80 rounded-full text-xs font-medium text-gray-700 outline-none border-none w-full sm:w-64 transition-all placeholder:text-gray-400" />
          </div>
          <div className="relative">
            <select value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)} className="px-4 py-2 pr-8 bg-gray-50/90 hover:bg-gray-100/80 rounded-full text-xs font-semibold text-gray-600 border-none outline-none appearance-none cursor-pointer transition-all">
              <option value="all">All Jobs</option><option value="carpentry">Carpentry</option><option value="plumbing">Plumbing</option><option value="electrical">Electrical</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <div className="relative">
            <select value={selectedStatus} onChange={(event) => setSelectedStatus(event.target.value)} className="px-4 py-2 pr-8 bg-gray-50/90 hover:bg-gray-100/80 rounded-full text-xs font-semibold text-gray-600 border-none outline-none appearance-none cursor-pointer transition-all">
              <option value="all">All Status</option><option value="in_progress">In Progress</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option><option value="disputed">Disputed</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <button className="bg-[#016EA6] hover:bg-[#015582] text-white font-bold text-xs px-4.5 py-2 rounded-full cursor-pointer transition-all border-none">Apply filter</button>
        </div>
      </div>

      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-none">
          <thead><tr className="border-none text-xs font-semibold text-gray-400">
            <th className="py-3.5 px-3">Job Title</th><th className="py-3.5 px-3">Client</th><th className="py-3.5 px-3">Professional</th><th className="py-3.5 px-3">Category</th><th className="py-3.5 px-3">Amount</th><th className="py-3.5 px-3">Status</th><th className="py-3.5 px-3">Date posted</th><th className="py-3.5 px-3 text-right">View</th>
          </tr></thead>
          <tbody className="border-none">
            {isLoading ? <tr><td colSpan="8" className="text-center py-12 text-gray-400 text-xs font-medium"><Loader2 className="inline w-5 h-5 animate-spin text-[#016EA6] mr-2" />Loading marketplace jobs...</td></tr>
              : paginatedJobs.length === 0 ? <tr><td colSpan="8" className="text-center py-12 text-gray-400 text-xs font-medium">No jobs match the specified criteria.</td></tr>
                : paginatedJobs.map((job) => <tr key={job.id} className="border-none hover:bg-gray-50/70 rounded-2xl transition-colors group cursor-pointer">
                  <td className="py-3.5 px-3 text-xs sm:text-sm font-bold text-gray-800">{job.title}</td><td className="py-3.5 px-3 text-xs font-semibold text-gray-700">{job.client}</td><td className="py-3.5 px-3 text-xs font-semibold text-gray-700">{job.professional}</td><td className="py-3.5 px-3 text-xs font-semibold text-gray-700">{job.category}</td><td className="py-3.5 px-3 text-xs sm:text-sm font-extrabold text-gray-900">{job.amount}</td>
                  <td className="py-3.5 px-3"><span className={`inline-block text-[11px] font-bold px-3 py-1 rounded-full ${statusClass(job.status)}`}>{job.statusText}</span></td><td className="py-3.5 px-3 text-xs font-semibold text-gray-600">{job.date}</td>
                  <td className="py-3.5 px-3 text-right"><button onClick={() => onSelectJob(job)} className="p-1.5 text-gray-400 hover:text-[#016EA6] rounded-lg transition-colors cursor-pointer border-none" title="View job details"><Eye className="w-4 h-4" /></button></td>
                </tr>)}
          </tbody>
        </table>
      </div>

      <div className="md:hidden space-y-3">
        {isLoading ? <div className="text-center py-8 text-gray-400 text-xs font-medium flex items-center justify-center gap-2"><Loader2 className="w-5 h-5 animate-spin text-[#016EA6]" />Loading jobs...</div>
          : paginatedJobs.length === 0 ? <div className="text-center py-8 text-gray-400 text-xs font-medium">No jobs found.</div>
            : paginatedJobs.map((job) => <div key={job.id} className="bg-gray-50/40 p-4 rounded-2xl space-y-2.5 border-none">
              <div className="flex items-center justify-between"><h4 className="font-bold text-gray-800 text-sm">{job.title}</h4><button onClick={() => onSelectJob(job)} className="p-1 text-gray-500 hover:text-[#016EA6]" aria-label="View job details"><Eye className="w-4 h-4" /></button></div>
              <div className="flex items-center justify-between text-xs font-semibold text-gray-600"><span>Client: {job.client}</span><span>Pro: {job.professional}</span></div>
              <div className="flex items-center justify-between pt-1"><span className="font-extrabold text-gray-900 text-sm">{job.amount}</span><span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${statusClass(job.status)}`}>{job.statusText}</span></div>
            </div>)}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-6 pt-2 border-none">
        <span className="text-xs font-medium text-gray-500">Showing page {validCurrentPage} of {totalPages} pages ({filteredJobs.length} jobs)</span>
        <div className="flex items-center gap-1.5">
          <button onClick={() => changePage(validCurrentPage - 1)} disabled={validCurrentPage <= 1} className="w-7 h-7 rounded hover:bg-gray-100 text-gray-500 flex items-center justify-center cursor-pointer border-none disabled:opacity-30 disabled:cursor-not-allowed transition-colors" title="Previous page"><ChevronLeft className="w-4 h-4" /></button>
          {pageNumbers(validCurrentPage, totalPages).map((page, index) => page === "..."
            ? <span key={`ellipsis-${index}`} className="text-xs text-gray-400 px-1 select-none">...</span>
            : <button key={page} onClick={() => changePage(page)} className={`w-7 h-7 rounded font-bold text-xs flex items-center justify-center cursor-pointer transition-all border-none ${page === validCurrentPage ? "bg-[#1E1B4B] text-white shadow-xs" : "hover:bg-gray-100 text-gray-600 font-semibold"}`}>{page}</button>)}
          <button onClick={() => changePage(validCurrentPage + 1)} disabled={validCurrentPage >= totalPages} className="w-7 h-7 rounded hover:bg-gray-100 text-gray-500 flex items-center justify-center cursor-pointer border-none disabled:opacity-30 disabled:cursor-not-allowed transition-colors" title="Next page"><ChevronRight className="w-4 h-4" /></button>
        </div>
      </div>
    </div>
  );
};

export default AdminJobsTable;
