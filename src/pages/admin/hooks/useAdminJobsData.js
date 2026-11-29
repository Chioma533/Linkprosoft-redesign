import { useCallback, useEffect, useState } from "react";
import { adminService } from "../../../api/services/adminService";

const normalizeJob = (job) => {
  const status = (job.status || "in_progress").toLowerCase();
  const statusText = {
    completed: "Completed",
    cancelled: "Cancelled",
    disputed: "Disputed",
  }[status] || "In Progress";
  const amount = job.amount || job.budget || job.price || 0;
  const budget = typeof amount === "number"
    ? amount
    : Number(String(amount).replace(/[^\d.-]/g, "")) || 0;
  const client = job.client?.name || (typeof job.client === "string" ? job.client : "Samuel O");

  return {
    id: job.id || job._id || `JOB-${Math.floor(Math.random() * 1000)}`,
    title: job.title || "Job Project",
    client,
    employer: client,
    professional: job.professional?.name || (typeof job.professional === "string" ? job.professional : "Elvis Chioma"),
    category: job.category || "Carpentry",
    amount: typeof amount === "number" ? `₦${amount.toLocaleString()}` : amount,
    budget,
    description: job.description || "No description provided.",
    milestones: Array.isArray(job.milestones) ? job.milestones : [],
    status,
    statusText,
    date: job.createdAt
      ? new Date(job.createdAt).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).toLowerCase()
      : "",
  };
};

export const useAdminJobsData = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [metrics, setMetrics] = useState(null);
  const [jobs, setJobs] = useState([]);

  const fetchJobsData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [metricsRes, jobsRes] = await Promise.allSettled([
        adminService.getJobsMetrics(),
        adminService.getJobs({ page: 1, limit: 20 }),
      ]);

      if (metricsRes.status === "fulfilled" && metricsRes.value?.data) {
        setMetrics(metricsRes.value.data);
      }

      if (jobsRes.status === "fulfilled" && jobsRes.value?.data) {
        const data = jobsRes.value.data;
        const items = data.items || data.jobs || data;
        setJobs(Array.isArray(items) ? items.map(normalizeJob) : []);
      } else {
        setJobs([]);
      }
    } catch (error) {
      console.warn("[AdminJobsSubpage] Error fetching jobs:", error);
      setJobs([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobsData();
  }, [fetchJobsData]);

  return { isLoading, metrics, jobs };
};
