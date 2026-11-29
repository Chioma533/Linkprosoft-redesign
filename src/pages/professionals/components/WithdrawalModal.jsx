import { AlertCircle, X } from "lucide-react";

const WithdrawalModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 text-gray-800 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="withdrawal-unavailable-title"
        className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-xl sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-5 top-5 rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-900"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="space-y-5 pr-8">
          <AlertCircle className="h-9 w-9 text-amber-500" />
          <div className="space-y-2">
            <h3
              id="withdrawal-unavailable-title"
              className="text-xl font-bold text-gray-900"
            >
              Withdrawals are not available yet
            </h3>
            <p className="text-sm leading-relaxed text-gray-600">
              A payout request cannot be submitted from this app yet. No
              withdrawal has been initiated, and no funds have been moved.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-full bg-[#016EA6] py-3 text-sm font-bold text-white transition-colors hover:bg-[#015987]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default WithdrawalModal;
