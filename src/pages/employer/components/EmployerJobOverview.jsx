import { FiAlertTriangle, FiArrowLeft, FiCheck, FiCreditCard } from "react-icons/fi";
import { formatCurrency } from "../../../utils/formatCurrency";
import { formatStatusLabel } from "../../../utils/status";

const EmployerJobOverview = ({
  job, jobId, displayStatus, isJobInProgress, isPendingPayment, isJobCompleted,
  areFundsReleased, isReleasingFunds, assignmentId, canOpenDispute, onBack,
  onMarkComplete, onReleaseFunds, onOpenDispute, onPayEscrow,
}) => {
  const title = job?.title || "Job Details";
  const category = job?.category?.name || job?.category || "Services";
  const location = job?.location || "Remote";
  const budget = Number(job?.budget || 0);
  const displayStatusLabel = formatStatusLabel(displayStatus);

  return <>
    <div className="flex items-center gap-4"><button onClick={onBack} className="p-2 border border-gray-100 hover:bg-gray-50 text-gray-500 hover:text-gray-900 rounded-full transition-all cursor-pointer" title="Back to Manage Jobs"><FiArrowLeft className="w-5 h-5" /></button><div><h2 className="text-xl font-bold text-gray-900">{title}</h2><span className="text-xs text-gray-400">Job ID: {jobId}</span></div></div>
    <div className="bg-white p-6 rounded-3xl border border-gray-100/50 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative">
      <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center w-full md:w-auto"><div className="w-20 h-20 bg-gradient-to-tr from-[#016EA6] to-sky-600 rounded-2xl shrink-0 flex items-center justify-center text-white text-2xl font-bold">{title.charAt(0)}</div><div className="space-y-1">
        <div className="flex items-center gap-2"><h3 className="font-bold text-gray-900 text-sm">{title}</h3><span className={`px-2.5 py-0.5 rounded-md font-bold text-[9px] uppercase tracking-wider ${isJobInProgress ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-orange-50 text-orange-500"}`}>{displayStatusLabel}</span></div>
        <p className="text-[10px] text-gray-400 font-bold">Category: <span className="text-gray-600">{category}</span></p><p className="text-[11px] text-gray-500 font-semibold">📍 {location} • <span className="text-gray-900 font-extrabold">{budget > 0 ? formatCurrency(budget) : "Negotiable"}</span></p>{job?.description && <p className="text-xs text-gray-400 max-w-xl line-clamp-2 mt-1">{job.description}</p>}
      </div></div>
      <div className="flex flex-wrap items-center gap-3 w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0">
        {isPendingPayment ? (
          <button
            type="button"
            onClick={onPayEscrow}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-600 px-5 py-2.5 rounded-full text-xs font-bold transition-all duration-300 shadow-sm cursor-pointer"
          >
            <FiCreditCard className="w-4 h-4" />
            <span>Pay/Deposit in Escrow</span>
          </button>
        ) : areFundsReleased ? (
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-5 py-2.5 text-xs font-bold text-emerald-700">
            <FiCheck className="w-4 h-4" />
            <span>Funds released</span>
          </span>
        ) : isJobCompleted ? (
          <button
            type="button"
            onClick={onReleaseFunds}
            disabled={!assignmentId || isReleasingFunds}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-[#22C55E] hover:bg-[#16A34A] text-white px-5 py-2.5 rounded-full text-xs font-bold transition-all duration-300 shadow-sm cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FiCreditCard className="w-4 h-4" />
            <span>{isReleasingFunds ? "Releasing funds..." : "Release funds"}</span>
          </button>
        ) : (
          <>
            <button onClick={onMarkComplete} disabled={!assignmentId} className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-[#22C55E] hover:bg-[#16A34A] text-white px-5 py-2.5 rounded-full text-xs font-bold transition-all duration-300 shadow-sm cursor-pointer"><FiCheck className="w-4 h-4" /><span>Mark as completed</span></button>
            <button onClick={onOpenDispute} disabled={!canOpenDispute} className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-600 px-5 py-2.5 rounded-full text-xs font-bold transition-all duration-300 shadow-sm cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"><FiAlertTriangle className="w-4 h-4" /><span>Open a dispute</span></button>
          </>
        )}
      </div>
    </div>
    <div className="bg-gradient-to-r from-[#013554] via-[#01507B] to-[#016EA6] p-6 rounded-3xl text-white shadow-md relative overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-6">
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-sky-200 via-transparent to-transparent" />
      <div className="space-y-4 relative z-10 flex-1"><div><span className="text-[10px] text-sky-200 font-semibold tracking-wide">Assignment funding status</span><div className="flex items-baseline gap-2 mt-1"><span className="text-[10px] text-sky-200">Agreed budget:</span><h2 className="text-xl font-extrabold">{budget > 0 ? formatCurrency(budget) : "Negotiable"}</h2></div></div>
        <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-3 max-w-lg"><div><span className="text-[8px] text-sky-200 block uppercase font-bold">Status</span><span className="text-xs font-extrabold mt-0.5 block capitalize">{displayStatusLabel}</span></div><div><span className="text-[8px] text-sky-200 block uppercase font-bold">Location</span><span className="text-xs font-extrabold mt-0.5 block">{location}</span></div><div><span className="text-[8px] text-sky-200 block uppercase font-bold">Visibility</span><span className="text-xs font-extrabold mt-0.5 block">{job?.visibility || "Public"}</span></div></div>
      </div>
    </div>
  </>;
};

export default EmployerJobOverview;
