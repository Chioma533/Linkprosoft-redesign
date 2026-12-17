import { getNotificationDestination } from "./notificationMapper.js";

export const navigateToNotification = (
  notification,
  {
    role,
    navigate,
    locationPathname,
    setActiveTab,
    setPreviousTab,
    currentTab,
    setSelectedJob,
    myJobs = [],
    setActiveThread,
    fallbackToNotificationsPage = false,
  } = {}
) => {
  const destination = getNotificationDestination(notification, role);

  if (!destination || !destination.path) {
    if (fallbackToNotificationsPage && typeof navigate === "function" && locationPathname !== "/notifications") {
      navigate("/notifications");
      return true;
    }
    return false;
  }

  if (destination.threadId && typeof setActiveThread === "function") {
    setActiveThread(destination.threadId);
  }

  if (destination.tab === "project-details" && typeof setSelectedJob === "function") {
    const matchedJob = (myJobs || []).find(
      (job) =>
        (destination.assignmentId &&
          String(job?.assignmentId || job?.assignment_id || job?.assignment?.id || "") ===
            String(destination.assignmentId)) ||
        (destination.jobId && String(job?.id || job?.jobId || "") === String(destination.jobId))
    );
    if (matchedJob) {
      setSelectedJob(matchedJob);
    }
  }

  if (destination.tab && typeof setActiveTab === "function") {
    if (currentTab && currentTab !== destination.tab && typeof setPreviousTab === "function") {
      setPreviousTab(currentTab);
    }
    setActiveTab(destination.tab);
  }

  if (typeof navigate === "function") {
    navigate(destination.path, { state: destination.state || undefined });
  }

  return true;
};
