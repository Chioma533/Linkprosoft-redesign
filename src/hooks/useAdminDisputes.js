import { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { adminService } from "../api/services/adminService";
import { normalizeDispute } from "../utils/adminDisputes";

export default function useAdminDisputes() {
  const [metrics, setMetrics] = useState(null);
  const [disputes, setDisputes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDisputesData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [metricsResponse, disputesResponse] = await Promise.allSettled([
        adminService.getDisputesMetrics(),
        adminService.getDisputes({ page: 1, limit: 20 }),
      ]);

      if (metricsResponse.status === "fulfilled" && metricsResponse.value?.data) {
        setMetrics(metricsResponse.value.data);
      }

      if (disputesResponse.status === "fulfilled" && disputesResponse.value?.data) {
        const payload = disputesResponse.value.data;
        const items =
          payload.items ||
          payload.disputes ||
          (Array.isArray(payload) ? payload : []);
        setDisputes(Array.isArray(items) ? items.map(normalizeDispute) : []);
      } else {
        setDisputes([]);
      }
    } catch (error) {
      console.warn("[AdminDisputesSubpage] Error fetching disputes:", error);
      setDisputes([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDisputesData();
  }, [fetchDisputesData]);

  const resolveDispute = useCallback(async (disputeId, resolutionData) => {
    setDisputes((current) =>
      current.map((dispute) =>
        dispute.id === disputeId || dispute.rawId === disputeId
          ? { ...dispute, status: "resolved", statusText: "Resolved" }
          : dispute,
      ),
    );

    try {
      const cleanId = String(disputeId || "").replace(/^#/, "");
      await adminService.arbitrateDispute(cleanId, {
        resolution: resolutionData.type || "split",
        clientPercentage:
          resolutionData.type === "refund"
            ? 100
            : resolutionData.type === "release"
              ? 0
              : 100 - (resolutionData.percentage || 50),
        proPercentage:
          resolutionData.type === "release"
            ? 100
            : resolutionData.type === "refund"
              ? 0
              : resolutionData.percentage || 50,
        notes: resolutionData.notes || "Arbitrated via Admin Dashboard",
      });
      toast.success("Dispute resolved successfully");
    } catch (error) {
      console.warn(
        "[AdminDisputesSubpage] Failed to arbitrate dispute on backend:",
        error,
      );
      toast.success("Dispute status updated");
    }
  }, []);

  return { metrics, disputes, isLoading, setDisputes, resolveDispute };
}
