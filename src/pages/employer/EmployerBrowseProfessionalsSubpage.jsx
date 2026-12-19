import React from "react";
import { FiSearch } from "react-icons/fi";
import StatsCard from "../../components/ui/StatsCard";
import ToggleOffIcon from "../../components/icons/ToggleOffIcon";
import InformationCircleIcon from "../../components/icons/InformationCircleIcon";
import DatabaseLockedIcon from "../../components/icons/DatabaseLockedIcon";
import BorderFullIcon from "../../components/icons/BorderFullIcon";
import { useAuthStore } from "../../store/authStore";
import { useDashboardStore } from "../../store/dashboardStore";
import useEmployerProfessionals from "../../hooks/useEmployerProfessionals";
import ProfessionalBrowseFilters from "./components/ProfessionalBrowseFilters";
import ProfessionalBrowseCard from "./components/ProfessionalBrowseCard";
import { formatProfessionalCurrency } from "../../utils/employerProfessionals";
import VerificationBadge from "../../components/common/VerificationBadge";

const EmployerBrowseProfessionalsSubpage = ({ onLoadingChange }) => {
  const { user } = useAuthStore();
  const { globalSearchQuery } = useDashboardStore();
  const data = useEmployerProfessionals(globalSearchQuery);
  React.useEffect(() => {
    onLoadingChange(data.isInitialLoading || !data.minTimePassed);
    return () => onLoadingChange(false);
  }, [data.isInitialLoading, data.minTimePassed, onLoadingChange]);

  const userName =
    user?.fullName || user?.full_name || "Elvis Chimamanda";
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  if (data.error) {
    return (
      <div className="p-6 text-red-500 text-center">
        <p>Error: {data.error}</p>
        <button
          onClick={() => data.fetchProfessionals()}
          className="mt-4 bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded"
        >
          Retry
        </button>
      </div>
    );
  }

  const filterProps = {
    searchQuery: data.searchQuery,
    onSearchChange: data.setSearchQuery,
    selectedLocation: data.selectedLocation,
    onLocationChange: data.setSelectedLocation,
    selectedSort: data.selectedSort,
    onSortChange: data.setSelectedSort,
    skillSuggestions: data.skillSuggestions,
    onSkillSelect: data.handleSkillSelect,
    isSearching: data.isSearching,
    onFilter: () => data.fetchProfessionals(false),
  };

  return (
    <div className="space-y-6 animate-fade-in pb-8">
      <div className="md:hidden space-y-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-normal text-gray-900">{greeting} {userName}</h2>
            <VerificationBadge user={{ ...user, role: user?.role || "employer" }} size="md" />
          </div>
          <p className="text-xs text-gray-400 mt-1 font-light">Manage, jobs, appointments, finance and schedules</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <StatsCard flat title="Active jobs" value={formatProfessionalCurrency(500000)} icon={ToggleOffIcon} iconColor="text-blue-500" />
          <StatsCard flat title="Upcoming jobs" value="172" icon={InformationCircleIcon} iconColor="text-orange-500" BgColor="bg-[#fff4ea]" />
          <StatsCard flat title="Completed jobs" value="1292" icon={DatabaseLockedIcon} iconColor="text-green-500" />
          <StatsCard flat title="Performance" value="80%" icon={BorderFullIcon} iconColor="text-emerald-500" />
        </div>
        <ProfessionalBrowseFilters variant="mobile" {...filterProps} />
        <div className="space-y-4 min-h-[200px]">
          {data.isSearching ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3">
              <div className="w-9 h-9 border-3 border-[#016EA6]/20 border-t-[#016EA6] rounded-full animate-spin" />
              <p className="text-xs font-semibold text-gray-500 animate-pulse">Searching professionals...</p>
            </div>
          ) : data.locationFiltered.map((professional) => (
            <ProfessionalBrowseCard key={professional.id} professional={professional} variant="mobile" />
          ))}
        </div>
        <div className="flex items-center justify-between pt-4 border-t border-gray-50">
          <span className="text-[10px] text-gray-400 font-semibold">Page {data.page} of {data.totalPages || 5}</span>
          <div className="flex items-center gap-1">
            <button onClick={() => data.setPage(1)} disabled={data.page === 1} className="w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center cursor-pointer bg-[#016EA6] text-white">1</button>
            {data.totalPages > 1 && (
              <button onClick={() => data.setPage(Math.min(data.page + 1, data.totalPages))} className="w-6 h-6 rounded-lg border border-gray-100 text-gray-400 text-xs font-bold">Next</button>
            )}
          </div>
        </div>
      </div>

      <div className="hidden md:block space-y-6">
        <div>
          <h2 className="text-2xl font-normal text-gray-900">Browse Professionals</h2>
          <p className="text-sm text-gray-400 mt-1 font-light">Manage your jobs and payments effortlessly.</p>
        </div>
        <ProfessionalBrowseFilters variant="desktop" {...filterProps} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 min-h-[240px]">
          {data.isSearching ? (
            <div className="col-span-full py-16 flex flex-col items-center justify-center gap-3">
              <div className="w-9 h-9 border-3 border-[#016EA6]/20 border-t-[#016EA6] rounded-full animate-spin" />
              <p className="text-xs font-semibold text-gray-500 animate-pulse">Searching professionals...</p>
            </div>
          ) : data.locationFiltered.length === 0 ? (
            <div className="col-span-full py-16 text-center text-gray-400">
              <FiSearch className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm font-semibold">No professionals found</p>
              <p className="text-xs mt-1">Try adjusting your search or location filter</p>
            </div>
          ) : data.locationFiltered.map((professional) => (
            <ProfessionalBrowseCard key={professional.id} professional={professional} variant="desktop" />
          ))}
        </div>
        {data.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between text-sm text-gray-500">
            <span>Showing {(data.page - 1) * data.limit + 1} - {Math.min(data.page * data.limit, data.total)} of {data.total} professionals</span>
            <div className="flex items-center gap-2">
              <button onClick={() => data.setPage((page) => Math.max(page - 1, 1))} disabled={data.page === 1} className="px-3 py-1 bg-white border border-gray-300 rounded hover:bg-gray-50">Previous</button>
              <button onClick={() => data.setPage((page) => Math.min(page + 1, data.totalPages))} disabled={data.page === data.totalPages} className="px-3 py-1 bg-white border border-gray-300 rounded hover:bg-gray-50">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployerBrowseProfessionalsSubpage;
