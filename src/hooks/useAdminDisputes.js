import { useCallback, useState } from "react";
import { toast } from "react-hot-toast";
import { adminService } from "../api/services/adminService";
import { normalizeDispute } from "../utils/adminDisputes";

export default function useAdminDisputes() {
  const [metrics, setMetrics] = useState(null);
  const [disputes, setDisputes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  const fetchDisputesData = useCallback(async (params = {}) => {
    setIsLoading(true);
    try {
      const [metricsResponse, disputesResponse] = await Promise.allSettled([
        adminService.getDisputesMetrics(),
        adminService.getDisputes({ page: 1, limit: 20, ...params }),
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
        const paginationPayload = payload.pagination || payload.meta || {};
        const page = Number(paginationPayload.page ?? params.page ?? 1);
        const total = Number(paginationPayload.total ?? payload.total ?? items.length);
        const limit = Number(paginationPayload.limit ?? params.limit ?? 20);
        setPagination({
          page: Number.isFinite(page) ? page : 1,
          totalPages: Math.max(1, Number(paginationPayload.totalPages ?? Math.ceil(total / limit))),
          total: Number.isFinite(total) ? total : items.length,
        });
      } else {
        setDisputes([]);
        setPagination({ page: 1, totalPages: 1, total: 0 });
      }
    } catch (error) {
      console.warn("[AdminDisputesSubpage] Error fetching disputes:", error);
      setDisputes([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const resolveDispute = useCallback(async (disputeId, resolutionData) => {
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
      setDisputes((current) =>
        current.map((dispute) =>
          dispute.id === disputeId || dispute.rawId === disputeId
            ? { ...dispute, status: "resolved", statusText: "Resolved" }
            : dispute,
        ),
      );
      toast.success("Dispute resolved successfully");
      return true;
    } catch (error) {
      console.warn(
        "[AdminDisputesSubpage] Failed to arbitrate dispute on backend:",
        error,
      );
      toast.error(error.response?.data?.message || "Unable to resolve dispute.");
      return false;
    }
  }, []);

  return { metrics, disputes, isLoading, pagination, fetchDisputesData, setDisputes, resolveDispute };
}
