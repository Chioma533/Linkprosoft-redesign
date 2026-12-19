import { useCallback, useEffect, useState } from "react";
import { useAuthStore } from "../store/authStore";
import { walletService } from "../api/services/walletService";

const fromMinorUnits = (minor, fieldName) => {
  if (minor === null || minor === undefined || minor === "") {
    throw new Error(`Wallet response is missing ${fieldName}.`);
  }
  const num = Number(minor);
  if (!Number.isSafeInteger(num) || num < 0) {
    throw new Error(`Wallet response contains an invalid ${fieldName}.`);
  }
  return num / 100;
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
    currency: null,
    activeEscrows: [],
    recentTransactions: [],
    upcomingPayments: [],
  });

  const loadWallet = useCallback(async () => {
    if (!userId) {
      setState((current) => ({
        ...current,
        financialDataAvailable: false,
        isLoading: false,
        error: "Your account could not be identified. Please refresh and try again.",
      }));
      return;
    }
    setState((current) => ({ ...current, isLoading: true, error: null }));
    try {
      const [summary, escrows, txResult] = await Promise.all([
        walletService.getWalletSummary(),
        walletService.getWalletEscrows(20),
        walletService.getWalletTransactions(1, 20),
      ]);

      const activeEscrows = escrows.map((item) => ({
        id: item.id,
        assignmentId: item.assignmentId,
        jobTitle: item.jobTitle || "Escrow Assignment",
        professional: item.counterpartyName || (item.role === "employer" ? "Professional" : "Employer"),
        amount: fromMinorUnits(item.heldMinor ?? item.principalMinor, "escrow amount"),
        status: item.status === "disputed" ? "Disputed" : "Held in Escrow",
      }));

      const recentTransactions = txResult.items.map((tx) => {
        const transactionAmount = fromMinorUnits(tx.amountMinor, "transaction amount");
        const createdAt = tx.createdAt ? new Date(tx.createdAt) : null;
        return {
          id: tx.id,
          title: formatEventTitle(tx.eventType, tx.jobTitle),
          date:
            createdAt && !Number.isNaN(createdAt.getTime())
              ? createdAt.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })
              : "—",
          amount: tx.direction === "debit" ? -transactionAmount : transactionAmount,
          status: tx.direction === "credit" ? "Credit" : "Debit",
        };
      });

      if (!summary?.currency) {
        throw new Error("Wallet response is missing its currency.");
      }

      setState({
        financialDataAvailable: true,
        isLoading: false,
        error: null,
        availableBalance: fromMinorUnits(summary.availableMinor, "available balance"),
        totalEarnings: fromMinorUnits(summary.totalEarningsMinor, "total earnings"),
        pendingEarnings: fromMinorUnits(summary.pendingEarningsMinor, "pending earnings"),
        totalWithdrawn: fromMinorUnits(summary.totalWithdrawnMinor, "total withdrawn"),
        escrowHeld: fromMinorUnits(summary.escrowHeldMinor, "escrow balance"),
        pendingWithdrawal: fromMinorUnits(summary.pendingWithdrawalMinor, "pending withdrawal"),
        currency: summary.currency,
        activeEscrows,
        recentTransactions,
        upcomingPayments: [],
      });
    } catch (error) {
      setState((current) => ({
        ...current,
        financialDataAvailable: false,
        isLoading: false,
        error: error?.response?.data?.message || error?.message || "Unable to load ledger-backed wallet data.",
        availableBalance: null,
        totalEarnings: null,
        pendingEarnings: null,
        totalWithdrawn: null,
        escrowHeld: null,
        pendingWithdrawal: null,
        activeEscrows: [],
        recentTransactions: [],
        upcomingPayments: [],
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
