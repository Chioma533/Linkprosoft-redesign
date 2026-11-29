import { FiTrash2 } from "react-icons/fi";
import { formatEmployerJobCurrency } from "../../../utils/employerJobFormatting";

const DeleteEmployerJobModal = ({
  job,
  error,
  isDeleting,
  onCancel,
  onConfirm,
}) => {
  if (!job) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 border border-gray-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <FiTrash2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Delete Job Post</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Are you sure you want to remove this job?
            </p>
          </div>
        </div>

        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-1">
          <p className="text-xs font-bold text-gray-800 line-clamp-1">{job.title}</p>
          <p className="text-[11px] text-gray-500">
            ID: {job.id} • Budget: {formatEmployerJobCurrency(job.budget)}
          </p>
          <p className="text-[11px] text-rose-500 font-medium pt-1">
            This action cannot be undone.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-medium">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            className="px-5 py-2.5 rounded-full text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors cursor-pointer shadow-md shadow-rose-200 disabled:opacity-50 flex items-center gap-2"
          >
            {isDeleting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <FiTrash2 className="w-3.5 h-3.5" />
                <span>Delete Job</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteEmployerJobModal;
