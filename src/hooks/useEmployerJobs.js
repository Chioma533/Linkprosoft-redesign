import { useCallback, useEffect, useMemo, useState } from "react";
import { jobService } from "../api/services/jobService";

const normalizeStatus = (rawStatus) => {
  if (!rawStatus) return "Awaiting Offers";
  const status = String(rawStatus).toLowerCase();
  if (status === "draft" || status === "posted" || status.includes("offer")) {
    return "Awaiting Offers";
  }
  if (status === "pending_payment") return "Awaiting Payment";
  if (status.includes("escrow")) return "Awaiting Escrow";
  if (status.includes("progress") || status === "active") return "In Progress";
  if (status.includes("complete")) return "Completed";
  if (status.includes("cancel")) return "Canceled";
  return rawStatus;
};

const normalizeJob = (item) => ({
  id: String(item.id || item._id || "ORD-000"),
  title: item.title || "Untitled Job",
  category: item.category || item.skill?.name || "General",
  location: item.location || "Remote",
  budget: item.budget || 0,
  currency: item.currency || "NGN",
  professional:
    item.professional ||
    item.assignedProfessional?.name ||
    "No professional assigned",
  status: normalizeStatus(item.status),
});

export default function useEmployerJobs(globalSearchQuery) {
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState(globalSearchQuery || "");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [activeSubTab, setActiveSubTab] = useState("All");
  const [jobToDelete, setJobToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  useEffect(() => {
    if (globalSearchQuery) setSearchTerm(globalSearchQuery);
  }, [globalSearchQuery]);

  const fetchEmployerJobs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await jobService.getMyEmployerJobs();
      if (response?.success && response.data) {
        const items = Array.isArray(response.data)
          ? response.data
          : response.data.items || [];
        setJobs(items.map(normalizeJob));
      } else {
        setJobs([]);
      }
    } catch (requestError) {
      console.error("Error fetching employer jobs:", requestError);
      setError("Failed to load jobs");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployerJobs();
  }, [fetchEmployerJobs]);

  const confirmDeleteJob = useCallback(async () => {
    if (!jobToDelete) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await jobService.deleteJob(jobToDelete.id);
      setJobs((current) =>
        current.filter((job) => job.id !== jobToDelete.id),
      );
      setJobToDelete(null);
    } catch (requestError) {
      console.error("Failed to delete job:", requestError);
      setDeleteError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Failed to delete job. Please try again.",
      );
    } finally {
      setIsDeleting(false);
    }
  }, [jobToDelete]);

  const subTabs = useMemo(
    () => [
      { label: "All", count: jobs.length },
      {
        label: "Awaiting Offers",
        count: jobs.filter((job) => job.status === "Awaiting Offers").length,
      },
      {
        label: "Awaiting Escrow",
        count: jobs.filter((job) => job.status === "Awaiting Escrow").length,
      },
      {
        label: "In progress",
        count: jobs.filter((job) => job.status === "In Progress").length,
      },
      {
        label: "Canceled",
        count: jobs.filter((job) => job.status === "Canceled").length,
      },
      {
        label: "Completed",
        count: jobs.filter((job) => job.status === "Completed").length,
      },
    ],
    [jobs],
  );

  const filteredJobs = useMemo(
    () =>
      jobs.filter((job) => {
        const query = searchTerm.toLowerCase();
        const matchesSearch =
          job.title.toLowerCase().includes(query) ||
          job.id.toLowerCase().includes(query);
        const matchesCategory = selectedCategory
          ? job.category === selectedCategory
          : true;
        if (activeSubTab === "All") return matchesSearch && matchesCategory;
        const expectedStatus =
          activeSubTab === "In progress" ? "In Progress" : activeSubTab;
        return (
          job.status === expectedStatus && matchesSearch && matchesCategory
        );
      }),
    [jobs, searchTerm, selectedCategory, activeSubTab],
  );

  return {
    jobs,
    filteredJobs,
    subTabs,
    totalAllJobs: jobs.length,
    upcomingJobsCount: jobs.filter((job) =>
      ["In Progress", "Awaiting Escrow", "Awaiting Offers"].includes(job.status),
    ).length,
    completedJobsCount: jobs.filter((job) => job.status === "Completed").length,
    cancelledJobsCount: jobs.filter((job) => job.status === "Canceled").length,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    activeSubTab,
    setActiveSubTab,
    jobToDelete,
    setJobToDelete,
    isDeleting,
    deleteError,
    setDeleteError,
    confirmDeleteJob,
    fetchEmployerJobs,
  };
}
