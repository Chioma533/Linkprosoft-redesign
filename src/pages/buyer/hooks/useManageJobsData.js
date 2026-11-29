import { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { jobService } from "../../../api/services/jobService";

const getJobs = (response) => Array.isArray(response?.data)
  ? response.data
  : response?.data?.items || response?.items || [];

const getApplications = (response) => {
  const payload = response?.data?.applications ||
    response?.data?.items ||
    response?.data?.data?.applications ||
    response?.data?.data?.items ||
    response?.data ||
    response?.applications ||
    response?.items ||
    response ||
    [];
  return Array.isArray(payload) ? payload : [];
};

const isOpenJob = (job) => {
  const status = (job.status || "").toLowerCase();
  return ["posted", "draft", "awaiting offers", "active", "open"].includes(status);
};

const isIncompleteJob = (job) => !["completed", "in_progress", "in progress"].includes((job.status || "").toLowerCase());

const normalizeOffer = (application, index, job) => {
  const applicant = application.professional || application.applicant || application.user || application;
  const role = applicant.profession || applicant.role || "Craftsman";
  const price = Number(
    application.bidAmount ??
      application.bid_amount ??
      application.amount ??
      (applicant.hourlyRate ? applicant.hourlyRate * 8 : job.budget),
  );
  const rating = Number(applicant.avgRating || applicant.rating || 5);
  return {
    id: applicant.id || application.professionalId || application.professional_id || application.userId || `applicant-${index + 1}`,
    applicationId: application.id || application.applicationId || application.application_id,
    professionalId: applicant.id || application.professionalId || application.professional_id || application.userId,
    candidateData: applicant,
    name: applicant.firstName && applicant.lastName
      ? `${applicant.firstName} ${applicant.lastName}`
      : applicant.fullName || applicant.full_name || applicant.name || "Specialist Professional",
    role,
    verified: true,
    rating: Math.min(Math.max(Math.round(rating), 1), 5),
    reviewCount: Number(applicant.totalReviews || applicant.reviewCount || 12),
    summary: application.coverLetter || application.cover_letter || applicant.bio ||
      `Experienced ${role} specializing in custom requirements and quality delivery.`,
    location: applicant.location || "Available to Start",
    delivery: application.estimatedDeliveryDays ? `${application.estimatedDeliveryDays} days delivery` : "2-3 days delivery",
    price: Number.isFinite(price) && price > 0 ? price.toLocaleString() : "",
  };
};

export const useManageJobsData = () => {
  const [latestJob, setLatestJob] = useState(null);
  const [offers, setOffers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingOffers, setIsLoadingOffers] = useState(false);

  const fetchEmployerData = useCallback(async () => {
    setIsLoading(true);
    try {
      const jobs = getJobs(await jobService.getMyEmployerJobs());
      const pendingJob = jobs.find(isOpenJob) || jobs.find(isIncompleteJob) || null;
      setLatestJob(pendingJob);
      if (!pendingJob) {
        setOffers([]);
        setIsLoadingOffers(false);
        return;
      }

      setIsLoadingOffers(true);
      try {
        const response = await jobService.getJobApplications(pendingJob.id, {
          status: "pending",
          page: 1,
          limit: 20,
        });
        setOffers(getApplications(response).map((application, index) => normalizeOffer(application, index, pendingJob)));
      } catch (error) {
        console.warn("Failed to load offers for job:", error.message);
        setOffers([]);
      } finally {
        setIsLoadingOffers(false);
      }
    } catch (error) {
      console.error("Failed to load employer jobs:", error);
      toast.error("Failed to load employer jobs");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployerData();
  }, [fetchEmployerData]);

  return { latestJob, offers, isLoading, isLoadingOffers, fetchEmployerData };
};
