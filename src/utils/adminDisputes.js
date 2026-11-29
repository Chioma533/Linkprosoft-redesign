export const formatDisputeNumber = (value) => {
  if (value === undefined || value === null) return null;
  return typeof value === "number" ? value.toLocaleString() : value;
};

export const formatDisputeCurrency = (value) => {
  if (value === undefined || value === null) return null;
  return typeof value === "number" ? `₦${value.toLocaleString()}` : value;
};

export const formatDisputeTrend = (trend) => {
  if (trend === undefined || trend === null) return "";
  if (typeof trend === "number") {
    return `${trend >= 0 ? "+" : ""}${trend}% this week`;
  }
  return trend;
};

export const normalizeDispute = (dispute) => {
  const rawStatus = String(dispute.status || "open").toLowerCase();
  const rawAmount = dispute.amount ?? dispute.disputedAmount ?? null;
  const disputeId = dispute.id || dispute._id;
  const statusText =
    rawStatus === "resolved"
      ? "Resolved"
      : rawStatus === "review" || rawStatus === "under_review"
        ? "Under Review"
        : "Open";

  return {
    id: disputeId
      ? String(disputeId).startsWith("#")
        ? String(disputeId)
        : `#${disputeId}`
      : "—",
    rawId: disputeId || null,
    jobId: dispute.jobId || dispute.job?.id || null,
    jobTitle: dispute.jobTitle || dispute.job?.title || "Untitled job",
    raisedBy:
      dispute.raisedBy?.name ||
      (typeof dispute.raisedBy === "string" ? dispute.raisedBy : "Unknown"),
    against:
      dispute.against?.name ||
      (typeof dispute.against === "string" ? dispute.against : "Unknown"),
    employer:
      dispute.employer?.name ||
      (typeof dispute.employer === "string" ? dispute.employer : "Unknown"),
    professional:
      dispute.professional?.name ||
      (typeof dispute.professional === "string"
        ? dispute.professional
        : "Unknown"),
    amount:
      typeof rawAmount === "number"
        ? `₦${rawAmount.toLocaleString()}`
        : rawAmount || "—",
    numericAmount: typeof rawAmount === "number" ? rawAmount : null,
    reason: dispute.reason || "Reason unavailable",
    status: rawStatus === "under_review" ? "review" : rawStatus,
    statusText,
    category: dispute.category || dispute.job?.category || null,
    description: dispute.description || dispute.details || null,
    employerEmail: dispute.employer?.email || (typeof dispute.employerEmail === "string" ? dispute.employerEmail : null),
    professionalEmail: dispute.professional?.email || (typeof dispute.professionalEmail === "string" ? dispute.professionalEmail : null),
    date: dispute.createdAt
      ? new Date(dispute.createdAt)
          .toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
          .toLowerCase()
      : "",
  };
};
