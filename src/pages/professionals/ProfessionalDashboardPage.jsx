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
      const existingMatch = (myJobs || []).find(
        (job) =>
          (targetAssignmentId &&
            String(job?.assignmentId || job?.assignment_id || job?.assignment?.id || "") ===
              targetAssignmentId) ||
          (targetJobId && String(job?.id || job?.jobId || "") === targetJobId)
      );

      if (existingMatch && (!navState.isInvitation || existingMatch.assignmentStatus)) {
        setSelectedJob(existingMatch);
        return undefined;
      }

      let cancelled = false;
      const loadTargetProject = async () => {
        const [assignmentRes, jobRes] = await Promise.allSettled([
          targetAssignmentId ? projectService.getAssignmentById(targetAssignmentId) : Promise.resolve(null),
          targetJobId ? jobService.getJobById(targetJobId) : Promise.resolve(null),
        ]);

        if (cancelled) return;

        const assignment =
          assignmentRes.status === "fulfilled"
            ? assignmentRes.value?.assignment ?? assignmentRes.value
            : null;
        const rawJob =
          jobRes.status === "fulfilled"
            ? jobRes.value?.data?.job ?? jobRes.value?.data ?? jobRes.value?.job ?? jobRes.value
            : null;

        let resolvedJob = rawJob;
        const derivedJobId =
          targetJobId ||
          (assignment?.jobId ? String(assignment.jobId) : null) ||
          (assignment?.job_id ? String(assignment.job_id) : null);

        if (!resolvedJob && derivedJobId && !targetJobId) {
          try {
            const fetched = await jobService.getJobById(derivedJobId);
            resolvedJob = fetched?.data?.job ?? fetched?.data ?? fetched?.job ?? fetched;
          } catch {
            resolvedJob = null;
          }
        }

        if (cancelled || (!assignment && !resolvedJob)) return;

        const assignmentStatus = assignment?.status || (navState.isInvitation ? "invited" : null);
        setSelectedJob({
          ...(existingMatch || {}),
          ...(resolvedJob || {}),
          id: resolvedJob?.id || derivedJobId || assignment?.id || targetAssignmentId,
          assignmentId: assignment?.id || targetAssignmentId || existingMatch?.assignmentId,
          assignmentStatus,
          status: assignmentStatus || resolvedJob?.status || existingMatch?.status || "Active",
          title:
            resolvedJob?.title ||
            assignment?.jobTitle ||
            assignment?.job?.title ||
            existingMatch?.title ||
            "Project Assignment",
          budget: Number(
            assignment?.agreedAmount ??
              assignment?.agreed_amount ??
              assignment?.budget ??
              resolvedJob?.budget ??
              existingMatch?.budget ??
              0
          ),
          location: resolvedJob?.location || assignment?.location || existingMatch?.location || "Remote",
          client:
            resolvedJob?.employer ||
            resolvedJob?.client ||
            assignment?.employer ||
            existingMatch?.client ||
            "Client",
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
