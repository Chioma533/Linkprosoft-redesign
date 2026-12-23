import { useCallback, useEffect, useMemo, useState } from "react";
import { jobService } from "../api/services/jobService";
import { formatStatusLabel } from "../utils/status";

const formatJob = (item) => {
  const status = item.assignment?.status || item.assignmentStatus || item.status || "Posted";
  const normalizedStatus = status.toLowerCase();

  return {
    id: String(item.id || item._id || "ORD-000"),
    title: item.title || "Untitled Job",
    professional:
      item.acceptedProfessional?.fullName ||
      item.acceptedProfessional?.name ||
      item.professional?.fullName ||
      item.professional?.name ||
      (typeof item.professional === "string" ? item.professional : null) ||
      item.assignedProfessional?.fullName ||
      item.assignedProfessional?.name ||
      "Direct Candidate",
    status,
    actionText: normalizedStatus === "completed" ? "Release Funds" : normalizedStatus.includes("escrow") ? "Fund Escrow" : "View Progress",
    category: item.category || item.skill?.name || "Services",
    budget: Number(item.budget || 0),
    scheduledTime: item.scheduledTime || item.scheduled_time || null,
  };
};

export const useEmployerOverview = () => {
  const [employerJobs, setEmployerJobs] = useState([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [jobSearch, setJobSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [scheduleFilter, setScheduleFilter] = useState("This week");

  const fetchLiveJobs = useCallback(async () => {
    setIsLoadingJobs(true);
    try {
      const response = await jobService.getMyEmployerJobs();
      const rawItems = Array.isArray(response?.data) ? response.data : response?.data?.items || response?.items || [];
      setEmployerJobs(rawItems.map(formatJob));
    } catch (err) {
      console.warn("Failed to load live employer jobs:", err.message);
      setEmployerJobs([]);
    } finally {
      setIsLoadingJobs(false);
    }
  }, []);

  useEffect(() => { fetchLiveJobs(); }, [fetchLiveJobs]);

  const activeJobs = useMemo(
    () => employerJobs.filter((job) => !["completed", "cancelled"].includes((job.status || "").toLowerCase())),
    [employerJobs],
  );
  const awaitingAction = employerJobs.filter((job) => (job.status || "").toLowerCase().includes("escrow"));
  const completedJobs = employerJobs.filter((job) => (job.status || "").toLowerCase() === "completed");
  const scheduleJobs = employerJobs.filter((job) => (job.status || "").toLowerCase().includes("progress"));
  const filteredActiveJobs = useMemo(() => {
    const search = jobSearch.toLowerCase();
    return activeJobs.filter((job) => {
      const matchesSearch = !jobSearch.trim() || [job.title, job.professional, job.id, job.category].some((value) => value?.toLowerCase().includes(search));
      const matchesStatus = statusFilter === "all" || job.status.toLowerCase() === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [activeJobs, jobSearch, statusFilter]);
  const jobFormatter = (jobs) => jobs.map((job) => ({ "Order ID": job.id, "Job Title": job.title, Professional: job.professional, Status: formatStatusLabel(job.status), Action: job.actionText || "View Details", Budget: job.budget ? `\u20a6${job.budget.toLocaleString()}` : "\u2014" }));

  // Job budgets and textual job states are not an authoritative escrow balance.
  return { employerJobs, isLoadingJobs, activeJobs, awaitingAction, completedJobs, scheduleJobs, escrowTotal: null, filteredActiveJobs, jobSearch, setJobSearch, statusFilter, setStatusFilter, showFilterMenu, setShowFilterMenu, scheduleFilter, setScheduleFilter, fetchLiveJobs, jobFormatter };
};
