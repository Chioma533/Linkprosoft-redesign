import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useMessaging } from "../../hooks/useMessaging";
import { useMessagingStore } from "../../store/messagingStore";
import { SOCKET_EVENTS } from "../../constants/messagingConstants";
import { socketManager } from "../../utils/socketManager";
import axiosInstance from "../../utils/axiosInstance";
import { walletService } from "../../api/services/walletService";
import { API_PATHS } from "../../utils/apiPaths";
import { useEmployerJobDetails } from "./hooks/useEmployerJobDetails";
import EmployerJobOverview from "./components/EmployerJobOverview";
import MatchedProfessionals from "./components/MatchedProfessionals";
import EmployerProjectProgress from "./components/EmployerProjectProgress";
import EmployerCompletionModal from "./components/EmployerCompletionModal";

const EmployerJobDetailsSubpage = ({ jobId, onBack, onOpenDispute }) => {
  const navigate = useNavigate();
  const details = useEmployerJobDetails(jobId);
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
  const [isReleasingFunds, setIsReleasingFunds] = useState(false);
  const [isApprovingCompletion, setIsApprovingCompletion] = useState(false);
  const [isCompletionModalOpen, setIsCompletionModalOpen] = useState(false);
  const [completionApproved, setCompletionApproved] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [projectThreadId, setProjectThreadId] = useState(null);
  const [isConversationLoading, setIsConversationLoading] = useState(false);
  const [conversationError, setConversationError] = useState("");
  const [escrowCheckAttempt, setEscrowCheckAttempt] = useState(0);
  const [escrowAvailability, setEscrowAvailability] = useState("checking");
  const [escrowPosition, setEscrowPosition] = useState(null);
  const assignmentId = details.job?.assignment?.id || details.job?.assignmentId || details.job?.assignment_id;
  const professionalId =
    details.job?.acceptedProfessional?.userId ||
    details.job?.assignment?.professionalUserId ||
    details.job?.professional?.userId;
  const professionalName =
    details.job?.acceptedProfessional?.fullName ||
    details.job?.professional?.fullName ||
    details.job?.professionalName ||
    "Assigned professional";
  const projectMessages = messages.filter(
    (message) => String(message.threadId) === String(projectThreadId),
  );
  const normalizedJobStatus = String(details.job?.status || "").toLowerCase();
  const normalizedAssignmentStatus = String(
    details.job?.assignment?.status || details.job?.assignmentStatus || ""
  ).toLowerCase();
  const normalizedPaymentStatus = String(
    details.job?.assignment?.paymentStatus || details.job?.assignment?.payment_status || details.job?.paymentStatus || ""
  ).toLowerCase();
  const isPendingPayment =
    normalizedJobStatus === "pending_payment" ||
    (normalizedAssignmentStatus === "accepted" &&
      ["pending", "not_funded", ""].includes(normalizedPaymentStatus));
  const isJobCompleted = details.isJobCompleted;
  const areFundsReleased = normalizedPaymentStatus === "released";

  useEffect(() => {
    let active = true;
    if (!assignmentId) {
      setEscrowAvailability("missing");
      setEscrowPosition(null);
      return () => {
        active = false;
      };
    }

    setEscrowAvailability("checking");
    walletService.getWalletEscrows(100, assignmentId)
      .then((escrows) => {
        if (active) {
          const position = escrows.find(
            (escrow) => String(escrow.assignmentId) === String(assignmentId),
          ) || null;
          setEscrowPosition(position);
          setEscrowAvailability(position ? "available" : "missing");
        }
      })
      .catch(() => {
        if (active) {
          setEscrowPosition(null);
          setEscrowAvailability("error");
        }
      });

    return () => {
      active = false;
    };
  }, [assignmentId, escrowCheckAttempt]);

  useEffect(() => {
    if (!professionalId || !currentUser?.id || !assignmentId) {
      setProjectThreadId(null);
      setIsConversationLoading(false);
      setConversationError(
        assignmentId ? "Assigned professional messaging is unavailable." : "",
      );
      return undefined;
    }

    let active = true;
    let joinedThreadId = null;
    setIsConversationLoading(true);
    setConversationError("");

    const openProjectConversation = async () => {
      try {
        await loadThreads(currentUser.id);
        if (!active) return;
        const { threadsError } = useMessagingStore.getState();
        if (threadsError) throw new Error(threadsError);

        const existingThread = useMessagingStore.getState().threads.find((thread) => {
          const participantIds = [
            thread.participant1Id,
            thread.participant2Id,
            thread.participant?.id,
            thread.participant1?.id,
            thread.participant2?.id,
            ...(Array.isArray(thread.participants)
              ? thread.participants.map((participant) => participant.id)
              : []),
          ];
          return participantIds.some(
            (id) => id != null && String(id) === String(professionalId),
          );
        });
        const thread = existingThread || await startConversation({
          id: professionalId,
          fullName: professionalName,
        });
        if (!active) return;
        if (!thread?.id) throw new Error("Unable to open the project conversation.");

        setProjectThreadId(thread.id);
        setActiveThread(thread.id);
        socketManager.emit(SOCKET_EVENTS.JOIN_THREAD, { threadId: thread.id });
        joinedThreadId = thread.id;
        await loadMessages(thread.id, 1, currentUser.id);
      } catch (error) {
        if (active) {
          setProjectThreadId(null);
          setConversationError(
            error.response?.data?.message || error.message || "Unable to load project messages.",
          );
        }
      } finally {
        if (active) setIsConversationLoading(false);
      }
    };

    openProjectConversation();
    return () => {
      active = false;
      if (joinedThreadId) {
        socketManager.emit(SOCKET_EVENTS.LEAVE_THREAD, { threadId: joinedThreadId });
      }
    };
  }, [
    assignmentId,
    professionalId,
    professionalName,
    currentUser?.id,
    loadThreads,
    startConversation,
    setActiveThread,
    loadMessages,
  ]);

  const handlePayEscrow = () => {
    const agreedBudget = Number(
      details.job?.assignment?.acceptedBudget ??
        details.job?.assignment?.accepted_budget ??
        details.job?.budget ??
        0
    );
    const proName =
      details.job?.professional?.fullName ||
      details.job?.professionalName ||
      "Assigned Professional";
    navigate("/payment-screen", {
      state: {
        job: details.job,
        assignmentId,
        offer: {
          applicationId:
            details.job?.application?.id || details.job?.applicationId || null,
          name: proName,
          role: details.job?.professional?.profession || details.job?.category || "Professional",
          price: agreedBudget,
          summary: "Direct project invitation accepted by the professional.",
        },
      },
    });
  };
  const openCompletionModal = () => {
    setCompletionApproved(false);
    setIsCompletionModalOpen(true);
  };
  const closeCompletionModal = () => {
    if (isApprovingCompletion) return;
    setIsCompletionModalOpen(false);
    setCompletionApproved(false);
  };
  const handleMarkAsCompleted = async () => {
    if (!assignmentId) {
      toast.error("This project does not have an assignment that can be completed.");
      return;
    }

    setIsApprovingCompletion(true);
    try {
      await axiosInstance.patch(API_PATHS.ASSIGNMENTS.APPROVE_SATISFACTION(assignmentId), {});
      details.setJob((current) => current ? {
        ...current,
        status: "completed",
        assignment: current.assignment
          ? { ...current.assignment, status: "completed", satisfactionStatus: "satisfied" }
          : { id: assignmentId, status: "completed", satisfactionStatus: "satisfied" },
      } : current);
      setCompletionApproved(true);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to mark the project as completed.");
    } finally {
      setIsApprovingCompletion(false);
    }
  };
  const handleSendChatMessage = async (event) => {
    event.preventDefault();
    if (!projectThreadId || !chatMessage.trim()) return;
    try {
      await sendMessage(projectThreadId, chatMessage);
      setChatMessage("");
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Message could not be sent.");
    }
  };
  const handleReleaseFunds = async () => {
    if (!assignmentId) {
      toast.error("This project does not have an assignment with escrow to release.");
      return;
    }

    setIsReleasingFunds(true);
    try {
      await walletService.releaseEscrow(assignmentId);
      toast.success("Escrow funds released to the professional's wallet.");
      details.setJob((current) => current ? {
        ...current,
        assignment: current.assignment
          ? { ...current.assignment, paymentStatus: "released" }
          : current.assignment,
      } : current);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to release escrow funds.");
    } finally {
      setIsReleasingFunds(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-8">
      {details.isLoading && <div className="rounded-3xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500">Loading project details...</div>}
      {!details.isLoading && details.loadError && <div className="rounded-3xl border border-rose-100 bg-rose-50 p-8 text-center"><p className="text-sm font-semibold text-rose-700">{details.loadError}</p><button type="button" onClick={onBack} className="mt-4 rounded-full bg-[#016EA6] px-6 py-2.5 text-xs font-bold text-white">Go to My Jobs</button></div>}
      {!details.isLoading && !details.loadError && <>
        <div className="md:space-y-6 md:rounded-[28px] md:bg-white md:p-6">
          <EmployerJobOverview
            job={details.job}
            jobId={jobId}
            displayStatus={details.displayStatus}
            isJobInProgress={details.isJobInProgress}
            isPendingPayment={isPendingPayment}
            isJobCompleted={isJobCompleted}
            needsCompletionApproval={details.needsSatisfactionApproval}
            areFundsReleased={areFundsReleased}
            escrowAvailability={escrowAvailability}
            escrowPosition={escrowPosition}
            gallery={details.gallery}
            onRetryEscrowCheck={() => setEscrowCheckAttempt((attempt) => attempt + 1)}
            isReleasingFunds={isReleasingFunds}
            assignmentId={assignmentId}
            canOpenDispute={details.canOpenDispute}
            onMarkComplete={openCompletionModal}
            onReleaseFunds={handleReleaseFunds}
            onOpenDispute={onOpenDispute}
            onPayEscrow={handlePayEscrow}
          />
          {assignmentId ? (
            <EmployerProjectProgress
              gallery={details.gallery}
              isGalleryLoading={details.isGalleryLoading}
              galleryError={details.galleryError}
              professionalName={professionalName}
              currentUserId={currentUser?.id}
              messages={projectMessages}
              messagesLoading={messagesLoading}
              messagesError={messagesError}
              conversationError={conversationError}
              isConversationLoading={isConversationLoading}
              sendingMessage={sendingMessage}
              inputText={chatMessage}
              onInputChange={setChatMessage}
              onSend={handleSendChatMessage}
            />
          ) : (
            <MatchedProfessionals
              candidates={details.matchedPros}
              isLoading={details.isLoadingMatches}
              invitingId={details.invitingId}
              onInvite={details.handleInviteProfessional}
            />
          )}
        </div>
      </>}
      {isCompletionModalOpen && (
        <EmployerCompletionModal
          projectTitle={details.job?.title || "this project"}
          isSuccess={completionApproved}
          isSubmitting={isApprovingCompletion}
          onClose={closeCompletionModal}
          onConfirm={handleMarkAsCompleted}
        />
      )}
    </div>
  );
};

export default EmployerJobDetailsSubpage;
