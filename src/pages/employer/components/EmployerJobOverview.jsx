import {
  FiAlertTriangle,
  FiArrowLeft,
  FiCheck,
  FiCreditCard,
  FiMapPin,
  FiUser,
} from "react-icons/fi";
import { formatCurrency } from "../../../utils/formatCurrency";
import { formatStatusLabel } from "../../../utils/status";

const EmployerJobOverview = ({
  job,
  jobId,
  displayStatus,
  isJobInProgress,
  isPendingPayment,
  isJobCompleted,
  needsCompletionApproval,
  areFundsReleased,
  escrowAvailability,
  escrowPosition,
  gallery,
  onRetryEscrowCheck,
  isReleasingFunds,
  assignmentId,
  canOpenDispute,
  onBack,
  onMarkComplete,
  onReleaseFunds,
  onOpenDispute,
  onPayEscrow,
}) => {
  const title = job?.title || "Project details";
  const category = job?.category?.name || job?.category || "Professional service";
  const location = job?.location || "Remote";
  const budget = Number(job?.assignment?.acceptedBudget ?? job?.budget ?? 0);
  const professionalName =
    job?.acceptedProfessional?.fullName ||
    job?.professional?.fullName ||
    job?.professionalName ||
    "Assigned professional";
  const statusLabel = formatStatusLabel(displayStatus);
  const heldAmount = Number(escrowPosition?.heldMinor ?? 0) / 100;
  const fundedAmount = Number(escrowPosition?.principalMinor ?? 0) / 100;
  const projectImage =
    job?.thumbnailUrl ||
    job?.imageUrl ||
    job?.coverImageUrl ||
    gallery?.[0]?.url ||
    gallery?.[0]?.mediaUrl ||
    gallery?.[0]?.media?.url;

  return (
    <div className="space-y-5">
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to projects"
          className="rounded-full border border-gray-200 p-2.5 text-gray-500 transition hover:bg-gray-50 hover:text-gray-900"
        >
          <FiArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#016EA6]">Project details</p>
          <h1 className="text-xl font-extrabold tracking-tight text-gray-900 sm:text-2xl">{title}</h1>
        </div>
      </header>

      <section className="overflow-hidden rounded-[22px] border border-gray-100 bg-white shadow-sm">
        <div className="grid gap-5 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-6">
          <div className="flex min-w-0 items-center gap-4">
            {projectImage ? (
              <img src={projectImage} alt="" className="h-[76px] w-[88px] shrink-0 rounded-2xl object-cover" />
            ) : (
              <div className="flex h-[76px] w-[88px] shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 to-blue-50 text-[#016EA6]">
                <span className="text-2xl font-extrabold">{title.charAt(0).toUpperCase()}</span>
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-sm font-bold text-gray-900">{title}</h2>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${isJobCompleted ? "bg-emerald-50 text-emerald-700" : isJobInProgress ? "bg-sky-50 text-[#016EA6]" : "bg-gray-100 text-gray-600"}`}>
                  {statusLabel}
                </span>
              </div>
              <p className="mt-1 text-xs text-gray-500">{category}</p>
              <p className="mt-2 flex items-center gap-1 text-[11px] text-gray-400">
                <FiMapPin className="h-3 w-3" />
                {location}
                {budget > 0 && <span className="ml-1 font-bold text-gray-700">{formatCurrency(budget)}</span>}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            {isPendingPayment && (
              <button
                type="button"
                onClick={onPayEscrow}
                className="rounded-full bg-[#016EA6] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#015582]"
              >
                Fund escrow
              </button>
            )}
            {areFundsReleased && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700">
                <FiCheck className="h-4 w-4" /> Funds released
              </span>
            )}
            {needsCompletionApproval && (
              <>
                <button
                  type="button"
                  onClick={onMarkComplete}
                  className="inline-flex items-center gap-2 rounded-full bg-[#016EA6] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#015582]"
                >
                  <FiCheck className="h-4 w-4" /> Mark as complete
                </button>
                {canOpenDispute && (
                  <button
                    type="button"
                    onClick={onOpenDispute}
                    className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                  >
                    <FiAlertTriangle className="h-4 w-4" /> Open a dispute
                  </button>
                )}
              </>
            )}
            {isJobCompleted && !needsCompletionApproval && !areFundsReleased && escrowAvailability === "available" && (
              <button
                type="button"
                onClick={onReleaseFunds}
                disabled={!assignmentId || isReleasingFunds}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
              >
                <FiCreditCard className="h-4 w-4" />
                {isReleasingFunds ? "Releasing..." : "Release funds"}
              </button>
            )}
          </div>
        </div>
        {job?.description && (
          <div className="border-t border-gray-100 px-5 py-4 sm:px-6">
            <p className="whitespace-pre-line text-xs leading-6 text-gray-600">{job.description}</p>
          </div>
        )}
      </section>

      <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-r from-[#073957] via-[#075A83] to-[#0875A5] p-5 text-white shadow-sm sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
        <div className="relative grid gap-5 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sky-200">Escrow protection</p>
            {areFundsReleased ? (
              <>
                <h2 className="mt-2 text-lg font-bold">Funds released</h2>
                <p className="mt-1 text-xs text-sky-100">The professional has been credited.</p>
              </>
            ) : escrowAvailability === "available" ? (
              <>
                <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">{formatCurrency(heldAmount || fundedAmount)}</h2>
                <p className="mt-1 text-xs text-sky-100">
                  {heldAmount > 0 ? "Held securely until you approve the completed work" : "Escrow funded for this project"}
                </p>
              </>
            ) : escrowAvailability === "checking" ? (
              <h2 className="mt-2 text-lg font-bold">Checking escrow status...</h2>
            ) : escrowAvailability === "error" ? (
              <>
                <h2 className="mt-2 text-lg font-bold">Unable to verify escrow</h2>
                <button type="button" onClick={onRetryEscrowCheck} className="mt-2 text-xs font-bold text-white underline underline-offset-2">
                  Try again
                </button>
              </>
            ) : (
              <>
                <h2 className="mt-2 text-lg font-bold">Escrow not funded</h2>
                <p className="mt-1 text-xs text-sky-100">
                  {budget > 0 ? `Agreed project budget: ${formatCurrency(budget)}` : "Fund escrow before work begins."}
                </p>
              </>
            )}
          </div>
          <div className="flex items-center gap-3 sm:min-w-[220px] sm:justify-end">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15">
              {professionalName === "Assigned professional" ? (
                <FiUser className="h-5 w-5 text-sky-100" />
              ) : (
                <span className="text-sm font-bold">{professionalName.charAt(0).toUpperCase()}</span>
              )}
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-sky-200">Assigned professional</p>
              <p className="mt-0.5 text-sm font-bold">{professionalName}</p>
              <p className="text-[10px] text-sky-100">Project ID: {jobId}</p>
            </div>
          </div>
        </div>
        <div className="relative mt-5 border-t border-white/15 pt-4">
          <div className="flex items-center justify-between text-[10px] font-semibold text-sky-100">
            <span>Project payment</span>
            <span>{areFundsReleased ? "Settled" : escrowAvailability === "available" ? "Protected by escrow" : "Funding status"}</span>
          </div>
          {(escrowAvailability === "available" || areFundsReleased) && (
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/20">
              <div className="h-full w-full rounded-full bg-emerald-300" />
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default EmployerJobOverview;
