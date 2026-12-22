import CaseIcon from "../../../components/icons/CaseIcon.jsx";
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  Wallet,
  X,
} from "lucide-react";
import { useState } from "react";
import StatsCard from "../../../components/ui/StatsCard";
import MoneyBag02Icon from "../../../components/icons/MoneyBag02Icon";
import { greeting } from "../../../utils/greeting";
import { formatCurrency } from "../../../utils/walletFormatting";
import { formatStatusLabel } from "../../../utils/status";

const WalletOverview = ({
  userName,
  financialDataAvailable,
  availableBalance,
  pendingEarnings,
  totalEarnings,
  totalWithdrawn,
  escrowHeld,
  pendingWithdrawal,
  currency,
  activeEscrows,
  recentTransactions,
  isLoading,
  error,
  onRetry,
  userRole,
  isDepositing,
  onDeposit,
  onOpenWithdraw,
}) => {
  const [showBalance, setShowBalance] = useState(true);
  const [isDepositInputOpen, setIsDepositInputOpen] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");
  const [depositInputError, setDepositInputError] = useState("");
  const financialValue = (value) => {
    if (isLoading) return "Loading...";
    return financialDataAvailable && value !== null && value !== undefined
      ? formatCurrency(value)
      : "Unavailable";
  };
  const depositControl = () => {
    if (isDepositInputOpen) {
      return (
        <div className="w-full md:w-auto">
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              const normalizedAmount = depositAmount.trim();
              if (!/^\d+(?:\.\d{1,2})?$/.test(normalizedAmount)) {
                setDepositInputError("Enter a valid amount, up to two decimal places.");
                return;
              }
              const [whole, fraction = ""] = normalizedAmount.split(".");
              const amountMinor =
                Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
              if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0) {
                setDepositInputError("Enter an amount greater than zero.");
                return;
              }

              setDepositInputError("");
              const started = await onDeposit(amountMinor);
              if (started) {
                setIsDepositInputOpen(false);
                setDepositAmount("");
              }
            }}
            className="flex items-center rounded-full border border-white/30 bg-white px-1.5 py-1.5"
          >
            <input
              type="text"
              inputMode="decimal"
              aria-label="Amount to deposit"
              placeholder="Type in the amount to deposit"
              value={depositAmount}
              onChange={(event) => {
                setDepositAmount(event.target.value);
                setDepositInputError("");
              }}
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-gray-800 outline-none placeholder:text-gray-400"
            />
            <button
              type="submit"
              aria-label="Continue to Paystack checkout"
              disabled={isDepositing}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#016EA6] text-white transition-colors hover:bg-[#015987] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ArrowUpRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Cancel deposit"
              onClick={() => {
                setIsDepositInputOpen(false);
                setDepositAmount("");
                setDepositInputError("");
              }}
              className="ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
          {depositInputError && (
            <p className="mt-1 px-2 text-xs text-rose-100">{depositInputError}</p>
          )}
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => setIsDepositInputOpen(true)}
        className="bg-[#E8F3FF] text-[#104F84] hover:bg-[#D7E9FF] px-3.5 py-2 rounded-full text-[11px] font-semibold flex items-center gap-2.5 cursor-pointer"
      >
        <span>Deposit Funds</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-2xl bg-white border border-[#D7E9FF]">
          <ArrowUpRight className="w-4 h-4 text-[#104F84]" />
        </span>
      </button>
    );
  };

  const stats = userRole === "employer"
    ? [
        { title: "Available Balance", value: availableBalance, icon: MoneyBag02Icon, iconColor: "text-blue-500" },
        { title: "Pending Withdrawal", value: pendingWithdrawal, icon: CaseIcon, iconColor: "text-[#016EA6]" },
        { title: "Escrow Held", value: escrowHeld, icon: CaseIcon, iconColor: "text-[#016EA6]" },
        { title: "Total Withdrawn", value: totalWithdrawn, icon: ArrowUpRight, iconColor: "text-[#016EA6]" },
      ]
    : [
        { title: "Available Balance", value: availableBalance, icon: MoneyBag02Icon, iconColor: "text-blue-500" },
        { title: "Pending Earnings", value: pendingEarnings, icon: CaseIcon, iconColor: "text-[#016EA6]" },
        { title: "Total Earnings", value: totalEarnings, icon: CaseIcon, iconColor: "text-[#016EA6]" },
        { title: "Total Withdrawn", value: totalWithdrawn, icon: ArrowUpRight, iconColor: "text-[#016EA6]" },
      ];

  return (
    <div className="space-y-8 animate-fade-in">
      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button type="button" onClick={onRetry} className="font-semibold underline">
            Retry
          </button>
        </div>
      )}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          {greeting(new Date())} {userName || "there"}
        </h2>
        <p className="text-sm text-gray-400 mt-1">
          Manage your wallet balance and transaction history from here.
        </p>
      </div>

      <div className="p-5 sm:p-6 rounded-3xl bg-[#E6F1F6]">
        <div className="p-6 bg-[#00273A] sm:p-8 rounded-3xl text-white relative overflow-hidden flex flex-col gap-6 md:flex-row md:items-center justify-between">
          <img
            src="/white-flow-bgdesign.png"
            alt=""
            aria-hidden
            className="pointer-events-none absolute right-0 top-0 h-full w-1/2 object-contain"
          />
          <div className="flex flex-col gap-6 w-full md:flex-row md:items-center md:justify-between relative z-10">
            <div className="flex flex-col gap-4 w-full">
              <div className="flex items-center justify-between w-full md:w-auto">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-full text-xs font-semibold backdrop-blur-xs border border-white/10">
                  <span>{currency || "NGN"}</span>
                </div>
                <div className="md:hidden">
                  {userRole === "employer" ? depositControl() : (
                    <button
                      onClick={onOpenWithdraw}
                      className="bg-[#E8F3FF] text-[#104F84] hover:bg-[#D7E9FF] px-3.5 py-2 rounded-full text-[11px] font-semibold flex items-center gap-2.5 cursor-pointer"
                    >
                      <span>Withdraw Funds</span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-2xl bg-white border border-[#D7E9FF]">
                        <ArrowUpRight className="w-4 h-4 text-[#104F84]" />
                      </span>
                    </button>
                  )}
                </div>
              </div>
              <div>
                <span className="text-xs text-sky-200 font-medium tracking-wide">
                  Wallet balance
                </span>
                <div className="flex items-center gap-3 mt-1">
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
                    {showBalance ? financialValue(availableBalance) : "₦ ••••••••"}
                  </h1>
                  <button
                    onClick={() => setShowBalance((visible) => !visible)}
                    className="p-1.5 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                  >
                    {showBalance ? (
                      <EyeOff className="w-5 h-5 text-sky-200" />
                    ) : (
                      <Eye className="w-5 h-5 text-sky-200" />
                    )}
                  </button>
                </div>
              </div>
            </div>
            <div className="hidden whitespace-nowrap md:block">
              {userRole === "employer" ? depositControl() : (
                <button
                  onClick={onOpenWithdraw}
                  className="flex bg-[#E8F3FF] text-[#104F84] hover:bg-[#D7E9FF] px-5 py-3 rounded-full text-sm font-semibold transition-all duration-300 items-center justify-center gap-3 relative z-10 cursor-pointer active:scale-95"
                >
                  <span>Withdraw Funds</span>
                  <span className="flex h-6 w-10 items-center justify-center rounded-2xl bg-white border border-[#D7E9FF]">
                    <ArrowUpRight className="w-4 h-4 text-[#104F84]" />
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {stats.map((stat) => (
          <StatsCard
            key={stat.title}
            title={stat.title}
            value={financialValue(stat.value)}
            icon={stat.icon}
            iconColor={stat.iconColor}
            trend={null}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-[#E5E7EB] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-bold text-gray-900">Active Escrow Payments</h3>
            </div>
            {isLoading ? (
              <p className="py-6 text-sm text-gray-500">Loading escrow details…</p>
            ) : activeEscrows.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-[0.15em]">
                      <th className="px-4 py-3 font-semibold">Job Title</th>
                      <th className="px-4 py-3 font-semibold">Counterparty</th>
                      <th className="px-4 py-3 font-semibold">Amount</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {activeEscrows.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                        <td className="px-4 py-4 text-sm font-medium text-gray-800">{item.jobTitle}</td>
                        <td className="px-4 py-4 text-sm text-gray-500">{item.professional}</td>
                        <td className="px-4 py-4 text-sm font-bold text-gray-800">{formatCurrency(item.amount)}</td>
                        <td className="px-4 py-4">
                          <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold bg-orange-50 text-orange-600">{formatStatusLabel(item.status)}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-gray-500 py-6">No active escrow payments.</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100/50">
          <h3 className="text-base font-bold text-gray-900 mb-6">Recent Transaction</h3>
          {isLoading ? (
            <p className="text-sm text-gray-500">Loading transactions…</p>
          ) : recentTransactions.length ? (
            <div className="space-y-4">
              {recentTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between gap-4 rounded-3xl border border-gray-100 bg-gray-50/80 p-4">
                  <div className="flex items-center gap-4">
                    <div className="text-[#016EA6] flex items-center justify-center shrink-0"><Wallet className="w-6 h-6" /></div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{transaction.title}</p>
                      <p className="text-xs text-gray-400 mt-1">{transaction.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[#016EA6]">{formatCurrency(transaction.amount, true)}</p>
                    <p className={`text-sm font-semibold mt-1 ${transaction.status === "Credit" ? "text-emerald-600" : "text-orange-600"}`}>{formatStatusLabel(transaction.status)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No wallet transactions yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default WalletOverview;
