import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import JobSearchBar from "../../components/professional/JobSearchBar";
import JobCard from "../../components/professional/JobCard";
import { jobService } from "../../api/services/jobService";
import { buildPublicJobsParams, normalizePublicJobsResponse } from "../../utils/professional/publicJobs";
import {
  PublicProfessionalBottomNav,
  PublicProfessionalNavbar,
  PublicProfessionalPagination,
} from "./components/PublicProfessionalNavigation";

const ITEMS_PER_PAGE = 9;

const PublicProfessionalScreen = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({});
  const [jobs, setJobs] = useState([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const loadJobs = async () => {
      setIsLoading(true);
      setLoadError("");
      try {
        const params = buildPublicJobsParams(filters, currentPage, ITEMS_PER_PAGE);
        const response = await jobService.getJobs(params, { signal: controller.signal });
        const result = normalizePublicJobsResponse(response, currentPage, ITEMS_PER_PAGE);
        if (controller.signal.aborted) return;
        const pages = Math.max(1, result.pages);
        setJobs(result.jobs);
        setTotalJobs(result.total);
        setTotalPages(pages);
        if (currentPage > pages) setCurrentPage(pages);
      } catch (error) {
        if (controller.signal.aborted) return;
        setJobs([]);
        setTotalJobs(0);
        setLoadError(error.response?.data?.message || error.message || "Unable to load jobs.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };
    loadJobs();
    return () => controller.abort();
  }, [currentPage, filters, reloadKey]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleApplyFilters = (newFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };
  const safeCurrentPage = Math.min(currentPage, totalPages);

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-24 md:pb-12">
      <PublicProfessionalNavbar />
      <section id="public-professional-hero-section" className="bg-[#EEF5F9] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-14">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <div className="flex-1 max-w-full sm:max-w-xl">
              <h1 className="text-[1.125rem] font-regular leading-[1.2] tracking-[-0.03em] text-gray-900 sm:text-4xl sm:leading-tight sm:tracking-tight">Find Your Next Opportunity</h1>
              <p className="mt-0.5 text-[0.75rem] leading-relaxed text-gray-600 sm:mt-2 sm:text-base sm:font-normal">Looking for jobs? Browse our latest job openings to view</p>
              <div className="mt-0 flex items-end justify-end gap-2 sm:hidden z-10"><div className="w-[43%] z-0" style={{ mixBlendMode: "multiply" }}><img src="/tools_bucket_illustration.png" alt="Construction Tools" className="w-full object-contain translate-y-[8px] translate-x-[25px]" /></div></div>
            </div>
            <div className="hidden sm:flex sm:shrink-0 sm:w-64 sm:max-w-xs sm:items-end sm:justify-center" style={{ mixBlendMode: "multiply" }}><img src="/tools_bucket_illustration.png" alt="Construction Tools" className="w-full object-contain sm:translate-y-[100px] lg:w-72" /></div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#016EA6]/20 to-transparent" />
      </section>

      <section id="public-job-search-filter-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <JobSearchBar onApply={handleApplyFilters} />
      </section>

      <section id="public-jobs-results-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-8">
          <div className="mb-4 sm:mb-6">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900">{filters.searchQuery?.trim() ? `Results for "${filters.searchQuery.trim()}"` : "Latest opportunities"}</h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">{totalJobs} {totalJobs === 1 ? "job" : "jobs"} available</p>
          </div>
          <div id="public-jobs-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {isLoading ? <div className="col-span-full flex min-h-48 items-center justify-center" role="status"><span className="h-9 w-9 animate-spin rounded-full border-4 border-[#016EA6]/20 border-t-[#016EA6]" /><span className="sr-only">Loading jobs</span></div>
              : loadError ? <div className="col-span-full py-16 text-center" role="alert"><p className="text-sm text-red-600">{loadError}</p><button type="button" onClick={() => setReloadKey((key) => key + 1)} className="mt-4 rounded-full bg-[#016EA6] px-5 py-2 text-sm font-semibold text-white hover:bg-[#015885]">Try again</button></div>
                : jobs.length > 0 ? jobs.map((job) => <JobCard key={job.id} {...job} onApply={() => navigate("/login")} />)
                  : <div className="col-span-full py-20 text-center"><p className="text-sm text-gray-500">{Object.values(filters).some(Boolean) ? "No jobs match your filters. Try changing your search or filters." : "There are no public jobs available right now."}</p></div>}
          </div>
          {!isLoading && !loadError && totalJobs > 0 && <div className="mt-8"><PublicProfessionalPagination currentPage={safeCurrentPage} totalPages={totalPages} onPageChange={handlePageChange} /></div>}
        </div>
      </section>
      <PublicProfessionalBottomNav />
    </div>
  );
};

export default PublicProfessionalScreen;
