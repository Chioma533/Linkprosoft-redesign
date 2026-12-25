import CaseIcon from "../../components/icons/CaseIcon.jsx";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { FiMapPin, FiArrowLeft, FiAlertTriangle, FiSend, FiUser, FiUpload, FiX } from "react-icons/fi";
import { useDashboardStore } from "../../store/dashboardStore";
import { useMessaging } from "../../hooks/useMessaging";
import { useMessagingStore } from "../../store/messagingStore";
import { SOCKET_EVENTS } from "../../constants/messagingConstants";
import { socketManager } from "../../utils/socketManager";
import { formatCurrency } from "../../utils/formatCurrency";
import ProjectModals from "../../components/ui/ProjectModals";
import { toast } from "react-hot-toast";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import DisputeEvidenceUploader from "../../components/common/DisputeEvidenceUploader";
import mediaService from "../../api/services/mediaService";
import disputeService from "../../api/services/disputeService";
import { walletService } from "../../api/services/walletService";
import { projectService } from "../../api/services/projectService";

import { getAssignmentId, isPendingInvitation } from "../../utils/invitationHelpers";
import { formatStatusLabel } from "../../utils/status";

const PROJECT_MEDIA_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
];
const MAX_PROJECT_MEDIA_SIZE = 10 * 1024 * 1024;

const getEmployerId = (job) => {
  return (
    job?.employerId || job?.employer_id || job?.clientId || job?.client_id ||
    job?.assignment?.employerId || job?.assignment?.employer_id ||
    job?.assignment?.clientId || job?.assignment?.client_id ||
    job?.employer?.id || job?.employer?.userId || job?.employer?.user_id || job?.employer?.user?.id ||
    job?.client?.id || job?.client?.userId || job?.client?.user_id || job?.client?.user?.id ||
    job?.assignment?.employer?.id || job?.assignment?.employer?.userId ||
    job?.assignment?.client?.id || job?.assignment?.client?.userId
  );
};

const messageTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};

const galleryMediaUrl = (item) => item?.url || item?.mediaUrl || item?.media_url || item?.media?.url;

const ProjectDetailsSubpage = () => {
  const { selectedJob, previousTab, setActiveTab, setSelectedJob, respondToInvitation, fetchMyJobs, fetchMetrics } = useDashboardStore();
  const {
    currentUser,
    loadThreads,
    startConversation,
    setActiveThread,
    loadMessages,
    sendMessage,
    messages,
    messagesLoading,
    messagesError,
    sendingMessage,
  } = useMessaging();
  const assignmentId = selectedJob ? getAssignmentId(selectedJob) : null;
  const isInvitedAssignment = selectedJob ? isPendingInvitation(selectedJob) : false;
  const employerId = getEmployerId(selectedJob);
  const employerName =
    selectedJob?.client?.fullName || selectedJob?.client?.name ||
    selectedJob?.employer?.fullName || selectedJob?.employer?.name ||
    selectedJob?.employerName || selectedJob?.client || "Direct Client";
  const galleryInputRef = useRef(null);
  const [respondingAction, setRespondingAction] = useState(null);
  const [isMutatingAssignment, setIsMutatingAssignment] = useState(false);
  const [assignmentEscrow, setAssignmentEscrow] = useState(null);
  const [isEscrowLoading, setIsEscrowLoading] = useState(false);
  const [escrowError, setEscrowError] = useState("");
  const [confirmingDecline, setConfirmingDecline] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // null, 'confirm-submit', 'success-submit', 'confirm-cancel', 'success-cancel'
  const [isDisputeModalOpen, setIsDisputeModalOpen] = useState(false);
  const [disputeReason, setDisputeReason] = useState("");
  const [disputeEvidence, setDisputeEvidence] = useState([]);
  const [createdDisputeId, setCreatedDisputeId] = useState(null);
  const [isSubmittingDispute, setIsSubmittingDispute] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [projectThreadId, setProjectThreadId] = useState(null);
  const [isConversationLoading, setIsConversationLoading] = useState(false);
  const [conversationError, setConversationError] = useState("");
  const [gallery, setGallery] = useState([]);
  const [isGalleryLoading, setIsGalleryLoading] = useState(false);
  const [galleryError, setGalleryError] = useState("");
  const [isUploadingProjectMedia, setIsUploadingProjectMedia] = useState(false);

  const loadAssignmentEscrow = useCallback(async () => {
    if (!assignmentId) {
      setAssignmentEscrow(null);
      setIsEscrowLoading(false);
      setEscrowError("");
      return;
    }

    setIsEscrowLoading(true);
    setEscrowError("");
    try {
      const escrows = await walletService.getWalletEscrows(100, assignmentId);
      setAssignmentEscrow(
        escrows.find((escrow) => String(escrow.assignmentId) === String(assignmentId)) || null,
      );
    } catch (error) {
      setAssignmentEscrow(null);
      setEscrowError(error?.response?.data?.message || error?.message || "Unable to load assignment escrow.");
    } finally {
      setIsEscrowLoading(false);
    }
  }, [assignmentId]);

  useEffect(() => {
    loadAssignmentEscrow();
  }, [loadAssignmentEscrow]);

  useEffect(() => {
    if (!assignmentId || isInvitedAssignment) {
      setGallery([]);
      setGalleryError("");
      setIsGalleryLoading(false);
      return undefined;
    }

    let cancelled = false;
    setIsGalleryLoading(true);
    setGalleryError("");
    projectService.getAssignmentGallery(assignmentId)
      .then((items) => {
        if (!cancelled) setGallery(items);
      })
      .catch((error) => {
        if (!cancelled) {
          setGalleryError(error?.response?.data?.message || error?.message || "Unable to load project files.");
        }
      })
      .finally(() => {
        if (!cancelled) setIsGalleryLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [assignmentId, isInvitedAssignment]);

  useEffect(() => {
    if (!employerId || !currentUser?.id || isInvitedAssignment) {
      setProjectThreadId(null);
      setIsConversationLoading(false);
      if (!isInvitedAssignment) setConversationError("Employer messaging is unavailable for this project.");
      return undefined;
    }

    let cancelled = false;
    let joinedThreadId = null;
    setIsConversationLoading(true);
    setConversationError("");

    const openEmployerConversation = async () => {
      try {
        await loadThreads(currentUser.id);
        if (cancelled) return;

        const existingThread = useMessagingStore.getState().threads.find((thread) => {
          const participantIds = [
            thread.participant1Id,
            thread.participant2Id,
            thread.participant?.id,
            thread.participant1?.id,
            thread.participant2?.id,
            ...(Array.isArray(thread.participants) ? thread.participants.map((participant) => participant.id) : []),
          ];
          return participantIds.some((id) => id != null && String(id) === String(employerId));
        });
        const thread = existingThread || await startConversation({
          id: employerId,
          fullName: employerName,
        });
        if (cancelled) return;
        if (!thread?.id) throw new Error("Unable to open the employer conversation.");

        setProjectThreadId(thread.id);
        setActiveThread(thread.id);
        socketManager.emit(SOCKET_EVENTS.JOIN_THREAD, { threadId: thread.id });
        joinedThreadId = thread.id;
        await loadMessages(thread.id, 1, currentUser.id);
        if (cancelled) return;
        await markConversationRead(thread.id);
      } catch (error) {
        if (!cancelled) {
          setProjectThreadId(null);
          setConversationError(error?.response?.data?.message || error?.message || "Unable to load project messages.");
        }
      } finally {
        if (!cancelled) setIsConversationLoading(false);
      }
    };

    const markConversationRead = async (threadId) => {
      try {
        await useMessagingStore.getState().markThreadAsRead(threadId);
      } catch (error) {
        toast.error(error?.response?.data?.message || "Unable to mark the conversation as read.");
      }
    };

    openEmployerConversation();
    return () => {
      cancelled = true;
      if (joinedThreadId) {
        socketManager.emit(SOCKET_EVENTS.LEAVE_THREAD, { threadId: joinedThreadId });
      }
    };
  }, [
    employerId,
    employerName,
    currentUser?.id,
    isInvitedAssignment,
    loadThreads,
    startConversation,
    setActiveThread,
    loadMessages,
  ]);

  if (!selectedJob) {
    return (
      <div className="py-20 px-4 rounded-3xl bg-white border border-gray-100/60 flex flex-col items-center justify-center text-center ">
        <div className="text-[#016EA6] mb-3 flex items-center justify-center">
          <CaseIcon className="w-8 h-8" />
        </div>
        <h3 className="text-base font-bold text-gray-900 mb-1">No Project Selected</h3>
        <p className="text-xs text-gray-400 max-w-sm mb-6">
          Please select an active contract from your jobs list to view milestones, escrow details, and communications.
        </p>
        <button
          onClick={() => setActiveTab("my-jobs")}
          className="px-6 py-2.5 bg-[#016EA6] hover:bg-[#061EA6] text-white rounded-full text-xs font-bold transition-all cursor-pointer "
        >
          View My Contracted Jobs
        </button>
      </div>
    );
  }

  const handleInvitationResponse = async (decision) => {
    if (!assignmentId || respondingAction) return;
    setRespondingAction(decision);
    try {
      await respondToInvitation(assignmentId, decision);
      setConfirmingDecline(false);
      if (decision === "accept") {
        toast.success("Project invitation accepted.");
      } else {
        setActiveTab("my-jobs");
        toast.success("Project invitation declined.");
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          `Unable to ${decision} this project invitation. Please check its current status.`
      );
    } finally {
      setRespondingAction(null);
    }
  };

  const job = {
    id: selectedJob.id || "job-1",
    orderId: selectedJob.orderId || selectedJob.order_id || `ORD-${String(selectedJob.id).slice(0, 6)}`,
    title: selectedJob.title || selectedJob.jobTitle || "Contracted Project",
    image:
      selectedJob.thumbnailUrl ||
      selectedJob.imageUrl ||
      selectedJob.coverImageUrl ||
      selectedJob.image?.url ||
      "",
    category: selectedJob.skill?.name || selectedJob.category?.name || selectedJob.category || selectedJob.skill?.category || "General Service",
    location: selectedJob.location || "Lekki, Lagos",
    budget: Number(selectedJob.budget || selectedJob.totalAmount || 0),
    client: selectedJob.client?.fullName || selectedJob.client?.name || selectedJob.client || selectedJob.employerName || "Direct Client",
    status: selectedJob.status || "In Progress"
  };
  const escrowAmountMinor = Number(assignmentEscrow?.heldMinor);
  const escrowAmountLabel = assignmentEscrow && Number.isSafeInteger(escrowAmountMinor)
    ? formatCurrency(escrowAmountMinor / 100)
    : isEscrowLoading
      ? "Loading..."
      : escrowError
        ? "Unavailable"
        : "No active escrow";
  const escrowStatusLabel = isEscrowLoading
    ? "Checking..."
    : escrowError
      ? "Unavailable"
      : assignmentEscrow
        ? assignmentEscrow.status === "held" ? "Held in Escrow" : formatStatusLabel(assignmentEscrow.status)
        : isInvitedAssignment ? "Awaiting response" : "Awaiting funding";

  const handleSendChatMessage = async (e) => {
    e.preventDefault();
    const content = chatMessage.trim();
    if (!content) return;
    if (!projectThreadId) {
      toast.error(conversationError || "The employer conversation is not ready yet.");
      return;
    }
    try {
      await sendMessage(projectThreadId, content);
      setChatMessage("");
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || "Unable to send your message.");
    }
  };

  const handleProjectMediaUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!PROJECT_MEDIA_TYPES.includes(file.type)) {
      toast.error("Choose a JPG, PNG, WebP, GIF, MP4, WebM, or MOV file.");
      return;
    }
    if (file.size > MAX_PROJECT_MEDIA_SIZE) {
      toast.error("Project photos and videos must be 10 MB or smaller.");
      return;
    }
    if (!assignmentId) {
      toast.error("This project is missing its assignment reference.");
      return;
    }

    setIsUploadingProjectMedia(true);
    try {
      const uploaded = await projectService.uploadAssignmentGalleryFile(assignmentId, file);
      if (uploaded && typeof uploaded === "object") {
        setGallery((current) => [uploaded, ...current]);
      } else {
        setGallery(await projectService.getAssignmentGallery(assignmentId));
      }
      toast.success("Project work uploaded.");
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || "Unable to upload project work.");
    } finally {
      setIsUploadingProjectMedia(false);
    }
  };

  const handleOpenDispute = async (e) => {
    e.preventDefault();
    if (!disputeReason.trim()) {
      toast.error("Please enter the reason for the dispute.");
      return;
    }

    setIsSubmittingDispute(true);
    try {
      if (!assignmentId || !API_PATHS.ASSIGNMENTS.DISPUTE_SATISFACTION) {
        throw new Error("This project is missing its assignment reference. Return to My Jobs and select the contract again.");
      }

      let disputeId = createdDisputeId;
      if (!disputeId) {
        const res = await axiosInstance.patch(API_PATHS.ASSIGNMENTS.DISPUTE_SATISFACTION(assignmentId), {
          reason: disputeReason,
        });
        disputeId = res.data?.data?.dispute?.id || res.data?.data?.id;
        if (!disputeId) throw new Error("The dispute was not confirmed by the server. Please try again.");
        setCreatedDisputeId(disputeId);
      }

      // Upload and link any supporting evidence
      const failedEvidence = [];
      if (disputeEvidence.length > 0) {
        for (let i = 0; i < disputeEvidence.length; i++) {
          try {
            const { mediaId } = await mediaService.uploadFile(disputeEvidence[i].file, "dispute_evidence");
            if (disputeId) {
              await disputeService.submitEvidence(disputeId, {
                mediaId,
                caption: disputeEvidence[i].caption,
                sortOrder: i,
              });
            }
          } catch (evErr) {
            console.warn("Evidence upload failed:", evErr);
            failedEvidence.push(disputeEvidence[i]);
          }
        }
      }

      if (failedEvidence.length > 0) {
        setDisputeEvidence(failedEvidence);
        toast.error("Your dispute was created, but some evidence could not be uploaded. Please retry the remaining files.");
        return;
      }

      toast.success("Dispute submitted with supporting evidence. Our administrative mediation team has been notified.");
      setIsDisputeModalOpen(false);
      setDisputeReason("");
      setDisputeEvidence([]);
      setCreatedDisputeId(null);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Unable to submit the dispute. Your details have been kept so you can retry.");
    } finally {
      setIsSubmittingDispute(false);
    }
  };

  const handleConfirmSubmit = async () => {
    if (!assignmentId || isMutatingAssignment) {
      if (!assignmentId) toast.error("No assignment found for this project.");
      return;
    }
    setIsMutatingAssignment(true);
    try {
      const updated = await projectService.submitAssignment(assignmentId);
      const nextStatus = updated?.status || "completed";
      setSelectedJob({
        ...selectedJob,
        assignmentStatus: nextStatus,
        status: nextStatus,
        assignment: {
          ...(selectedJob.assignment || {}),
          ...(updated || {}),
          id: assignmentId,
          status: nextStatus,
        },
      });
      await Promise.allSettled([fetchMyJobs(), fetchMetrics()]);
      setActiveModal("success-submit");
      toast.success("Project submitted for employer review.");
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to submit this project. Please try again."
      );
    } finally {
      setIsMutatingAssignment(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!assignmentId || isMutatingAssignment) {
      if (!assignmentId) toast.error("No assignment found for this project.");
      return;
    }
    setIsMutatingAssignment(true);
    try {
      const updated = await projectService.cancelAssignment(assignmentId);
      const nextStatus = updated?.status || "cancelled";
      setSelectedJob({
        ...selectedJob,
        assignmentStatus: nextStatus,
        status: nextStatus,
        assignment: {
          ...(selectedJob.assignment || {}),
          ...(updated || {}),
          id: assignmentId,
          status: nextStatus,
        },
      });
      await Promise.allSettled([fetchMyJobs(), fetchMetrics()]);
      setActiveModal("success-cancel");
      toast.success("Project cancelled.");
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to cancel this project. Please try again."
      );
    } finally {
      setIsMutatingAssignment(false);
    }
  };

  const assignmentStatusLower = String(
    selectedJob.assignmentStatus || selectedJob.assignment?.status || selectedJob.status || ""
  ).toLowerCase();
  const isCompletedOrCancelled = ["completed", "cancelled", "rejected"].includes(assignmentStatusLower);
  const projectMessages = messages.filter(
    (message) => !message.threadId || String(message.threadId) === String(projectThreadId)
  );

  return (
    <div className="space-y-8 animate-fade-in relative pb-10">
      {/* Back Navigation Bar */}
      {/**
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveTab(previousTab || "my-jobs")}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 border border-gray-100/80 rounded-full text-xs font-bold text-gray-700 transition-all  cursor-pointer"
        >
          <FiArrowLeft className="w-3.5 h-3.5" />
          <span>Back to {previousTab === "overview" ? "Overview" : "My Jobs"}</span>
        </button>

        <span className="text-xs font-semibold text-gray-400">Order ID: {job.orderId}</span>
      </div>
 */}
      {/* Top Header Card */}
      <div className="grid grid-cols-[64px_minmax(0,1fr)_88px] items-center gap-2 rounded-3xl border border-gray-100/50 bg-white p-2.5  sm:grid-cols-[104px_minmax(0,1fr)_160px] sm:gap-5 sm:p-5">
        {job.image ? (
          <img src={job.image} alt="" className="h-16 w-16 shrink-0 rounded-[20px] border border-gray-100 object-cover sm:h-[104px] sm:w-[104px]" />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[20px] border border-gray-100 bg-[#EBF3FA] text-[#016EA6] sm:h-[104px] sm:w-[104px]">
            <CaseIcon className="h-8 w-8 sm:h-12 sm:w-12" aria-hidden="true" />
          </div>
        )}

        <div className="min-w-0 self-center space-y-1.5 sm:space-y-2">
          <h2 className="text-[13px] font-bold leading-tight text-gray-900 sm:text-xl">{job.title}</h2>
          <div className="text-[9px] font-semibold text-gray-400 sm:text-xs">
            <span>ID: {job.orderId} · {job.category}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[8px] font-semibold text-gray-400 sm:gap-4 sm:pt-1 sm:text-[10px]">
            <span className="flex items-center gap-1">
              <FiUser className="h-3 w-3 text-[#016EA6]" />
              <span>{job.client}</span>
            </span>
            <span className="flex items-center gap-1">
              <FiMapPin className="w-3.5 h-3.5 text-gray-400" />
              <span>{job.location}</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="text-[#016EA6] font-bold text-xs">₦</span>
              <span className="font-bold text-gray-800">{formatCurrency(job.budget)}</span>
            </span>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-2 sm:min-w-[160px] sm:gap-2.5 sm:self-center">
          <span className="w-full rounded-full bg-orange-50 px-1.5 py-1 text-center text-[8px] font-bold leading-tight text-orange-500 sm:px-2.5 sm:text-[10px]">
            {formatStatusLabel(job.status === "Active" ? "In Progress" : job.status)}
          </span>
          {isInvitedAssignment ? (
            <>
              <button
                type="button"
                disabled={Boolean(respondingAction)}
                onClick={() => handleInvitationResponse("accept")}
                className="w-full bg-[#016EA6] hover:bg-[#01507B] text-white py-2 px-1.5 rounded-full text-[8px] leading-tight font-bold transition-all cursor-pointer text-center disabled:opacity-50 sm:py-2.5 sm:px-4 sm:text-xs"
              >
                {respondingAction === "accept" ? "Accepting..." : "Accept Invitation"}
              </button>
              <button
                type="button"
                disabled={Boolean(respondingAction)}
                onClick={() => setConfirmingDecline(true)}
                className="w-full bg-red-50 hover:bg-red-100 text-red-600 py-2 px-1.5 rounded-full text-[8px] leading-tight font-bold transition-all cursor-pointer text-center disabled:opacity-50 sm:py-2.5 sm:px-4 sm:text-xs"
              >
                {respondingAction === "decline" ? "Declining..." : "Decline Invitation"}
              </button>
              {confirmingDecline && (
                <div className="rounded-2xl border border-red-100 bg-red-50/70 p-3 space-y-2 text-center">
                  <p className="text-[11px] font-medium text-red-700">
                    Decline this invitation?
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={Boolean(respondingAction)}
                      onClick={() => handleInvitationResponse("decline")}
                      className="flex-1 rounded-full bg-red-600 hover:bg-red-700 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer disabled:opacity-50"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(respondingAction)}
                      onClick={() => setConfirmingDecline(false)}
                      className="flex-1 rounded-full border border-red-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-gray-700 cursor-pointer"
                    >
                      Keep
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <button
                onClick={() => setActiveModal("confirm-submit")}
                disabled={!assignmentId || isCompletedOrCancelled || isMutatingAssignment}
                className="w-full bg-sky-50 hover:bg-[#016EA6] text-[#016EA6] hover:text-white py-2 px-1.5 rounded-full text-[8px] leading-tight font-bold transition-all cursor-pointer text-center disabled:opacity-50 disabled:cursor-not-allowed sm:py-2.5 sm:px-4 sm:text-xs"
              >
                {assignmentStatusLower === "completed" ? "Submitted for Review" : "Submit Project"}
              </button>
              <button
                onClick={() => setActiveModal("confirm-cancel")}
                disabled={!assignmentId || isCompletedOrCancelled || isMutatingAssignment}
                className="w-full bg-red-50 hover:bg-red-100 text-red-500 py-2 px-1.5 rounded-full text-[8px] leading-tight font-bold transition-all cursor-pointer text-center disabled:opacity-50 disabled:cursor-not-allowed sm:py-2.5 sm:px-4 sm:text-xs"
              >
                {assignmentStatusLower === "cancelled" ? "Project Cancelled" : "Cancel Project"}
              </button>
              <button
                onClick={() => setIsDisputeModalOpen(true)}
                className="w-full bg-amber-50 hover:bg-amber-100 text-amber-600 py-2 px-1.5 rounded-full text-[8px] leading-tight font-bold transition-all cursor-pointer text-center sm:py-2.5 sm:px-4 sm:text-xs"
              >
                Open Dispute
              </button>
            </>
          )}
        </div>
      </div>

      {/* Escrow Banner */}
      <div className="relative isolate min-h-[132px] overflow-hidden rounded-[40px] bg-gradient-to-br from-[#016EA6] to-[#014f7a] p-3 text-white sm:min-h-[150px] sm:rounded-[56px] sm:p-6 md:rounded-3xl">
        <img src="/secure_wallet_illaustration_updated.png" alt="" aria-hidden="true" className="pointer-events-none absolute -bottom-2 -left-1 z-0 w-[92px] object-contain sm:-left-4 sm:-bottom-3 sm:w-36" />
        <div className="relative z-10 grid min-h-[108px] items-center gap-2 pl-[82px] sm:min-h-[102px] sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-3 sm:pl-28">
          <div className="min-w-0">
            <span className="text-[10px] font-semibold leading-tight text-sky-100 sm:text-xs">Project Payment</span>
            <span className="mt-1 block text-[8px] font-medium text-sky-100/90 sm:text-[10px]">Total Project Budget</span>
            <h2 className="mt-0.5 text-base font-extrabold tracking-tight sm:text-2xl">{job.budget > 0 ? formatCurrency(job.budget) : "Unavailable"}</h2>
          </div>
          <div className="flex w-fit max-w-full flex-wrap gap-1.5 sm:grid sm:grid-cols-2 sm:gap-2 sm:min-w-[270px]">
            <div className="w-fit max-w-full flex-none rounded-[14px] bg-[#004D70]/80 px-2 py-1.5 sm:min-w-0 sm:rounded-2xl sm:px-3 sm:py-2">
              <span className="block text-[7px] text-sky-100 sm:text-[9px]">Escrow held</span>
              <span className="mt-0.5 block truncate text-[8px] font-bold sm:text-xs">{escrowAmountLabel}</span>
            </div>
            <div className="w-fit max-w-full flex-none rounded-[14px] bg-[#004D70]/80 px-2 py-1.5 sm:min-w-0 sm:rounded-2xl sm:px-3 sm:py-2">
              <span className="block text-[7px] text-sky-100 sm:text-[9px]">Status</span>
              <span className="mt-0.5 block truncate text-[8px] font-bold sm:text-xs">{escrowStatusLabel}</span>
            </div>
          </div>
        </div>
        {escrowError && <button type="button" onClick={loadAssignmentEscrow} className="relative z-10 ml-[82px] mt-1 text-[9px] font-semibold underline sm:ml-28">Retry escrow status</button>}
      </div>

      {/* Progress Gallery & Message Box (hidden while awaiting invitation response) */}
      {isInvitedAssignment ? (
        <section className="rounded-3xl border border-indigo-100 bg-indigo-50/60 p-6 space-y-2">
          <h3 className="text-sm font-bold text-gray-900">Awaiting your response</h3>
          <p className="text-xs leading-relaxed text-gray-600">
            Accept this invitation to confirm your availability. Once accepted, the employer will be prompted to fund escrow before work begins. Project submission, disputes, and milestone tracking unlock after acceptance.
          </p>
          {selectedJob.description && (
            <p className="pt-2 text-xs leading-relaxed text-gray-700 whitespace-pre-line">
              {selectedJob.description}
            </p>
          )}
        </section>
      ) : (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
        <div className="rounded-3xl border border-gray-100/50 bg-white p-4  sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900">Proof of Work Gallery</h3>
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
              className="hidden"
              onChange={handleProjectMediaUpload}
            />
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              disabled={isUploadingProjectMedia}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#016EA6] hover:bg-[#015582] text-white text-xs font-bold rounded-full transition-colors cursor-pointer disabled:opacity-60"
            >
              <FiUpload className="w-3.5 h-3.5" />
              {isUploadingProjectMedia ? "Uploading..." : "Upload work"}
            </button>
          </div>
          {gallery.length > 0 ? (
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {gallery.map((item, index) => {
                const url = galleryMediaUrl(item);
                const mediaType = item?.mimeType || item?.contentType || item?.type || "";
                const isVideo = mediaType.startsWith("video/") || /\.(mp4|webm|mov)(?:$|\?)/i.test(url || "");
                return (
                  <div key={item.id || item.mediaId || url || index} className="overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                    {url && isVideo ? (
                      <video src={url} controls className="aspect-square w-full object-cover sm:aspect-video" aria-label={item.caption || "Project work video"} />
                    ) : url ? (
                      <img src={url} alt={item.caption || "Project work"} className="aspect-square w-full object-cover sm:aspect-video" />
                    ) : (
                      <p className="p-3 text-xs text-gray-500">Media preview unavailable.</p>
                    )}
                    {item.caption && <p className="px-2 py-1.5 text-[10px] text-gray-500 truncate">{item.caption}</p>}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 px-4 py-10 text-center">
              <CaseIcon className="mx-auto mb-2 h-6 w-6 text-gray-400" aria-hidden="true" />
              <p className="text-xs font-semibold text-gray-600">
                {isGalleryLoading ? "Loading project work..." : galleryError || "No proof of work uploaded yet"}
              </p>
              {!isGalleryLoading && !galleryError && (
                <p className="mt-1 text-[11px] text-gray-400">
                  Project photos shared by the client or professional will appear here.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex min-h-[260px] flex-col justify-between gap-4 rounded-3xl border border-gray-100/50 bg-white p-4  sm:min-h-[340px] sm:gap-6 sm:p-6">
          <div>
            <h3 className="mb-4 text-sm font-bold text-gray-900">Message Box</h3>
            <div className="flex items-center gap-3 border-b border-gray-50 pb-4 mb-4">
              <div className="w-9 h-9 rounded-full overflow-hidden shrink-0 border border-gray-100">
                <div className="flex h-full w-full items-center justify-center bg-[#EBF3FA] text-[#016EA6]">
                  <FiUser className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold text-gray-800 leading-tight">{job.client}</h4>
                <span className="text-[10px] text-green-500 font-semibold">Active on this project</span>
              </div>
            </div>
            <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
              {isConversationLoading && (
                <p className="text-[10px] font-semibold text-gray-400">Loading conversation...</p>
              )}
              {conversationError && !isConversationLoading && (
                <p className="text-[10px] font-semibold text-red-500">{conversationError}</p>
              )}
              {messagesError && projectThreadId && (
                <p className="text-[10px] font-semibold text-red-500">{messagesError}</p>
              )}
              {projectMessages.map((msg) => (
                <div key={msg.id} className="flex flex-col items-start">
                  <div className="bg-gray-50 text-gray-800 text-xs px-4 py-2.5 rounded-2xl rounded-tl-none leading-relaxed max-w-[95%] font-medium">
                    {msg.content || msg.message || msg.text}
                  </div>
                  <span className="text-[8px] font-semibold text-gray-400 mt-1 px-1">{messageTime(msg.createdAt || msg.sentAt || msg.time)}</span>
                </div>
              ))}
              {!isConversationLoading && !conversationError && !messagesLoading && projectMessages.length === 0 && (
                <p className="text-[10px] font-semibold text-gray-400">No messages yet. Send the employer an update.</p>
              )}
            </div>
          </div>

          <form onSubmit={handleSendChatMessage} className="relative">
            <input
              type="text"
              placeholder="Send project update to client..."
              value={chatMessage}
              disabled={sendingMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              className="w-full pl-4 pr-10 py-2.5 bg-gray-50 border border-gray-100 rounded-full text-xs outline-none focus:border-[#016EA6] focus:bg-white transition-all font-medium text-gray-800"
            />
            <button
              type="submit"
              disabled={sendingMessage}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#016EA6] hover:text-[#061EA6] p-1 cursor-pointer"
            >
              <FiSend className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
      )}

      {/* Dispute Modal */}
      {isDisputeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4 animate-fade-in text-gray-800">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative animate-scale-up">
            <button
              onClick={() => setIsDisputeModalOpen(false)}
              className="absolute right-6 top-6 p-2 text-gray-400 hover:text-gray-900 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <FiX className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="text-amber-500 flex items-center justify-center shrink-0">
                <FiAlertTriangle className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900 leading-snug">Open Project Dispute</h3>
                <p className="text-xs text-gray-400 font-medium">Linkprosoft Mediation & Escrow Protection</p>
              </div>
            </div>

            <form onSubmit={handleOpenDispute} className="space-y-4">
              <p className="text-xs text-gray-500 leading-relaxed">
                Your dispute request is sent to the platform for review. Any hold or financial decision will be shown only after the server confirms it.
              </p>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Dispute Reason / Details</label>
                <textarea
                  rows={4}
                  required
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  placeholder="Explain the issue encountered with the client or scope of work..."
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-amber-500 focus:bg-white font-medium text-gray-800 resize-none leading-relaxed"
                />
              </div>

              {/* Supporting Evidence Uploader */}
              <div className="pt-2 border-t border-gray-100">
                <DisputeEvidenceUploader onEvidenceChange={setDisputeEvidence} maxFiles={4} />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsDisputeModalOpen(false)}
                  className="px-5 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-full text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingDispute}
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-full text-xs font-bold transition-all cursor-pointer  disabled:opacity-50"
                >
                  {isSubmittingDispute ? "Submitting..." : "Submit Dispute"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reusable Modal Dialogs */}
      <ProjectModals
        activeModal={activeModal}
        isSubmitting={isMutatingAssignment}
        onClose={() => !isMutatingAssignment && setActiveModal(null)}
        onConfirmSubmit={handleConfirmSubmit}
        onConfirmCancel={handleConfirmCancel}
        onGoToWallet={() => { setActiveModal(null); setActiveTab("wallet"); }}
        onGoBackHome={() => { setActiveModal(null); setActiveTab("overview"); }}
        job={job}
      />
    </div>
  );
};

export default ProjectDetailsSubpage;

