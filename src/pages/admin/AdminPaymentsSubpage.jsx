import { useState } from "react";
import { Users } from "lucide-react";
import FinanceOverviewTab from "./components/finance/FinanceOverviewTab";
import FinancePayoutsTab from "./components/finance/FinancePayoutsTab";
import FinanceRefundsTab from "./components/finance/FinanceRefundsTab";
import FinanceCommissionTab from "./components/finance/FinanceCommissionTab";
import FinanceEscrowPanel from "./components/finance/FinanceEscrowPanel";
import FinanceTransactionsPanel from "./components/finance/FinanceTransactionsPanel";
import { useAdminPaymentsData } from "./hooks/useAdminPaymentsData";

const financeTabs = [
  { id: "overview", label: "Overview" },
  { id: "transactions", label: "Transactions" },
  { id: "escrow", label: "Escrow" },
  { id: "payouts", label: "Payouts" },
  { id: "refunds", label: "Refunds" },
  { id: "commission", label: "Commission" },
];

const formatCurrency = (value) => value === undefined || value === null
  ? null
  : typeof value === "number" ? `₦${value.toLocaleString()}` : value;

const formatTrend = (trend) => {
  if (trend === undefined || trend === null) return "";
  if (typeof trend === "number") return `${trend >= 0 ? "+" : ""}${trend}% this week`;
  return trend;
};

const AdminPaymentsSubpage = () => {
  const [activeFinanceTab, setActiveFinanceTab] = useState("overview");
  const data = useAdminPaymentsData(activeFinanceTab);
  const value = (metric) => formatCurrency(metric?.value ?? metric) || (data.isLoading ? "..." : "₦0");
  const metrics = data.escrowMetrics;
  const escrowStats = [
    { id: "total-held", title: "Total Held", value: value(metrics?.totalHeld), trend: formatTrend(metrics?.totalHeld?.growthPercentage ?? metrics?.totalHeldTrend), icon: Users, iconColor: "text-[#016EA6]" },
    { id: "awaiting-completion", title: "Awaiting Completion", value: value(metrics?.awaitingCompletion), trend: formatTrend(metrics?.awaitingCompletion?.growthPercentage ?? metrics?.awaitingCompletionTrend), icon: Users, iconColor: "text-[#016EA6]" },
    { id: "ready-release", title: "Ready for Release", value: value(metrics?.readyForRelease), trend: formatTrend(metrics?.readyForRelease?.growthPercentage ?? metrics?.readyForReleaseTrend), icon: Users, iconColor: "text-[#016EA6]" },
    { id: "under-dispute", title: "Under Dispute", value: value(metrics?.underDispute), trend: formatTrend(metrics?.underDispute?.growthPercentage ?? metrics?.underDisputeTrend), icon: Users, iconColor: "text-rose-500", bgColor: "bg-[#FFF1F2]" },
  ];

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto pb-12">
      <header><h1 className="text-2xl sm:text-[28px] font-extrabold text-gray-900 tracking-tight">Good Morning Admin</h1><p className="text-xs sm:text-sm text-gray-400 font-medium mt-1">Review identity documents, certifications, and portfolios before approving professionals to join the marketplace.</p></header>
      <nav className="flex items-center gap-6 border-none overflow-x-auto pb-1 pt-2 select-none" aria-label="Finance sections">
        {financeTabs.map((tab) => <button key={tab.id} onClick={() => setActiveFinanceTab(tab.id)} className={`text-xs sm:text-sm font-semibold transition-all relative cursor-pointer border-none whitespace-nowrap pb-2.5 ${activeFinanceTab === tab.id ? "text-[#016EA6] font-bold" : "text-gray-500 hover:text-gray-800"}`}><span>{tab.label}</span>{activeFinanceTab === tab.id && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#016EA6] rounded-full" />}</button>)}
      </nav>
      {activeFinanceTab === "overview" && <FinanceOverviewTab />}
      {activeFinanceTab === "payouts" && <FinancePayoutsTab />}
      {activeFinanceTab === "refunds" && <FinanceRefundsTab />}
      {activeFinanceTab === "commission" && <FinanceCommissionTab />}
      {activeFinanceTab === "escrow" && <FinanceEscrowPanel stats={escrowStats} records={data.escrowRecords} isLoading={data.isLoading} searchQuery={data.searchQuery} onSearchChange={data.setSearchQuery} />}
      {activeFinanceTab === "transactions" && <FinanceTransactionsPanel items={data.transactions} isLoading={data.isLoading} searchQuery={data.searchQuery} onSearchChange={data.setSearchQuery} statusFilter={data.statusFilter} onStatusChange={data.setStatusFilter} typeFilter={data.typeFilter} onTypeChange={data.setTypeFilter} onApply={data.fetchTabData} onExport={data.handleExportTransactions} isExporting={data.isExporting} />}
    </div>
  );
};

export default AdminPaymentsSubpage;
