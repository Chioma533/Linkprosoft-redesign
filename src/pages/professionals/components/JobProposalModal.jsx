import { FiClock, FiSend, FiX } from "react-icons/fi";
import { formatCurrency } from "../../../utils/formatCurrency";

const JobProposalModal = ({
  job,
  bidForm,
  onBidChange,
  isSubmitting,
  onClose,
  onSubmit,
}) => {
  if (!job) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4 animate-fade-in text-gray-800">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 relative animate-scale-up max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute right-6 top-6 p-2 text-gray-400 hover:text-gray-900 rounded-full hover:bg-gray-100 transition-colors cursor-pointer">
          <FiX className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3 mb-6">
          <div className="text-[#016EA6] flex items-center justify-center shrink-0"><FiSend className="w-7 h-7" /></div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#016EA6]">Submit Proposal</span>
            <h3 className="text-base font-bold text-gray-900 leading-snug">{job.title}</h3>
            <p className="text-xs text-gray-400 font-semibold">Client: {job.client} • Budget: {formatCurrency(job.budget)}</p>
          </div>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Your Bid Amount (₦)</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-bold">₦</span>
                <input type="number" required value={bidForm.bidAmount} onChange={(event) => onBidChange("bidAmount", event.target.value)} placeholder="e.g. 45000" className="w-full pl-8 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-[#016EA6] focus:bg-white font-semibold text-gray-800" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Estimated Days</label>
              <div className="relative">
                <FiClock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
                <input type="number" value={bidForm.estimatedDays} onChange={(event) => onBidChange("estimatedDays", event.target.value)} placeholder="e.g. 3" className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-[#016EA6] focus:bg-white font-semibold text-gray-800" />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Proposal & Cover Letter</label>
            <textarea rows={4} required value={bidForm.coverLetter} onChange={(event) => onBidChange("coverLetter", event.target.value)} placeholder="Explain why you are the best fit for this project, past relevant experience, and tools you will use..." className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-[#016EA6] focus:bg-white font-medium text-gray-800 resize-none leading-relaxed" />
          </div>
          <div className="p-3 bg-sky-50 rounded-2xl border border-sky-100/40 text-[11px] text-[#016EA6] font-medium leading-relaxed">
            Escrow protected: The client funds the full project into escrow before work begins.
          </div>
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-5 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-full text-xs font-bold transition-all cursor-pointer">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-6 py-2.5 bg-[#016EA6] hover:bg-[#061EA6] text-white rounded-full text-xs font-bold transition-all cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5">
              <FiSend className="w-3.5 h-3.5" /><span>{isSubmitting ? "Submitting..." : "Send Proposal"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JobProposalModal;
