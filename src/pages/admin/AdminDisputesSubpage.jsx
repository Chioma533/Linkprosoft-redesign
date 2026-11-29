import React, { useEffect, useState } from "react";
import useAdminDisputes from "../../hooks/useAdminDisputes";
import AdminDisputeDetails from "./components/AdminDisputeDetails";
import DisputePageHeader from "./components/disputes/DisputePageHeader";
import DisputeStatCards from "./components/disputes/DisputeStatCards";
import DisputesTable from "./components/disputes/DisputesTable";

const AdminDisputesSubpage = () => {
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [raisedByFilter, setRaisedByFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const { metrics, disputes, isLoading, pagination, fetchDisputesData, resolveDispute } = useAdminDisputes();

  useEffect(() => {
    fetchDisputesData({
      page,
      search: searchQuery.trim() || undefined,
      status: statusFilter === "all" ? undefined : statusFilter,
      raisedBy: raisedByFilter === "all" ? undefined : raisedByFilter,
    });
  }, [fetchDisputesData, page, searchQuery, raisedByFilter, statusFilter]);

  if (selectedDispute) {
    return (
      <AdminDisputeDetails
        dispute={{
          ...selectedDispute,
          amount: selectedDispute.numericAmount,
        }}
        onBack={() => setSelectedDispute(null)}
        onResolve={resolveDispute}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto pb-12">
      <DisputePageHeader />
      <DisputeStatCards metrics={metrics} isLoading={isLoading} />
      <DisputesTable
        disputes={disputes}
        isLoading={isLoading}
        searchQuery={searchQuery}
        raisedByFilter={raisedByFilter}
        statusFilter={statusFilter}
        onSearchChange={setSearchQuery}
        onRaisedByChange={setRaisedByFilter}
        onStatusChange={setStatusFilter}
        onView={setSelectedDispute}
        pagination={pagination}
        onPageChange={setPage}
      />
    </div>
  );
};

export default AdminDisputesSubpage;
