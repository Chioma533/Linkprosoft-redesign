import CaseIcon from "../components/icons/CaseIcon.jsx";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiCheckCircle,
  FiStar,
} from "react-icons/fi";
import { useDashboardStore } from "../store/dashboardStore";
import { useAuthStore } from "../store/authStore";
import { profileService } from "../api/services/profileService";
import { projectService } from "../api/services/projectService";
import { useJobFilter } from "./useJobFilter";
import { usePagination } from "./usePagination";
import { PAGINATION } from "../constants/pagination";
import { calculateJobMatchScore, isSkillMatched } from "../utils/matchingEngine";

export default function useBrowseJobs() {
  const { metrics, applyForJob, globalSearchQuery } = useDashboardStore();
  const { user } = useAuthStore();
  const userId = user?.id || user?.userId || user?.data?.id;
  const [matchedJobs, setMatchedJobs] = useState([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [jobsError, setJobsError] = useState("");
  const [proProfile, setProProfile] = useState(null);
  const [proSkills, setProSkills] = useState([]);
  const [selectedSkillId, setSelectedSkillId] = useState("");

  const fetchMatchedJobs = useCallback(async (params = {}) => {
    if (!params.skillId) {
      setMatchedJobs([]);
      setJobsError("");
      setIsLoadingJobs(false);
      return;
    }

    setIsLoadingJobs(true);
    setJobsError("");
    try {
      const jobs = await projectService.getJobs(params);
      setMatchedJobs(Array.isArray(jobs) ? jobs : []);
    } catch (error) {
      console.error("Failed to fetch matched jobs:", error);
      setJobsError(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to load jobs. Please try again.",
      );
      setMatchedJobs([]);
    } finally {
      setIsLoadingJobs(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadProfileAndSkills = async () => {
      setIsLoadingJobs(true);
      try {
        const [profile, skills] = await Promise.all([
          profileService.getMyProfile(),
          userId ? profileService.getUserSkills(userId) : Promise.resolve([]),
        ]);
        if (!isMounted) return;
        if (profile) setProProfile(profile);

        const skillList =
          Array.isArray(skills) && skills.length
            ? skills
            : Array.isArray(profile?.skills) && profile.skills.length
              ? profile.skills
              : Array.isArray(user?.skills) && user.skills.length
                ? user.skills
                : [];
        setProSkills(skillList);

        const primarySkill = skillList.find((skill) => skill.isPrimary) || skillList[0];
        const skillId =
          primarySkill?.skillId ||
          primarySkill?.id ||
          profile?.skillId ||
          user?.skillId ||
          "";
        if (skillId) {
          setSelectedSkillId(skillId);
          await fetchMatchedJobs({ skillId, page: 1, limit: 20 });
        } else {
          setSelectedSkillId("");
          setMatchedJobs([]);
          setIsLoadingJobs(false);
        }
      } catch (error) {
        console.warn("Failed to load professional profile/skills:", error);
        if (isMounted) {
          setSelectedSkillId("");
          setMatchedJobs([]);
          setIsLoadingJobs(false);
        }
      }
    };

    loadProfileAndSkills();
    return () => {
      isMounted = false;
    };
  }, [userId, user, fetchMatchedJobs]);

  const stats = [
    {
      id: "active-jobs",
      title: "Active Jobs",
      value: String(metrics?.activeJobsCount ?? 0),
      icon: CaseIcon,
      iconColor: "text-blue-500",
      iconBg: "bg-blue-50",
    },
    {
      id: "upcoming-jobs",
      title: "Upcoming Jobs",
      value: String(metrics?.upcomingJobsCount ?? 0),
      icon: CaseIcon,
      iconColor: "text-orange-500",
      iconBg: "bg-orange-50",
    },
    {
      id: "completed-jobs",
      title: "Completed Jobs",
      value: String(metrics?.completedJobsCount ?? 0),
      icon: FiCheckCircle,
      iconColor: "text-green-500",
      iconBg: "bg-green-50",
    },
    {
      id: "performance",
      title: "Performance",
      value: `${metrics?.performancePercentage ?? 0}%`,
      icon: FiStar,
      iconColor: "text-amber-500",
      iconBg: "bg-amber-50",
    },
  ];

  const normalizedJobs = useMemo(() => {
    const profileForMatching = {
      ...(proProfile || {}),
      user: proProfile?.user || user || {},
      skills: proSkills.length ? proSkills : proProfile?.skills || [],
    };

    return matchedJobs
      .filter((job) => {
        if (!selectedSkillId) return false;
        const jobSkillId =
          job.skillId ||
          job.skill_id ||
          (job.skill && (job.skill.id || job.skill.skillId));
        if (jobSkillId) {
          return (
            String(jobSkillId).toLowerCase() ===
            String(selectedSkillId).toLowerCase()
          );
        }
        return isSkillMatched(job, proSkills);
      })
      .map((job, index) => {
        const matchResult = calculateJobMatchScore(job, profileForMatching);
        const isDirectSkill = isSkillMatched(job, proSkills);
        return {
          ...job,
          id: job.id || index + 1,
          title: job.title || "Open Job Posting",
          description: job.description || "No description provided.",
          category:
            job.category?.name ||
            job.category ||
            job.skill?.name ||
            "General",
          location: job.location || "Remote / Nigeria",
          budget: Number(job.budget || job.budgetMax || 0),
          client:
            job.client?.fullName ||
            job.client ||
            job.employerName ||
            "Verified Buyer",
          postedAt:
            job.postedAt ||
            (job.createdAt
              ? new Date(job.createdAt).toLocaleDateString()
              : "Recently posted"),
          status: job.status || "Active",
          matchScore: matchResult.totalScore,
          matchTier: matchResult.matchTier,
          isDirectSkillMatch: isDirectSkill || matchResult.isDirectSkillMatch,
        };
      });
  }, [matchedJobs, selectedSkillId, proProfile, proSkills, user]);

  const {
    search,
    setSearch,
    locationFilter,
    setLocationFilter,
    budgetFilter,
    setBudgetFilter,
    ratingFilter,
    setRatingFilter,
    filteredJobs,
  } = useJobFilter(normalizedJobs);

  useEffect(() => {
    if (globalSearchQuery) setSearch(globalSearchQuery);
  }, [globalSearchQuery, setSearch]);

  const { pagination, currentItems, handlePageChange } = usePagination(
    filteredJobs,
    PAGINATION.BROWSE_JOBS,
  );

  const handleFilterApply = ({ searchQuery, location, rating, budget }) => {
    setSearch(searchQuery ?? "");
    setLocationFilter(location ?? "");
    setRatingFilter(rating ?? "");
    setBudgetFilter(budget ?? "");
  };

  const resetFilters = () => {
    setSearch("");
    setLocationFilter("");
    setBudgetFilter("");
    setRatingFilter("");
  };

  return {
    user,
    applyForJob,
    stats,
    proSkills,
    selectedSkillId,
    isLoadingJobs,
    jobsError,
    fetchMatchedJobs,
    search,
    locationFilter,
    budgetFilter,
    ratingFilter,
    setSearch,
    setLocationFilter,
    setBudgetFilter,
    setRatingFilter,
    handleFilterApply,
    resetFilters,
    filteredJobs,
    pagination,
    currentItems,
    handlePageChange,
  };
}
