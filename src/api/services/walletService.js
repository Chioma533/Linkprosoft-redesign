import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

const unwrapList = (response) => {
  if (!response) return [];

  const payload = response.data;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.data?.items)) return payload.data.items;
  if (Array.isArray(payload?.payments)) return payload.payments;
  if (Array.isArray(payload?.data?.payments)) return payload.data.payments;

  return [];
};

export const walletService = {
  getWallet: async () => {
    const response = await axiosInstance.get(API_PATHS.WALLET.GET_WALLET);
    return response.data?.data || response.data;
  },

  getWalletSummary: async () => {
    const response = await axiosInstance.get(API_PATHS.FINANCE.WALLET_SUMMARY);
    return response.data?.data ?? response.data;
  },

  confirmEngagement: async (assignmentId) => {
    const response = await axiosInstance.post(
      API_PATHS.FINANCE.CONFIRM_ENGAGEMENT(assignmentId),
      {},
      { headers: { "Idempotency-Key": `engagement-confirmation:${assignmentId}` } },
    );
    return response.data?.data ?? response.data;
  },

  releaseEscrow: async (assignmentId) => {
    const response = await axiosInstance.post(
      API_PATHS.FINANCE.RELEASE_ESCROW(assignmentId),
      {},
      { headers: { "Idempotency-Key": `escrow-release:${assignmentId}` } },
    );
    return response.data?.data ?? response.data;
  },

  getWalletEscrows: async (limit = 20, assignmentId) => {
    const response = await axiosInstance.get(API_PATHS.FINANCE.WALLET_ESCROWS, {
      params: { limit, ...(assignmentId ? { assignmentId } : {}) },
    });
    const payload = response.data?.data ?? response.data;
    if (!Array.isArray(payload?.escrows)) {
      throw new Error("Wallet escrow response is invalid.");
    }
    return payload.escrows;
  },

  getWalletTransactions: async (page = 1, limit = 20) => {
    const response = await axiosInstance.get(API_PATHS.FINANCE.WALLET_TRANSACTIONS, {
      params: { page, limit },
    });
    const payload = response.data?.data ?? response.data;
    if (!Array.isArray(payload?.items)) {
      throw new Error("Wallet transaction response is invalid.");
    }
    return {
      items: payload.items,
      total: Number(payload?.total ?? 0),
      page: Number(payload?.page ?? page),
      limit: Number(payload?.limit ?? limit),
    };
  },

  initiateEmployerDeposit: async (amountMinor) => {
    const response = await axiosInstance.post(
      API_PATHS.FINANCE.WALLET_DEPOSIT_INITIALIZE,
      { amountMinor },
    );
    return response.data?.data ?? response.data;
  },

  verifyEmployerDeposit: async (reference) => {
    const response = await axiosInstance.post(
      API_PATHS.FINANCE.WALLET_DEPOSIT_VERIFY,
      { reference },
    );
    return response.data?.data ?? response.data;
  },

  getPaymentHistory: async (userId, page = 1, limit = 20) => {
    const response = await axiosInstance.get(
      API_PATHS.PAYMENTS.GET_PAYMENT_HISTORY(userId),
      { params: { page, limit } },
    );

    return unwrapList(response);
  },

};
