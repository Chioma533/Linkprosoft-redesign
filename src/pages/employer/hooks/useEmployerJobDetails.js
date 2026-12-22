import { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { jobService } from "../../../api/services/jobService";
import { searchService } from "../../../api/services/searchService";
import { calculateJobMatchScore } from "../../../utils/matchingEngine";

export const useEmployerJobDetails = (jobId) => {
  const [job, setJob] = useState(null);
  const [matchedPros, setMatchedPros] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMatches, setIsLoadingMatches] = useState(false);
  const [invitingId, setInvitingId] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [messages, setMessages] = useState([{
    id: 1,
    sender: "System",
    text: "Job created. Match algorithm is currently reviewing matching professionals.",
    time: "Just now",
    isMe: false,
  }]);
  const [inputText, setInputText] = useState("");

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

  const handleSendMessage = (event) => {
    event.preventDefault();
    if (!inputText.trim()) return;
    setMessages((current) => [...current, {
      id: Date.now(),
      sender: "You",
      text: inputText,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isMe: true,
    }]);
    setInputText("");
    toast.success("Message sent!");
  };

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
  const satisfactionStatus = String(
    job?.assignment?.satisfactionStatus || job?.assignmentSatisfactionStatus || ""
  ).toLowerCase();
  const isJobCompleted =
    ["completed", "complete"].includes(status) || satisfactionStatus === "satisfied";
  const isJobInProgress = !isJobCompleted && (status === "in_progress" || status === "in progress");
  const displayStatus = isJobCompleted
    ? "Completed"
    : isJobInProgress
      ? "In Progress"
      : job?.status || "Posted";
  const assignmentId = job?.assignment?.id || job?.assignmentId || job?.assignment_id || null;
  const canOpenDispute = Boolean(assignmentId) && ["completed", "complete"].includes(String(job?.status || "").toLowerCase());

  return {
    job, setJob, matchedPros, isLoading, isLoadingMatches, invitingId, loadError,
    messages, inputText, setInputText, handleSendMessage,
    handleInviteProfessional, isJobInProgress, isJobCompleted, displayStatus,
    assignmentId, canOpenDispute,
  };
};
