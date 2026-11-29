import { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { adminService } from "../api/services/adminService";

export default function useDisputeDetails(dispute) {
  const cleanDisputeId =
    dispute?.rawId ||
    dispute?.id?.replace?.(/^#/, "") ||
    dispute?.id;
  const [evidence, setEvidence] = useState([]);
  const [evidenceLoading, setEvidenceLoading] = useState(true);
  const [downloadingAll, setDownloadingAll] = useState(false);

  const fetchEvidence = useCallback(async () => {
    if (!cleanDisputeId) {
      setEvidenceLoading(false);
      return;
    }
    setEvidenceLoading(true);
    try {
      const response = await adminService.getDisputeEvidence(cleanDisputeId);
      const items = response?.data || response?.items || response || [];
      if (Array.isArray(items) && items.length > 0) {
        setEvidence(items);
      } else if (Array.isArray(dispute?.evidence)) {
        setEvidence(dispute.evidence);
      } else {
        setEvidence([]);
      }
    } catch (error) {
      console.warn("[AdminDisputeDetails] Error fetching dispute evidence:", error);
      setEvidence(Array.isArray(dispute?.evidence) ? dispute.evidence : []);
    } finally {
      setEvidenceLoading(false);
    }
  }, [cleanDisputeId, dispute?.evidence]);

  useEffect(() => {
    fetchEvidence();
  }, [fetchEvidence]);

  const downloadEvidence = useCallback(
    async (item) => {
      try {
        const response = await adminService.downloadEvidence(
          cleanDisputeId,
          item.media_id || item.id,
        );
        const url =
          response?.data?.downloadUrl ||
          response?.downloadUrl ||
          item.deliveryUrl;
        if (url) window.open(url, "_blank");
      } catch {
        if (item.deliveryUrl) window.open(item.deliveryUrl, "_blank");
      }
    },
    [cleanDisputeId],
  );

  const downloadAll = useCallback(async () => {
    if (!evidence.length) {
      toast.error("No evidence files available to download");
      return;
    }
    setDownloadingAll(true);
    toast.loading("Generating audited download links...", { id: "dl-all" });
    try {
      for (const item of evidence) await downloadEvidence(item);
      toast.success("Download links triggered and logged to audit trail", {
        id: "dl-all",
      });
    } catch {
      toast.error("Failed to download some evidence files", { id: "dl-all" });
    } finally {
      setDownloadingAll(false);
    }
  }, [downloadEvidence, evidence]);

  return {
    cleanDisputeId,
    evidence,
    evidenceLoading,
    downloadingAll,
    fetchEvidence,
    downloadEvidence,
    downloadAll,
  };
}
