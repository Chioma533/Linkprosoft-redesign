import { useState } from "react";
import { useWalletData } from "../../hooks/useWalletData";
import WalletOverview from "./components/WalletOverview";
import WithdrawalModal from "./components/WithdrawalModal";

const WalletSubpage = () => {
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const {
    user,
    financialDataAvailable,
    availableBalance,
    totalEarnings,
    pendingEarnings,
    totalWithdrawn,
    activeEscrows,
    recentTransactions,
    upcomingPayments,
  } = useWalletData();

  const userName =
    user?.fullName || user?.full_name || user?.name || "Samuel";

  return (
    <>
      <WalletOverview
        userName={userName}
        financialDataAvailable={financialDataAvailable}
        availableBalance={availableBalance}
        pendingEarnings={pendingEarnings}
        totalEarnings={totalEarnings}
        totalWithdrawn={totalWithdrawn}
        activeEscrows={activeEscrows}
        recentTransactions={recentTransactions}
        upcomingPayments={upcomingPayments}
        onOpenWithdraw={() => setIsWithdrawOpen(true)}
      />
      <WithdrawalModal
        isOpen={isWithdrawOpen}
        onClose={() => setIsWithdrawOpen(false)}
      />
    </>
  );
};

export default WalletSubpage;
