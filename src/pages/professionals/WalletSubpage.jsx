import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useWalletData } from "../../hooks/useWalletData";
import { walletService } from "../../api/services/walletService";
import WalletOverview from "./components/WalletOverview";
import WithdrawalModal from "./components/WithdrawalModal";

const WalletSubpage = () => {
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [isDepositing, setIsDepositing] = useState(false);
  const [depositVerification, setDepositVerification] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const {
    user,
    financialDataAvailable,
    isLoading,
    error,
    availableBalance,
    totalEarnings,
    pendingEarnings,
    totalWithdrawn,
    escrowHeld,
    pendingWithdrawal,
    currency,
    activeEscrows,
    recentTransactions,
    refreshWallet,
  } = useWalletData();
  const isEmployer = user?.role === "employer";
  const callbackParams = new URLSearchParams(location.search);
  const depositReference =
    callbackParams.get("reference") || callbackParams.get("trxref");

  const verifyDeposit = useCallback(async (reference) => {
    setDepositVerification({
      reference,
      isVerifying: true,
      message: "Verifying your Paystack payment…",
    });
    try {
      const result = await walletService.verifyEmployerDeposit(reference);
      if (result?.credited === true) {
        await refreshWallet();
        toast.success("Deposit received and wallet balance updated.", {
          id: `wallet-deposit-${reference}`,
        });
        setDepositVerification(null);
        navigate("/employer/dashboard", { replace: true });
        return;
      }

      const status = String(result?.status || "unknown").toLowerCase();
      const message = ["pending", "ongoing", "processing"].includes(status)
        ? "Paystack is still processing this deposit. Check again shortly."
        : "Paystack has not confirmed this deposit. Your balance has not changed.";
      setDepositVerification({
        reference,
        isVerifying: false,
        message,
      });
    } catch (verificationError) {
      setDepositVerification({
        reference,
        isVerifying: false,
        message:
          verificationError?.response?.data?.message ||
          verificationError?.message ||
          "Unable to verify this deposit right now.",
      });
    }
  }, [navigate, refreshWallet]);

  useEffect(() => {
    if (isEmployer && depositReference?.startsWith("walletdep_")) {
      verifyDeposit(depositReference);
    }
  }, [depositReference, isEmployer, verifyDeposit]);

  const startDeposit = async (amountMinor) => {
    setIsDepositing(true);
    try {
      const checkout = await walletService.initiateEmployerDeposit(amountMinor);
      if (!checkout?.authorizationUrl) {
        throw new Error("The payment service did not return a checkout link.");
      }
      window.location.assign(checkout.authorizationUrl);
      return true;
    } catch (depositError) {
      toast.error(
        depositError?.response?.data?.message ||
          depositError?.message ||
          "Unable to start your deposit.",
      );
      return false;
    } finally {
      setIsDepositing(false);
    }
  };

  const userName =
    user?.fullName || user?.full_name || user?.name || "there";

  return (
    <>
      {depositVerification && (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800"
        >
          <span>{depositVerification.message}</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => verifyDeposit(depositVerification.reference)}
              disabled={depositVerification.isVerifying}
              className="font-semibold underline disabled:opacity-60"
            >
              {depositVerification.isVerifying ? "Checking…" : "Check again"}
            </button>
            <button
              type="button"
              onClick={() => {
                setDepositVerification(null);
                navigate("/employer/dashboard", { replace: true });
              }}
              className="font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
      <WalletOverview
        userName={userName}
        userRole={user?.role}
        financialDataAvailable={financialDataAvailable}
        isLoading={isLoading}
        error={error}
        onRetry={refreshWallet}
        availableBalance={availableBalance}
        pendingEarnings={pendingEarnings}
        totalEarnings={totalEarnings}
        totalWithdrawn={totalWithdrawn}
        escrowHeld={escrowHeld}
        pendingWithdrawal={pendingWithdrawal}
        currency={currency}
        activeEscrows={activeEscrows}
        recentTransactions={recentTransactions}
        isDepositing={isDepositing}
        onDeposit={startDeposit}
        onOpenWithdraw={() => setIsWithdrawOpen(true)}
      />
      {!isEmployer && (
        <WithdrawalModal
          isOpen={isWithdrawOpen}
          onClose={() => setIsWithdrawOpen(false)}
        />
      )}
    </>
  );
};

export default WalletSubpage;
