import { useState } from "react";
import {
  AlertTriangle,
  Check,
  RotateCcw,
  Split,
  Wallet,
  X,
} from "lucide-react";

const titles = {
  release: ["Release Escrow", Wallet],
  refund: ["Refund Client", RotateCcw],
  split: ["Split Escrow", Split],
};

const DisputeResolutionModal = ({
  type,
  onClose,
  onConfirm,
  isSuccess,
  onBack,
}) => {
  const [splitPercentage, setSplitPercentage] = useState(50);

  if (isSuccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative text-center">
          <div className="relative z-10 my-4 inline-flex items-center justify-center">
            <div className="flex items-center -space-x-4">
              <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80" className="w-16 h-16 rounded-full border-2 border-white object-cover" alt="Client" />
              <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80" className="w-16 h-16 rounded-full border-2 border-white object-cover" alt="Professional" />
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-7 h-7 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center text-white">
                <Check className="w-4 h-4 stroke-[3]" />
              </div>
            </div>
          </div>
          <h3 className="text-xl font-extrabold text-gray-900">Dispute Resolved Successfully</h3>
          <p className="text-xs font-semibold text-gray-500 max-w-xs mx-auto leading-relaxed mt-2">
            The dispute is now closed. Both parties have been notified, and funds have been processed.
          </p>
          <div className="space-y-2.5 mt-7">
            <button onClick={onClose} className="w-full py-3.5 bg-[#016EA6] text-white font-bold text-sm rounded-full cursor-pointer border-none">View Details</button>
            <button onClick={onBack} className="w-full py-3.5 bg-gray-50 text-gray-700 font-bold text-sm rounded-full cursor-pointer border-none">Go back home</button>
          </div>
        </div>
      </div>
    );
  }

  if (!type) return null;
  const [title, Icon] = titles[type];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative">
        <div className="flex items-center justify-between pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-50 text-[#016EA6] rounded-xl"><Icon className="w-5 h-5" /></div>
            <h3 className="text-base sm:text-lg font-extrabold text-gray-900">{title}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-700 rounded-full border-none"><X className="w-5 h-5" /></button>
        </div>

        {type === "split" ? (
          <div className="bg-gray-50/80 rounded-2xl p-5 my-4 space-y-4 text-center">
            <span className="bg-[#016EA6] text-white font-bold text-xs px-3.5 py-1 rounded-full inline-block">{splitPercentage}/{100 - splitPercentage}</span>
            <input type="range" min="0" max="100" value={splitPercentage} onChange={(event) => setSplitPercentage(Number(event.target.value))} className="w-full accent-[#016EA6] cursor-pointer" />
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs my-4">
            <p className="text-sm font-extrabold text-gray-900">{type === "release" ? "Samuel Owoniyi" : "Elvis Chimanda"}</p>
            <p className="text-xs text-gray-500 mt-1">samuel293@gmail.com</p>
          </div>
        )}

        <div className="bg-[#FFF5ED] text-[#FF7A00] rounded-2xl p-4 flex items-start gap-2.5 my-5 text-xs font-medium leading-relaxed">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>Reconfirm this escrow resolution before processing the funds.</span>
        </div>
        <button
          onClick={() => onConfirm(type, type === "split" ? splitPercentage : undefined)}
          className="w-full py-3.5 bg-[#016EA6] hover:bg-[#015582] text-white font-bold text-sm rounded-full shadow-md cursor-pointer border-none"
        >
          {title}
        </button>
      </div>
    </div>
  );
};

export default DisputeResolutionModal;
