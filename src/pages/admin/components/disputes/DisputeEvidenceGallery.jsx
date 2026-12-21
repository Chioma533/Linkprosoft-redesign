import { Download, FileText, Loader2 } from "lucide-react";
import DocumentPreview from "../../../../components/common/DocumentPreview";
import { formatStatusLabel } from "../../../../utils/status";

const evidenceTypeLabel = (type) =>
  type === "assignment_ref"
    ? "Assignment Asset"
    : type === "chat_ref"
      ? "Chat Attachment"
      : "Direct Upload";

const DisputeEvidenceGallery = ({
  evidence,
  evidenceLoading,
  downloadingAll,
  onDownloadAll,
  onDownload,
  onOpen,
}) => (
  <div className="bg-white rounded-3xl p-5 sm:p-6 border-none shadow-xs space-y-4">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <h3 className="font-extrabold text-gray-900 text-base sm:text-lg tracking-tight">
          Evidence Gallery
        </h3>
        {evidence.length > 0 && (
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#016EA6]">
            {evidence.length} {evidence.length === 1 ? "file" : "files"}
          </span>
        )}
      </div>
      {evidence.length > 0 && (
        <button
          type="button"
          onClick={onDownloadAll}
          disabled={downloadingAll}
          className="text-xs font-bold text-[#016EA6] hover:underline cursor-pointer border-none bg-transparent inline-flex items-center gap-1 disabled:opacity-50"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{downloadingAll ? "Downloading..." : "Download All (Audited)"}</span>
        </button>
      )}
    </div>

    {evidenceLoading ? (
      <div className="py-12 flex flex-col items-center justify-center text-gray-400 gap-2">
        <Loader2 className="w-6 h-6 animate-spin text-[#016EA6]" />
        <span className="text-xs font-medium">Loading verified evidence...</span>
      </div>
    ) : evidence.length === 0 ? (
      <div className="py-10 text-center bg-gray-50/60 rounded-2xl border border-dashed border-gray-200">
        <FileText className="w-8 h-8 text-gray-300 mx-auto mb-2" />
        <p className="text-xs font-bold text-gray-700">No evidence submitted yet</p>
        <p className="text-[11px] text-gray-400 mt-0.5">
          Neither party has uploaded photos, documents, or reference files for this dispute.
        </p>
      </div>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        {evidence.map((item, index) => (
          <div
            key={item.id || index}
            className="relative rounded-2xl overflow-hidden bg-gray-50 border border-gray-100 group transition-all hover:shadow-sm"
          >
            <div className="absolute top-2 left-2 z-10 flex items-center gap-1">
              <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full shadow-xs bg-purple-100 text-purple-700">
                {evidenceTypeLabel(item.evidence_type)}
              </span>
              {item.moderation_status && item.moderation_status !== "pending" && (
                <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full shadow-xs bg-emerald-600 text-white">
                  {formatStatusLabel(item.moderation_status)}
                </span>
              )}
            </div>
            <DocumentPreview
              url={item.deliveryUrl}
              contentType={item.content_type || ""}
              filename={item.original_filename || `Evidence #${index + 1}`}
              caption={item.caption}
              className="h-36 sm:h-44 w-full"
              onClick={() => onOpen(index)}
              onDownload={() => onDownload(item)}
            />
          </div>
        ))}
      </div>
    )}
  </div>
);

export default DisputeEvidenceGallery;
