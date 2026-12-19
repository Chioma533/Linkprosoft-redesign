import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import OverviewSubpage from "./OverviewSubpage";
import BrowseJobsSubpage from "./BrowseJobsSubpage";
import MyJobsSubpage from "./MyJobsSubpage";
import ApplicationsSubpage from "./ApplicationsSubpage";
import ScheduleSubpage from "./ScheduleSubpage";
import WalletSubpage from "./WalletSubpage";
import ChatSubpage from "./ChatSubpage";
import ProfileSubpage from "./ProfileSubpage";
import PremiumSubpage from "./PremiumSubpage";
import ProjectDetailsSubpage from "./ProjectDetailsSubpage";
import { useDashboardStore } from "../../store/dashboardStore";
import { projectService } from "../../api/services/projectService";
import { jobService } from "../../api/services/jobService";
import SettingsSubpage from "../SettingsSubpage";

// Dynamic subpage router mapper
const DashboardPage = () => {
  const location = useLocation();
  const { activeTab, setActiveTab, myJobs, setSelectedJob } = useDashboardStore();

  useEffect(() => {
    const navState = location.state;
    if (!navState) return undefined;

    if (navState.tab) {
      setActiveTab(navState.tab);
    }

    const targetAssignmentId = navState.assignmentId ? String(navState.assignmentId) : null;
    const targetJobId = navState.jobId ? String(navState.jobId) : null;

    if (navState.tab === "project-details" && (targetAssignmentId || targetJobId)) {
      const findMatch = (list) =>
        (list || []).find(
          (job) =>
            (targetAssignmentId &&
              String(job?.assignmentId || job?.assignment_id || job?.assignment?.id || "") ===
                targetAssignmentId) ||
            (targetJobId && String(job?.id || job?.jobId || "") === targetJobId)
        );

      const existingMatch = findMatch(myJobs);
      if (existingMatch && (!navState.isInvitation || existingMatch.assignmentStatus || existingMatch.assignment?.status)) {
        setSelectedJob(existingMatch);
        return undefined;
      }

      let cancelled = false;
      const loadTargetProject = async () => {
        const fetchedMyJobs = await projectService.getMyJobs().catch(() => []);
        if (cancelled) return;
        const refreshedMatch = findMatch(fetchedMyJobs);
        if (refreshedMatch) {
          setSelectedJob(refreshedMatch);
          return;
        }

        const resolvedJob = targetJobId
          ? await jobService
              .getJobById(targetJobId)
              .then((res) => res?.data?.job ?? res?.data ?? res?.job ?? res)
              .catch(() => null)
          : null;

        if (cancelled || (!resolvedJob && !targetAssignmentId)) return;

        const assignmentStatus = navState.isInvitation ? "invited" : resolvedJob?.assignmentStatus || null;
        setSelectedJob({
          ...(existingMatch || {}),
          ...(resolvedJob || {}),
          id: resolvedJob?.id || targetJobId || targetAssignmentId,
          assignmentId: targetAssignmentId || resolvedJob?.assignmentId || existingMatch?.assignmentId,
          assignmentStatus,
          status: assignmentStatus || resolvedJob?.status || existingMatch?.status || "Active",
          title: resolvedJob?.title || existingMatch?.title || "Project Assignment",
          budget: Number(resolvedJob?.budget ?? existingMatch?.budget ?? 0),
          location: resolvedJob?.location || existingMatch?.location || "Remote",
          client: resolvedJob?.employer || resolvedJob?.client || existingMatch?.client || "Client",
        });
      };

      loadTargetProject();
      return () => {
        cancelled = true;
      };
    }

    return undefined;
  }, [location.state, myJobs, setActiveTab, setSelectedJob]);

  const renderActiveSubpage = () => {
    switch (activeTab) {
      case "overview":
        return <OverviewSubpage />;
      case "browse-jobs":
        return <BrowseJobsSubpage />;
      case "my-jobs":
        return <MyJobsSubpage />;
      case "applications":
        return <ApplicationsSubpage />;
      case "schedule":
        return <ScheduleSubpage />;
      case "wallet":
        return <WalletSubpage />;
      case "chat":
        return <ChatSubpage />;
      case "profile":
        return <ProfileSubpage />;
      case "settings":
        return <SettingsSubpage />;
      case "premium":
        return <PremiumSubpage />;
      case "project-details":
        return <ProjectDetailsSubpage />;
      default:
        return <OverviewSubpage />;
    }
  };

  return (
    <DashboardLayout>
      {renderActiveSubpage()}
    </DashboardLayout>
  );
};

export default DashboardPage;
