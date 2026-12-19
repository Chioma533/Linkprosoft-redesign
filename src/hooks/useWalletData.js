import { useCallback, useEffect, useState } from "react";
import { useAuthStore } from "../store/authStore";
import { walletService } from "../api/services/walletService";

const fromMinorUnits = (minor) => {
  const num = Number(minor);
  return Number.isFinite(num) ? num / 100 : 0;
};

const formatEventTitle = (eventType, jobTitle) => {
  const labels = {
    deposit_settled: "Deposit settled",
    escrow_funded: "Escrow funded",
    escrow_released: "Escrow released",
    escrow_refunded: "Escrow refunded",
    withdrawal_requested: "Withdrawal requested",
    withdrawal_succeeded: "Withdrawal completed",
    withdrawal_failed: "Withdrawal failed",
    withdrawal_reversed: "Withdrawal reversed",
  };
  const label = labels[eventType] || String(eventType || "Transaction").replace(/_/g, " ");
  return jobTitle ? `${label} — ${jobTitle}` : label;
};

export const useWalletData = () => {
  const { user } = useAuthStore();
  const userId = user?.id || user?.userId;
  const [state, setState] = useState({
    financialDataAvailable: false,
    isLoading: false,
    error: null,
    availableBalance: null,
    totalEarnings: null,
    pendingEarnings: null,
    totalWithdrawn: null,
    escrowHeld: null,
    pendingWithdrawal: null,
    activeEscrows: [],
    recentTransactions: [],
    upcomingPayments: [],
  });

  const loadWallet = useCallback(async () => {
    if (!userId) return;
    setState((current) => ({ ...current, isLoading: true, error: null }));
    try {
      const [summary, escrows, txResult] = await Promise.all([
        walletService.getWalletSummary(),
        walletService.getWalletEscrows(20),
        walletService.getWalletTransactions(1, 20),
      ]);

      const activeEscrows = (escrows || []).map((item) => ({
        id: item.id,
        assignmentId: item.assignmentId,
        jobTitle: item.jobTitle || "Escrow Assignment",
        professional: item.counterpartyName || (item.role === "employer" ? "Professional" : "Employer"),
        amount: fromMinorUnits(item.heldMinor ?? item.principalMinor),
        status: item.status === "disputed" ? "Disputed" : "Held in Escrow",
      }));

      const recentTransactions = (txResult?.items || []).map((tx) => {
        const signedMinor = tx.direction === "debit" ? -Math.abs(tx.amountMinor) : Math.abs(tx.amountMinor);
        const createdAt = tx.createdAt ? new Date(tx.createdAt) : null;
        return {
          id: tx.id,
          title: formatEventTitle(tx.eventType, tx.jobTitle),
          date:
            createdAt && !Number.isNaN(createdAt.getTime())
              ? createdAt.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })
              : "—",
          amount: fromMinorUnits(signedMinor),
          status: tx.direction === "credit" ? "Credit" : "Debit",
        };
      });

      const upcomingPayments = (escrows || [])
        .filter((item) => item.role === "professional" && item.status === "held")
        .map((item) => ({
          id: item.id,
          title: item.jobTitle || "Escrow Assignment",
          body: `From ${item.counterpartyName || "Employer"} · Held in escrow`,
          amount: fromMinorUnits(item.heldMinor ?? item.principalMinor),
        }));

      setState({
        financialDataAvailable: true,
        isLoading: false,
        error: null,
        availableBalance: fromMinorUnits(summary?.availableMinor),
        totalEarnings: fromMinorUnits(summary?.totalEarningsMinor),
        pendingEarnings: fromMinorUnits(summary?.pendingEarningsMinor),
        totalWithdrawn: fromMinorUnits(summary?.totalWithdrawnMinor),
        escrowHeld: fromMinorUnits(summary?.escrowHeldMinor),
        pendingWithdrawal: fromMinorUnits(summary?.pendingWithdrawalMinor),
        activeEscrows,
        recentTransactions,
        upcomingPayments,
      });
    } catch (error) {
      setState((current) => ({
        ...current,
        financialDataAvailable: false,
        isLoading: false,
        error: error?.response?.data?.message || error?.message || "Unable to load ledger-backed wallet data.",
      }));
    }
  }, [userId]);

  useEffect(() => {
    loadWallet();
  }, [loadWallet]);

  return {
    user,
    ...state,
    refreshWallet: loadWallet,
  };
};
