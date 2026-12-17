import { useMemo } from "react";
import { useAuthStore } from "../store/authStore";

// The current payment-history endpoint exposes raw payment rows whose identity
// and amount-unit contract does not support authoritative wallet accounting.
// Keep financial values unavailable until the ledger-backed summary/history
// contract described in the remediation plan is deployed.
export const useWalletData = () => {
  const { user } = useAuthStore();

  return useMemo(() => ({
    user,
    financialDataAvailable: false,
    availableBalance: null,
    totalEarnings: null,
    pendingEarnings: null,
    totalWithdrawn: null,
    activeEscrows: [],
    recentTransactions: [],
    upcomingPayments: [],
  }), [user]);
};
