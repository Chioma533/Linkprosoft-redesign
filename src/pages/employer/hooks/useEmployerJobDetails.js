import { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { jobService } from "../../../api/services/jobService";
import { projectService } from "../../../api/services/projectService";
import { searchService } from "../../../api/services/searchService";
import { calculateJobMatchScore } from "../../../utils/matchingEngine";
import axiosInstance from "../../../utils/axiosInstance";
import { API_PATHS } from "../../../utils/apiPaths";

export const useEmployerJobDetails = (jobId) => {
  const [job, setJob] = useState(null);
  const [matchedPros, setMatchedPros] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMatches, setIsLoadingMatches] = useState(false);
  const [invitingId, setInvitingId] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [gallery, setGallery] = useState([]);
  const [isGalleryLoading, setIsGalleryLoading] = useState(false);
  const [galleryError, setGalleryError] = useState("");

  const loadJobData = useCallback(async () => {
    if (!jobId) {
      setLoadError("Select a real project before viewing details.");
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setLoadError("");
    try {
      const jobResponse = await jobService.getJobById(jobId);
      const jobData = jobResponse?.data || jobResponse;
      setJob(jobData);
      const currentAssignmentId =
        jobData?.assignment?.id || jobData?.assignmentId || jobData?.assignment_id;
      if (currentAssignmentId) {
        setMatchedPros([]);
        setIsLoadingMatches(false);
        return;
      }

      setIsLoadingMatches(true);
      try {
        const matchesResponse = await jobService.getJobMatches(jobId);
        const matchData = matchesResponse?.data || matchesResponse || [];
        let candidates = [];
        if (Array.isArray(matchData) && matchData.length > 0) {
          candidates = matchData;
        } else if (jobData?.skillId || jobData?.skill_id) {
          const searchResponse = await searchService.searchProfessionalsByProfession({
            skills: jobData.skillId || jobData.skill_id,
            limit: 10,
          });
          candidates = searchResponse?.data?.professionals || searchResponse?.data?.items || searchResponse?.data || [];
        }
        const scored = candidates.map((candidate) => ({
          ...candidate,
          matchResult: calculateJobMatchScore(jobData, candidate),
        }));
        scored.sort((first, second) => second.matchResult.totalScore - first.matchResult.totalScore);
        setMatchedPros(scored);
      } catch (error) {
        console.warn("Failed to fetch matches for job:", error.message);
      } finally {
        setIsLoadingMatches(false);
      }
    } catch (error) {
      console.error("Failed to load job details:", error);
      setLoadError(error.response?.data?.message || "Failed to load the selected project.");
      toast.error("Failed to load job details");
    } finally {
      setIsLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    loadJobData();
  }, [loadJobData]);

  const assignmentId =
    job?.assignment?.id || job?.assignmentId || job?.assignment_id || null;

  useEffect(() => {
    if (!assignmentId) {
      setGallery([]);
      setGalleryError("");
      setIsGalleryLoading(false);
      return undefined;
    }

    let active = true;
    setIsGalleryLoading(true);
    setGalleryError("");
    projectService.getAssignmentGallery(assignmentId)
      .then((items) => {
        if (active) setGallery(items);
      })
      .catch((error) => {
        if (active) {
          setGallery([]);
          setGalleryError(
            error.response?.data?.message || error.message || "Unable to load project work.",
          );
        }
      })
      .finally(() => {
        if (active) setIsGalleryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [assignmentId]);

  const handleInviteProfessional = async (candidate) => {
    const professionalId = candidate.id || candidate.userId;
    const rawBudget = Number(job?.budget ?? (candidate.hourlyRate ? candidate.hourlyRate * 8 : NaN));
    const acceptedBudget = Number.isFinite(rawBudget) && rawBudget > 0 ? rawBudget : undefined;
    setInvitingId(professionalId);
    try {
      await axiosInstance.post(API_PATHS.ASSIGNMENTS.CREATE_ASSIGNMENT, {
        jobId: job?.id || jobId,
        professionalId,
        ...(acceptedBudget !== undefined ? { acceptedBudget } : {}),
      });
      toast.success(`Invitation sent to ${candidate.user?.firstName || candidate.name || "professional"}!`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send professional invitation.");
    } finally {
      setInvitingId(null);
    }
  };

  const status = (job?.status || "").toLowerCase();
  const assignmentStatus = String(
    job?.assignment?.status || job?.assignmentStatus || "",
  ).toLowerCase();
  const satisfactionStatus = String(
    job?.assignment?.satisfactionStatus || job?.assignmentSatisfactionStatus || ""
  ).toLowerCase();
  const assignmentWorkCompleted =
    assignmentStatus === "completed" || ["completed", "complete"].includes(status);
  const needsSatisfactionApproval =
    assignmentStatus === "completed" && satisfactionStatus !== "satisfied";
  const isJobCompleted = assignmentWorkCompleted || satisfactionStatus === "satisfied";
  const effectiveStatus = assignmentStatus || status;
  const isJobInProgress =
    !isJobCompleted && ["in_progress", "in progress"].includes(effectiveStatus);
  const displayStatus = isJobCompleted
    ? "Completed"
    : isJobInProgress
      ? "In Progress"
      : job?.status || "Posted";
  const canOpenDispute = Boolean(assignmentId) && needsSatisfactionApproval;

  return {
    job, setJob, matchedPros, isLoading, isLoadingMatches, invitingId, loadError,
    gallery, isGalleryLoading, galleryError,
    handleInviteProfessional, isJobInProgress, isJobCompleted, displayStatus,
    assignmentId, needsSatisfactionApproval, canOpenDispute,
  };
};
