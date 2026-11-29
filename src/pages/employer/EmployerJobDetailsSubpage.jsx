import { toast } from "react-hot-toast";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import { useEmployerJobDetails } from "./hooks/useEmployerJobDetails";
import EmployerJobOverview from "./components/EmployerJobOverview";
import MatchedProfessionals from "./components/MatchedProfessionals";
import JobDiscussion from "./components/JobDiscussion";

const EmployerJobDetailsSubpage = ({ jobId, onBack, onOpenDispute }) => {
  const details = useEmployerJobDetails(jobId);
  const assignmentId = details.job?.assignment?.id || details.job?.assignmentId || details.job?.assignment_id;
  const handleMarkAsCompleted = async () => {
    try {
      if (!assignmentId) {
        toast.error("This project does not have an assignment that can be completed.");
        return;
      }
      await axiosInstance.patch(API_PATHS.ASSIGNMENTS.APPROVE_SATISFACTION(assignmentId), {});
      toast.success("Project marked as completed! Satisfaction approved.");
      details.setJob((current) => current ? { ...current, status: "completed" } : current);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to mark the project as completed.");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-8">
      {details.isLoading && <div className="rounded-3xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500">Loading project details...</div>}
      {!details.isLoading && details.loadError && <div className="rounded-3xl border border-rose-100 bg-rose-50 p-8 text-center"><p className="text-sm font-semibold text-rose-700">{details.loadError}</p><button type="button" onClick={onBack} className="mt-4 rounded-full bg-[#016EA6] px-6 py-2.5 text-xs font-bold text-white">Go to My Jobs</button></div>}
      {!details.isLoading && !details.loadError && <>
        <EmployerJobOverview job={details.job} jobId={jobId} displayStatus={details.displayStatus} isJobInProgress={details.isJobInProgress} isEscrowFunded={details.isEscrowFunded} assignmentId={assignmentId} canOpenDispute={details.canOpenDispute} onBack={onBack} onMarkComplete={handleMarkAsCompleted} onOpenDispute={onOpenDispute} />
        <MatchedProfessionals candidates={details.matchedPros} isLoading={details.isLoadingMatches} invitingId={details.invitingId} onInvite={details.handleInviteProfessional} />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8"><div className="lg:col-span-3"><JobDiscussion messages={details.messages} inputText={details.inputText} onInputChange={details.setInputText} onSend={details.handleSendMessage} /></div></div>
      </>}
    </div>
  );
};

export default EmployerJobDetailsSubpage;
