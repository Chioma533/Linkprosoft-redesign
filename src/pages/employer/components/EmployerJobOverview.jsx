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

const toMinorUnits = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const amount = Number(value);
  return Number.isSafeInteger(amount) && amount >= 0 ? amount : null;
};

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
  const orderId = job?.orderId || job?.order_id || jobId;
  const professionalName =
    job?.acceptedProfessional?.fullName ||
    job?.professional?.fullName ||
    job?.professionalName ||
    "Assigned professional";
  const statusLabel = formatStatusLabel(displayStatus);
  const budgetMinorValue = Math.round(budget * 100);
  const budgetMinor = budget > 0 && Number.isSafeInteger(budgetMinorValue) ? budgetMinorValue : null;
  const fundedMinor = escrowAvailability === "missing"
    ? 0
    : escrowAvailability === "available"
      ? toMinorUnits(escrowPosition?.principalMinor)
      : null;
  const heldMinor = escrowAvailability === "missing"
    ? 0
    : escrowAvailability === "available"
      ? toMinorUnits(escrowPosition?.heldMinor)
      : null;
  const remainingMinor = budgetMinor !== null && fundedMinor !== null
    ? Math.max(budgetMinor - fundedMinor, 0)
    : null;
  const fundingPercent = budgetMinor && fundedMinor !== null
    ? Math.min(Math.round((fundedMinor / budgetMinor) * 100), 100)
    : null;
  const projectImage =
    job?.thumbnailUrl ||
    job?.imageUrl ||
    job?.coverImageUrl ||
    gallery?.[0]?.url ||
    gallery?.[0]?.mediaUrl ||
    gallery?.[0]?.media?.url;
  const escrowStatusLabel =
    areFundsReleased || String(escrowPosition?.status || "").toLowerCase() === "released"
      ? "Released"
      : escrowAvailability === "available"
          ? formatStatusLabel(escrowPosition?.status || "Held in escrow")
          : escrowAvailability === "checking"
            ? "Checking..."
            : escrowAvailability === "error"
              ? "Unavailable"
              : "Escrow not funded";

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to projects"
          className="inline-flex items-center gap-2 rounded-full border border-gray-100 bg-white px-4 py-2.5 text-xs font-bold text-gray-600 shadow-xs transition hover:bg-gray-50 hover:text-gray-900"
        >
          <FiArrowLeft className="h-4 w-4" />
          <span>Back to Overview</span>
        </button>
        <p className="truncate text-[10px] font-semibold text-gray-400 sm:text-xs">Order ID: {orderId}</p>
      </header>

      <section className="overflow-hidden rounded-[22px] border border-gray-100 bg-white shadow-sm">
        <div className="grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-5">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            {projectImage ? (
              <img src={projectImage} alt="" className="h-[68px] w-[72px] shrink-0 rounded-2xl object-cover sm:h-[82px] sm:w-[88px]" />
            ) : (
              <div className="flex h-[68px] w-[72px] shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 to-blue-50 text-[#016EA6] sm:h-[82px] sm:w-[88px]">
                <span className="text-xl font-extrabold sm:text-2xl">{title.charAt(0).toUpperCase()}</span>
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="min-w-0 text-sm font-bold leading-snug text-gray-900 sm:text-base">{title}</h1>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${isJobCompleted ? "bg-emerald-50 text-emerald-700" : isJobInProgress ? "bg-sky-50 text-[#016EA6]" : "bg-gray-100 text-gray-600"}`}>
                  {statusLabel}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-gray-500 sm:text-xs">{category}</p>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-gray-400 sm:mt-2 sm:text-[11px]">
                <FiMapPin className="h-3 w-3" />
                {location}
                {budget > 0 && <span className="ml-1 font-bold text-gray-700">{formatCurrency(budget)}</span>}
                <span className="inline-flex items-center gap-1">
                  <FiUser className="h-3 w-3" />
                  {professionalName}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:min-w-[150px] sm:flex-col sm:items-stretch sm:justify-center">
            {isPendingPayment && (
              <button
                type="button"
                onClick={onPayEscrow}
                className="rounded-full bg-sky-50 px-4 py-2.5 text-xs font-bold text-[#016EA6] transition hover:bg-[#016EA6] hover:text-white"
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
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-sky-50 px-4 py-2.5 text-xs font-bold text-[#016EA6] transition hover:bg-[#016EA6] hover:text-white"
                >
                  <FiCheck className="h-4 w-4" /> Mark as complete
                </button>
                {canOpenDispute && (
                  <button
                    type="button"
                    onClick={onOpenDispute}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-rose-100 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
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
                className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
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

      <section className="relative isolate overflow-hidden rounded-[22px] bg-[#0876a8] p-4 text-white shadow-sm sm:p-6">
        <img
          src="/secure_wallet_illustration.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-2 -left-5 z-0 w-24 object-contain sm:w-40"
        />
        <div className="relative z-10 grid gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(220px,0.75fr)] md:items-center">
          <div className="min-w-0 pl-16 sm:pl-32 md:pl-40">
            <p className="text-sm font-semibold text-white sm:text-lg">Escrow Protected Payment</p>
            <p className="mt-1 text-[10px] text-sky-100 sm:text-base">Total Project Budget</p>
            <p className="mt-0.5 text-xl font-extrabold tracking-tight sm:text-3xl">
              {budget > 0 ? formatCurrency(budget) : "Unavailable"}
            </p>
          </div>

          <div className="pl-16 sm:pl-32 md:pl-0">
            <div className="flex items-center justify-between gap-3 text-[9px] font-semibold text-sky-50 sm:text-xs">
              <span>Project Funding Progress</span>
              <span>{fundingPercent === null ? "Unavailable" : `${fundingPercent}% Funded`}</span>
            </div>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-[#00537b]/70"
              role="progressbar"
              aria-label="Project funding progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={fundingPercent ?? undefined}
              aria-valuetext={fundingPercent === null ? "Funding progress unavailable" : `${fundingPercent}% funded`}
            >
              <div
                className="h-full rounded-full bg-[#27c768] transition-[width]"
                style={{ width: `${fundingPercent ?? 0}%` }}
              />
            </div>
            {escrowAvailability === "error" && (
              <button
                type="button"
                onClick={onRetryEscrowCheck}
                className="mt-2 text-[10px] font-bold text-white underline underline-offset-2"
              >
                Try again
              </button>
            )}
          </div>

          <div className="col-span-full grid grid-cols-3 gap-1.5 pl-16 sm:gap-2 sm:pl-32 md:col-span-1 md:col-start-1 md:pl-40">
            <div className="min-w-0 rounded-xl bg-[#004d70] px-2 py-2 sm:rounded-2xl sm:px-3">
              <p className="text-[8px] leading-tight text-sky-100 sm:text-xs">Total Funded</p>
              <p className="mt-1 truncate text-[9px] font-semibold text-white sm:text-xs">
                {fundedMinor === null ? (escrowAvailability === "checking" ? "Checking..." : "Unavailable") : formatCurrency(fundedMinor / 100)}
              </p>
            </div>
            <div className="min-w-0 rounded-xl bg-[#004d70] px-2 py-2 sm:rounded-2xl sm:px-3">
              <p className="text-[8px] leading-tight text-sky-100 sm:text-xs">Held in Escrow</p>
              <p className="mt-1 truncate text-[9px] font-semibold text-white sm:text-xs">
                {heldMinor === null ? (escrowAvailability === "checking" ? "Checking..." : "Unavailable") : formatCurrency(heldMinor / 100)}
              </p>
            </div>
            <div className="min-w-0 rounded-xl bg-[#004d70] px-2 py-2 sm:rounded-2xl sm:px-3">
              <p className="text-[8px] leading-tight text-sky-100 sm:text-xs">Remaining to Fund</p>
              <p className="mt-1 truncate text-[9px] font-semibold text-white sm:text-xs">
                {remainingMinor === null ? "Unavailable" : formatCurrency(remainingMinor / 100)}
              </p>
            </div>
          </div>
          <p className="col-span-full pl-16 text-[9px] text-sky-100 sm:pl-32 md:col-span-1 md:col-start-1 md:pl-40">
            Status: {areFundsReleased ? "Released" : escrowStatusLabel}
          </p>
        </div>
      </section>
    </div>
  );
};

export default EmployerJobOverview;
