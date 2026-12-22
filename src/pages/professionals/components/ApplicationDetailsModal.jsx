import CaseIcon from "../../../components/icons/CaseIcon.jsx";
import { FiX } from "react-icons/fi";
import { formatCurrency } from "../../../utils/formatCurrency";
import { formatStatusLabel } from "../../../utils/status";

const ApplicationDetailsModal = ({ application, onClose, getStatusStyle }) => {
  if (!application) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4 animate-fade-in text-gray-800">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative animate-scale-up max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute right-6 top-6 p-2 text-gray-400 hover:text-gray-900 rounded-full hover:bg-gray-100 transition-colors cursor-pointer" aria-label="Close application details"><FiX className="w-5 h-5" /></button>
        <div className="flex items-center gap-3 mb-6">
          <div className="text-[#016EA6] flex items-center justify-center shrink-0"><CaseIcon className="w-7 h-7" /></div>
          <div><span className="text-[10px] uppercase font-bold tracking-wider text-[#016EA6]">Proposal Details</span><h3 className="text-base font-bold text-gray-900 leading-snug">{application.title}</h3><p className="text-xs text-gray-400 font-semibold">Client: {application.client} • Category: {application.category}</p></div>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 p-4 bg-gray-50/60 rounded-2xl border border-gray-100">
            <div><span className="text-[10px] text-gray-400 font-bold block uppercase">Your Proposed Bid</span><span className="text-sm font-extrabold text-[#016EA6] block mt-0.5">{formatCurrency(application.budget)}</span></div>
            <div><span className="text-[10px] text-gray-400 font-bold block uppercase">Current Status</span><span className={`inline-block px-2.5 py-0.5 rounded-md font-bold text-[10px] mt-1 ${getStatusStyle(application.status)}`}>{formatStatusLabel(application.status)}</span></div>
            <div><span className="text-[10px] text-gray-400 font-bold block uppercase">Date Submitted</span><span className="text-xs font-semibold text-gray-700 block mt-0.5">{application.appliedOn}</span></div>
            <div><span className="text-[10px] text-gray-400 font-bold block uppercase">Last Activity</span><span className="text-xs font-semibold text-gray-700 block mt-0.5">{application.lastUpdate}</span></div>
          </div>
          <div><h4 className="text-xs font-bold text-gray-700 mb-1.5">Submitted Cover Letter</h4><div className="p-4 bg-gray-50/50 rounded-2xl border border-gray-100 text-xs text-gray-600 leading-relaxed font-normal">{application.coverLetter}</div></div>
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100"><button type="button" onClick={onClose} className="px-6 py-2.5 bg-[#016EA6] hover:bg-[#061EA6] text-white rounded-full text-xs font-bold transition-all cursor-pointer shadow-sm">Close</button></div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetailsModal;
