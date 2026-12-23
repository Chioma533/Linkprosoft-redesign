import { FiCheck, FiX } from "react-icons/fi";

const EmployerCompletionModal = ({
  projectTitle,
  isSuccess,
  isSubmitting,
  onClose,
  onConfirm,
}) => (
  <div
    className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
    onMouseDown={(event) => {
      if (event.target === event.currentTarget && !isSubmitting) onClose();
    }}
  >
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="completion-modal-title"
      className="relative w-full max-w-[410px] rounded-[26px] bg-white px-7 pb-7 pt-8 text-center shadow-2xl animate-scale-up"
    >
      {!isSubmitting && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close completion dialog"
          className="absolute right-4 top-4 rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
        >
          <FiX className="h-4 w-4" />
        </button>
      )}
      <div className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${isSuccess ? "bg-emerald-50 text-emerald-600" : "bg-sky-50 text-[#016EA6]"}`}>
        <FiCheck className="h-8 w-8" />
      </div>
      <h2 id="completion-modal-title" className="text-xl font-extrabold text-gray-900">
        {isSuccess ? "Project completed!" : "Mark project as complete?"}
      </h2>
      <p className="mt-2 text-sm leading-6 text-gray-500">
        {isSuccess
          ? `Your completion approval for ${projectTitle} has been recorded.`
          : `Confirm that the professional has completed ${projectTitle}.`}
      </p>
      <p className="mt-3 rounded-xl bg-sky-50 px-4 py-3 text-left text-xs leading-5 text-sky-800">
        Completion approval confirms your satisfaction. Escrow remains protected and must be released separately.
      </p>
      <div className="mt-6 flex gap-3">
        {isSuccess ? (
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-full bg-[#016EA6] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#015582]"
          >
            View project
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 rounded-full bg-gray-100 px-5 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-200 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isSubmitting}
              className="flex-1 rounded-full bg-[#016EA6] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#015582] disabled:opacity-60"
            >
              {isSubmitting ? "Confirming..." : "Confirm completion"}
            </button>
          </>
        )}
      </div>
    </section>
  </div>
);

export default EmployerCompletionModal;
