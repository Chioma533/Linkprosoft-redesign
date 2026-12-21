import React, { useState } from "react";
import EvidenceLightbox from "../../../components/common/EvidenceLightbox";
import useDisputeDetails from "../../../hooks/useDisputeDetails";
import DisputeEvidenceGallery from "./disputes/DisputeEvidenceGallery";
import DisputeSidePanel from "./disputes/DisputeSidePanel";
import DisputeResolutionModal from "./disputes/DisputeResolutionModal";
import { formatStatusLabel } from "../../../utils/status";

const AdminDisputeDetails = ({ dispute, onBack, onResolve }) => {
  const [activeModal, setActiveModal] = useState(null);
  const [selectedParty, setSelectedParty] = useState(null);
  const [activeLightboxIdx, setActiveLightboxIdx] = useState(null);
  const {
    cleanDisputeId,
    evidence,
    evidenceLoading,
    downloadingAll,
    fetchEvidence,
    downloadEvidence,
    downloadAll,
  } = useDisputeDetails(dispute);

  const confirmResolution = async (type, percentage) => {
    setActiveModal(null);
    const resolved = await onResolve?.(dispute.id, { type, percentage });
    if (resolved === false) return;
    setActiveModal("success");
  };

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-gray-900 tracking-tight">
            {dispute.id || "Dispute"}
          </h1>
          <span className="bg-gray-100 text-gray-700 font-bold text-xs px-3 py-1 rounded-full">
            {formatStatusLabel(dispute.statusText || dispute.status || "Unknown")}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-3xl p-5 sm:p-6 border-none shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-lg sm:text-xl tracking-tight">
                {dispute.jobTitle || "Untitled job"}
              </h3>
              <span className="bg-[#FFF4E5] text-[#FF9800] font-bold text-xs px-3 py-1 rounded-full">
                {formatStatusLabel(dispute.statusText || "Unknown")}
              </span>
            </div>
            <div className="space-y-3 pt-1 text-xs font-semibold">
              <div className="flex items-center justify-between text-gray-600">
                <span className="text-gray-400">Job ID</span>
                <span className="font-bold text-gray-900">{dispute.jobId ? `#${String(dispute.jobId).replace(/^#/, "")}` : "Unavailable"}</span>
              </div>
              <div className="flex items-center justify-between text-gray-600">
                <span className="text-gray-400">Category</span>
                <span className="font-bold text-gray-900">{dispute.category || "Unavailable"}</span>
              </div>
              <div className="flex items-center justify-between text-gray-600">
                <span className="text-gray-400">Date Issued</span>
                <span className="font-bold text-gray-900">{dispute.date || "Unavailable"}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 sm:p-6 border-none shadow-xs space-y-3">
            <h3 className="font-extrabold text-gray-900 text-base sm:text-lg tracking-tight">
              Dispute Overview
            </h3>
            <span className="inline-block bg-[#E0F2FE] text-[#016EA6] px-3.5 py-1 rounded-full font-bold text-xs">
              Reason: {dispute.reason || "Unavailable"}
            </span>
            <p className="text-xs font-medium text-gray-500 leading-relaxed pt-1">
              {dispute.description || "No dispute description was supplied by the server."}
            </p>
          </div>

          <DisputeEvidenceGallery
            evidence={evidence}
            evidenceLoading={evidenceLoading}
            downloadingAll={downloadingAll}
            onDownloadAll={downloadAll}
            onDownload={downloadEvidence}
            onOpen={setActiveLightboxIdx}
          />
        </div>

        <DisputeSidePanel
          dispute={dispute}
          onSelectParty={setSelectedParty}
          onOpenResolution={setActiveModal}
        />
      </div>

      {selectedParty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h3 className="font-bold text-gray-900">{selectedParty.name}</h3>
            <p className="text-sm text-gray-500 mt-1">{selectedParty.role}</p>
            <p className="text-xs text-gray-400 mt-2">{selectedParty.email}</p>
            <button onClick={() => setSelectedParty(null)} className="mt-5 w-full py-2.5 bg-[#016EA6] text-white rounded-full text-xs font-bold">
              Close
            </button>
          </div>
        </div>
      )}

      {activeModal && (
        <DisputeResolutionModal
          type={activeModal === "success" ? null : activeModal}
          isSuccess={activeModal === "success"}
          onClose={() => setActiveModal(null)}
          onConfirm={confirmResolution}
          onBack={onBack}
        />
      )}

      {activeLightboxIdx !== null && evidence.length > 0 && (
        <EvidenceLightbox
          evidenceList={evidence}
          currentIndex={activeLightboxIdx}
          disputeId={cleanDisputeId}
          onClose={() => setActiveLightboxIdx(null)}
          onNavigate={setActiveLightboxIdx}
          onEvidenceUpdated={fetchEvidence}
        />
      )}
    </div>
  );
};

export default AdminDisputeDetails;
