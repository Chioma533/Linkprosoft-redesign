import React, { useMemo, useState } from "react";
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
  const { metrics, disputes, isLoading, resolveDispute } = useAdminDisputes();

  const filteredDisputes = useMemo(() => disputes.filter((dispute) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      dispute.id.toLowerCase().includes(query) ||
      dispute.jobTitle.toLowerCase().includes(query) ||
      dispute.raisedBy.toLowerCase().includes(query) ||
      dispute.against.toLowerCase().includes(query);

    const matchesRaisedBy =
      raisedByFilter === "all"
        ? true
        : raisedByFilter === "client"
          ? dispute.raisedBy.includes("Samuel")
          : dispute.raisedBy.includes("Elvis");

    const matchesStatus =
      statusFilter === "all" ? true : dispute.status === statusFilter;

    return matchesSearch && matchesRaisedBy && matchesStatus;
  }), [disputes, searchQuery, raisedByFilter, statusFilter]);

  if (selectedDispute) {
    return (
      <AdminDisputeDetails
        dispute={{
          ...selectedDispute,
          amount: selectedDispute.numericAmount || 85000,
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
        disputes={filteredDisputes}
        isLoading={isLoading}
        searchQuery={searchQuery}
        raisedByFilter={raisedByFilter}
        statusFilter={statusFilter}
        onSearchChange={setSearchQuery}
        onRaisedByChange={setRaisedByFilter}
        onStatusChange={setStatusFilter}
        onView={setSelectedDispute}
      />
    </div>
  );
};

export default AdminDisputesSubpage;
