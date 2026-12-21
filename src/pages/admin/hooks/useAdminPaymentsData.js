import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { adminService } from "../../../api/services/adminService";
import { formatStatusLabel } from "../../../utils/status";

const getItems = (response, keys) => {
  const data = response?.data;
  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }
  return Array.isArray(data) ? data : [];
};

const amountLabel = (amount) => typeof amount === "number" ? `₦${amount.toLocaleString()}` : amount;
const dateLabel = (date) => date
  ? new Date(date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toLowerCase()
  : "";

const normalizeTransaction = (transaction) => ({
  id: transaction.id || transaction.transactionReference || `#TX-${Math.floor(Math.random() * 100000)}`,
  user: transaction.user?.name || (typeof transaction.user === "string" ? transaction.user : "User"),
  job: transaction.job?.title || (typeof transaction.job === "string" ? transaction.job : "Job Project"),
  type: transaction.type || "Escrow Deposit",
  amount: amountLabel(transaction.amount || 0),
  status: transaction.status || "Succesful",
  date: dateLabel(transaction.createdAt),
});

const normalizeEscrow = (escrow) => ({
  id: escrow.id || `#ESC-${Math.floor(Math.random() * 1000)}`,
  job: escrow.job?.title || (typeof escrow.job === "string" ? escrow.job : "Job Project"),
  client: escrow.client?.name || (typeof escrow.client === "string" ? escrow.client : "Client"),
  professional: escrow.professional?.name || (typeof escrow.professional === "string" ? escrow.professional : "Professional"),
  amount: amountLabel(escrow.amount || 0),
  date: dateLabel(escrow.createdAt),
  status: escrow.status || "Held",
});

export const useAdminPaymentsData = (activeTab) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [escrowRecords, setEscrowRecords] = useState([]);
  const [escrowMetrics, setEscrowMetrics] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const filtersRef = useRef({ searchQuery, statusFilter, typeFilter });
  filtersRef.current = { searchQuery, statusFilter, typeFilter };

  const fetchTabData = useCallback(async () => {
    setIsLoading(true);
    try {
      const filters = filtersRef.current;
      const queryParams = {
        page: 1,
        limit: 20,
        ...(filters.searchQuery.trim() ? { search: filters.searchQuery.trim() } : {}),
        ...(filters.statusFilter !== "all" ? { status: filters.statusFilter } : {}),
        ...(filters.typeFilter !== "all" ? { type: filters.typeFilter } : {}),
      };
      if (activeTab === "transactions") {
        const response = await adminService.getFinanceTransactions(queryParams);
        setTransactions(getItems(response, ["items", "transactions"]).map(normalizeTransaction));
      } else if (activeTab === "escrow") {
        const [metrics, list] = await Promise.allSettled([
          adminService.getEscrowMetrics(),
          adminService.getEscrowList({ page: 1, limit: 20 }),
        ]);
        if (metrics.status === "fulfilled" && metrics.value?.data) setEscrowMetrics(metrics.value.data);
        setEscrowRecords(list.status === "fulfilled"
          ? getItems(list.value, ["items", "escrows"]).map(normalizeEscrow)
          : []);
      }
    } catch (error) {
      console.warn(`[AdminPaymentsSubpage] Error fetching data for ${activeTab}:`, error);
    } finally {
      setIsLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === "transactions" || activeTab === "escrow") fetchTabData();
  }, [activeTab, fetchTabData]);

  const handleExportTransactions = async () => {
    setIsExporting(true);
    try {
      const params = {
        ...(searchQuery.trim() ? { search: searchQuery.trim() } : {}),
        ...(statusFilter !== "all" ? { status: statusFilter } : {}),
        ...(typeFilter !== "all" ? { type: typeFilter } : {}),
      };
      const items = getItems(await adminService.exportFinanceTransactions(params), ["items"]);
      if (!items.length) {
        toast.error("No transactions available to export");
        return;
      }
      const headers = ["ID", "User", "Job", "Type", "Amount", "Status", "Date"];
      const csvRows = items.map((item) => [
        item.id || item.transactionReference || "",
        item.user?.name || (typeof item.user === "string" ? item.user : ""),
        item.job?.title || (typeof item.job === "string" ? item.job : ""),
        item.type || "",
        item.amount ?? "",
        formatStatusLabel(item.status || ""),
        item.createdAt ? new Date(item.createdAt).toISOString() : "",
      ].map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","));
      const blob = new Blob([[headers.join(","), ...csvRows].join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `transactions-export-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success("Transactions exported successfully");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to export transactions");
    } finally {
      setIsExporting(false);
    }
  };

  return {
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    isLoading,
    transactions,
    escrowRecords,
    escrowMetrics,
    isExporting,
    fetchTabData,
    handleExportTransactions,
  };
};
