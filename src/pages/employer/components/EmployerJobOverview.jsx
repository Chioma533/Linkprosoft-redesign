import {
  FiAlertTriangle,
  FiCheck,
  FiCreditCard,
  FiMapPin,
} from "react-icons/fi";
import TieIcon from "../../../components/icons/TieIcon";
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
  return (
    <div className="space-y-5">
      <section className="mt-9 min-h-[180px] overflow-hidden rounded-[22px] border border-gray-100 bg-white md:mt-0 md:bg-[#f9f9f9]">
        <div className="grid min-h-[180px] items-center gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:p-5">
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
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-gray-400 sm:mt-2 sm:gap-x-3 sm:text-[11px]">
                <span>ID: {orderId}</span>
                <span aria-hidden="true" className="text-gray-300">•</span>
                <span>{category}</span>
                <span className="inline-flex items-center gap-1.5 sm:ml-8">
                  <TieIcon size={14} className="shrink-0 text-[#016EA6]" aria-hidden="true" />
                  <span>{professionalName}</span>
                </span>
              </div>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-gray-400 sm:mt-2 sm:text-[11px]">
                <FiMapPin className="h-3 w-3" />
                {location}
                {budget > 0 && <span className="ml-1 font-bold text-gray-700">{formatCurrency(budget)}</span>}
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
      </section>

      <section className="relative isolate min-h-[136px] overflow-hidden rounded-[40px] bg-[#0876a8] p-3 text-white md:min-h-0 md:rounded-[22px] md:p-6">
        <img
          src="/secure_wallet_illaustration_updated.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-2 -left-1 z-0 w-[92px] object-contain sm:-left-5 sm:w-40"
        />
        <div className="relative z-10 grid min-h-[112px] items-center gap-2 md:min-h-0 md:grid-cols-[minmax(0,1.5fr)_minmax(220px,0.75fr)] md:gap-4">
          <div className="min-w-0 pl-[82px] sm:pl-32 md:pl-40">
            <p className="text-[10px] font-medium leading-tight text-white sm:text-lg">Escrow Protected Payment</p>
            <p className="mt-1 text-[8px] text-sky-100 sm:text-base">Total Project Budget</p>
            <p className="mt-0.5 text-base font-bold tracking-tight sm:text-3xl">
              {budget > 0 ? formatCurrency(budget) : "Unavailable"}
            </p>
          </div>

          <div className="pl-[82px] md:pl-0">
            <div className="hidden md:block">
              <div className="flex items-center justify-between gap-3 text-xs font-semibold text-sky-50">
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
            </div>
            {escrowAvailability === "error" && (
              <button
                type="button"
                onClick={onRetryEscrowCheck}
                className="mt-1 text-[9px] font-bold text-white underline underline-offset-2 md:mt-2 md:text-[10px]"
              >
                Try again
              </button>
            )}
          </div>

          <div className="col-span-full flex w-fit max-w-full flex-wrap gap-1.5 pl-[82px] md:col-span-1 md:col-start-1 md:grid md:w-fit md:grid-cols-[repeat(3,112px)] md:gap-2 md:pl-40">
            <div className="hidden min-w-0 rounded-2xl bg-[#004d70] px-3 py-2 md:block">
              <p className="text-[8px] leading-tight text-sky-100 sm:text-[9px]">Total Funded</p>
              <p className="mt-1 truncate text-[9px] font-semibold text-white sm:text-[9px]">
                {fundedMinor === null ? (escrowAvailability === "checking" ? "Checking..." : "Unavailable") : formatCurrency(fundedMinor / 100)}
              </p>
            </div>
            <div
              role={escrowAvailability === "missing" ? "status" : undefined}
              aria-label={escrowAvailability === "missing" ? "Escrow not funded" : undefined}
              className="w-fit max-w-full flex-none rounded-[14px] bg-[#004d70] px-2 py-1.5 md:min-w-0 md:rounded-2xl md:px-3 md:py-2"
            >
              <p className="text-[7px] leading-tight text-sky-100 md:text-[9px]">Held in Escrow</p>
              <p className="mt-1 truncate text-[8px] font-semibold text-white md:text-[9px]">
                {heldMinor === null ? (escrowAvailability === "checking" ? "Checking..." : "Unavailable") : formatCurrency(heldMinor / 100)}
              </p>
            </div>
            <div className="w-fit max-w-full flex-none rounded-[14px] bg-[#004d70] px-2 py-1.5 md:min-w-0 md:rounded-2xl md:px-3 md:py-2">
              <p className="text-[7px] leading-tight text-sky-100 md:text-[9px]">Remaining Balance</p>
              <p className="mt-1 truncate text-[8px] font-semibold text-white md:text-[9px]">
                {remainingMinor === null ? "Unavailable" : formatCurrency(remainingMinor / 100)}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default EmployerJobOverview;
