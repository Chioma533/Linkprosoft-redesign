import { useState } from "react";
import { useAuthStore } from "../../store/authStore";
import { useDashboardStore } from "../../store/dashboardStore";
import useEmployerJobs from "../../hooks/useEmployerJobs";
import PostJobWizard from "./PostJobWizard";
import EmployerJobsMobilePanel from "./components/EmployerJobsMobilePanel";
import EmployerJobsDesktopPanel from "./components/EmployerJobsDesktopPanel";
import DeleteEmployerJobModal from "./components/DeleteEmployerJobModal";

const EmployerManageJobsSubpage = ({ onViewProject }) => {
  const [showWizard, setShowWizard] = useState(false);
  const { user } = useAuthStore();
  const { globalSearchQuery } = useDashboardStore();
  const jobs = useEmployerJobs(globalSearchQuery);
  const userName = user?.fullName || user?.full_name || "Elvis Chimamanda";
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  const requestDelete = (job) => {
    jobs.setDeleteError(null);
    jobs.setJobToDelete(job);
  };
  const cancelDelete = () => {
    jobs.setJobToDelete(null);
    jobs.setDeleteError(null);
  };

  const panelProps = {
    greeting,
    userName,
    verificationUser: user,
    onPostJob: () => setShowWizard(true),
    upcomingJobsCount: jobs.upcomingJobsCount,
    completedJobsCount: jobs.completedJobsCount,
    totalAllJobs: jobs.totalAllJobs,
    cancelledJobsCount: jobs.cancelledJobsCount,
    searchTerm: jobs.searchTerm,
    onSearchChange: jobs.setSearchTerm,
    selectedCategory: jobs.selectedCategory,
    onCategoryChange: jobs.setSelectedCategory,
    activeSubTab: jobs.activeSubTab,
    onSubTabChange: jobs.setActiveSubTab,
    subTabs: jobs.subTabs,
    isLoading: jobs.isLoading,
    error: jobs.error,
    filteredJobs: jobs.filteredJobs,
    onRetry: jobs.fetchEmployerJobs,
    onRefresh: jobs.fetchEmployerJobs,
    onViewProject,
    onRequestDelete: requestDelete,
    onDeleteJob: requestDelete,
  };

  return (
    <div className="space-y-8 animate-fade-in pb-8">
      <EmployerJobsMobilePanel {...panelProps} />
      <EmployerJobsDesktopPanel {...panelProps} />
      <DeleteEmployerJobModal
        job={jobs.jobToDelete}
        error={jobs.deleteError}
        isDeleting={jobs.isDeleting}
        onCancel={cancelDelete}
        onConfirm={jobs.confirmDeleteJob}
      />
      {showWizard && (
        <PostJobWizard
          onClose={() => setShowWizard(false)}
          onSuccess={() => {
            setShowWizard(false);
            jobs.fetchEmployerJobs();
          }}
        />
      )}
    </div>
  );
};

export default EmployerManageJobsSubpage;
