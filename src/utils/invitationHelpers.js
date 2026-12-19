export const getAssignmentId = (job) =>
  job?.assignmentId || job?.assignment_id || job?.assignment?.id || null;

export const getAssignmentStatus = (job) => {
  const raw = job?.assignmentStatus || job?.assignment_status || job?.assignment?.status || "";
  return String(raw).trim().toLowerCase();
};

export const isPendingInvitation = (job) =>
  getAssignmentStatus(job) === "invited" && Boolean(getAssignmentId(job));

/**
 * Splits a professional's `myJobs` array into pending project invitations
 * (`assignmentStatus === 'invited'`) and contracted/other jobs.
 */
export const partitionProfessionalJobs = (jobs = []) => {
  const list = Array.isArray(jobs) ? jobs : [];
  const pendingInvitations = [];
  const contractedJobs = [];

  for (const job of list) {
    if (isPendingInvitation(job)) {
      pendingInvitations.push(job);
    } else {
      contractedJobs.push(job);
    }
  }

  return { pendingInvitations, contractedJobs };
};
