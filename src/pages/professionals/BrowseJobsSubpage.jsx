import CaseIcon from "../../components/icons/CaseIcon.jsx";
import { useState } from "react";

import { toast } from "react-hot-toast";
import JobCard from "../../components/ui/JobCard";
import WelcomeHeader from "../../components/common/WelcomeHeader";
import DashboardStats from "../../components/common/DashboardStats";
import ProfessionalSearchBar from "../../components/buyer/ProfessionalSearchBar";
import Pagination from "../../components/common/Pagination";
import useBrowseJobs from "../../hooks/useBrowseJobs";
import JobProposalModal from "./components/JobProposalModal";

const initialBidForm = {
  bidAmount: "",
  estimatedDays: "3",
  coverLetter: "",
};

const BrowseJobsSubpage = () => {
  const data = useBrowseJobs();
  const [selectedJobToApply, setSelectedJobToApply] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bidForm, setBidForm] = useState(initialBidForm);

  const handleOpenApplyModal = (job) => {
    setSelectedJobToApply(job);
    setBidForm({
      bidAmount: job.budget ? String(job.budget) : "",
      estimatedDays: "3",
      coverLetter: "",
    });
  };

  const handleProposalSubmit = async (event) => {
    event.preventDefault();
    if (!bidForm.bidAmount || Number(bidForm.bidAmount) <= 0) {
      toast.error("Please enter a valid bid amount.");
      return;
    }
    if (!bidForm.coverLetter.trim()) {
      toast.error("Please include a brief proposal message or cover letter.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (data.applyForJob) {
        await data.applyForJob(
          selectedJobToApply.id,
          Number(bidForm.bidAmount),
          bidForm.coverLetter,
          Number(bidForm.estimatedDays || 3),
        );
      }
      toast.success(
        `Proposal submitted successfully for: ${selectedJobToApply.title}`,
      );
      setSelectedJobToApply(null);
    } catch (error) {
      toast.error(error.message || "Failed to submit proposal");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in relative">
      <WelcomeHeader />
      <DashboardStats stats={data.stats} />

      <div className="relative z-20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex-1 w-full">
          <ProfessionalSearchBar
            onApply={data.handleFilterApply}
            initialQuery={data.search}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.isLoadingJobs ? (
          <div className="col-span-full py-14 text-center text-xs text-gray-400">
            Loading matching jobs for your skillset...
          </div>
        ) : data.jobsError ? (
          <div className="col-span-full rounded-2xl border border-rose-100 bg-rose-50/70 p-8 text-center space-y-3">
            <p className="text-xs font-semibold text-rose-700">
              {data.jobsError}
            </p>
            <button
              type="button"
              onClick={() =>
                data.fetchMatchedJobs({
                  skillId: data.selectedSkillId,
                  page: 1,
                  limit: 20,
                })
              }
              className="px-5 py-2 rounded-full bg-[#016EA6] text-white text-xs font-bold cursor-pointer hover:bg-[#015582] transition-colors"
            >
              Retry
            </button>
          </div>
        ) : data.currentItems.length > 0 ? (
          data.currentItems.map((job) => (
            <JobCard key={job.id} job={job} onApply={handleOpenApplyModal} />
          ))
        ) : (
          <div className="col-span-full py-14 px-4 rounded-3xl bg-white border border-gray-100/60 flex flex-col items-center justify-center text-center">
            <div className="text-[#016EA6] mb-3 flex items-center justify-center">
              <CaseIcon className="w-8 h-8" />
            </div>
            <h4 className="text-sm font-bold text-gray-900 mb-1">
              No Related Jobs Found
            </h4>
            <p className="text-xs text-gray-400 max-w-sm mb-4">
              {data.selectedSkillId
                ? "No open jobs posted for your registered skillset at the moment. New requests will appear here as soon as employers post them."
                : data.proSkills.length === 0
                  ? "Please register your skills in your profile to view matching job requests."
                  : data.search || data.locationFilter || data.budgetFilter
                    ? "No job listings matched your filter query. Try clearing some filters."
                    : "New job opportunities matching your skills will appear here."}
            </p>
            {(data.search || data.locationFilter || data.budgetFilter) && (
              <button
                onClick={data.resetFilters}
                className="px-5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-xs font-bold transition-all cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}
      </div>

      {data.currentItems.length > 0 && (
        <Pagination
          pagination={data.pagination}
          onPageChange={data.handlePageChange}
        />
      )}

      <JobProposalModal
        job={selectedJobToApply}
        bidForm={bidForm}
        onBidChange={(field, value) =>
          setBidForm((current) => ({ ...current, [field]: value }))
        }
        isSubmitting={isSubmitting}
        onClose={() => setSelectedJobToApply(null)}
        onSubmit={handleProposalSubmit}
      />
    </div>
  );
};

export default BrowseJobsSubpage;
