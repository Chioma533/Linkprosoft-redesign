import { FiLoader } from "react-icons/fi";
import { ProgressSteps, EscrowBanner, JobSummaryCard, AcceptedOfferCard } from "./PaymentCheckoutCards";
import { formatPaymentCurrency } from "../paymentFormatting";
import { formatStatusLabel } from "../../../utils/status";
import DashboardNavbar from "../../../components/layout/DashboardNavbar";

const statusMessages = {
  pending_payment: "The provider has not confirmed this payment yet. Check again in a moment before starting another payment.",
  pending_admin_approval: "Payment received. Escrow will be funded after the platform review is complete.",
  held_in_escrow: "Payment verified and held in escrow. The professional can begin work.",
  released: "This payment has already been released.",
  payment_rejected: "The payment was not completed. You can try checkout again.",
};

export const PaymentStatusView = ({
  paymentReference, isVerifying, verificationError, verifiedPayment, canRetry,
  isProcessing, onVerify, onRetryPayment, onGoToDashboard,
}) => (
  <main className="flex min-h-screen items-center justify-center bg-[#f5f6f7] px-4 py-10">
    <section className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm" aria-live="polite">
      <h1 className="text-xl font-semibold text-gray-900">Payment status</h1>
      {isVerifying && <p className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-600"><FiLoader className="h-4 w-4 animate-spin" />Verifying payment with the provider…</p>}
      {verificationError && <p role="alert" className="mt-4 text-sm text-rose-700">{verificationError}</p>}
      {verifiedPayment && <p role="status" className="mt-4 text-sm leading-6 text-gray-600">{statusMessages[verifiedPayment.status] || "Payment status returned by the provider: " + formatStatusLabel(verifiedPayment.status)}</p>}
      {!isVerifying && !verifiedPayment && !verificationError && <p className="mt-4 text-sm text-gray-600">Checking the payment provider…</p>}
      <div className="mt-6 flex flex-col gap-3">
        {(verifiedPayment?.status === "pending_payment" || verificationError) && <button type="button" disabled={isVerifying} onClick={() => onVerify(paymentReference)} className="rounded-full border border-[#016EA6] px-5 py-2.5 text-sm font-medium text-[#016EA6] disabled:opacity-60">Check payment again</button>}
        {canRetry && <button type="button" disabled={isProcessing} onClick={onRetryPayment} className="rounded-full bg-[#016EA6] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60">{isProcessing ? "Starting checkout…" : "Try payment again"}</button>}
        <button type="button" onClick={onGoToDashboard} className="rounded-full bg-gray-100 px-5 py-2.5 text-sm font-medium text-gray-700">Go to Dashboard</button>
      </div>
    </section>
  </main>
);

export const OfferUnavailableView = ({ onReturn }) => (
  <main className="flex min-h-screen items-center justify-center bg-[#f5f6f7] px-4 py-10">
    <section className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm"><h1 className="text-xl font-semibold text-gray-900">Offer details unavailable</h1><p className="mt-3 text-sm text-gray-600">Return to Manage Jobs and select an offer before starting checkout.</p><button type="button" onClick={onReturn} className="mt-6 rounded-full bg-[#016EA6] px-5 py-2.5 text-sm font-medium text-white">Return to Manage Jobs</button></section>
  </main>
);

export const PaymentCheckoutView = ({
  job, offer, serviceCost, walletBalance, walletHasEnough,
  isWalletLoading, walletError, isProcessing, onBack,
  onGoToWallet, onRefreshWallet, onPay,
}) => (
  <div className="min-h-screen bg-[#f5f6f7] font-sans text-[#202020]">
    <DashboardNavbar title="payment" onBack={onBack} />
    <main className="mx-auto grid max-w-[1200px] grid-cols-1 gap-5 px-6 py-6 lg:grid-cols-[1fr_320px]">
      <section className="space-y-4"><ProgressSteps /><EscrowBanner /><div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><JobSummaryCard job={job} /><AcceptedOfferCard offer={offer} /></div></section>
      <aside className="h-fit rounded-2xl bg-white p-6 shadow-xs"><h2 className="text-[1rem] font-semibold text-[#1a1a1a]">Payment Summary</h2><div className="mt-5 space-y-4">
        <div className="flex items-center justify-between"><span className="text-[0.8rem] text-[#888]">Escrow amount</span><span className="text-[0.88rem] font-medium text-[#1a1a1a]">{formatPaymentCurrency(serviceCost)}</span></div>
        <div className="flex items-center justify-between"><span className="text-[0.8rem] text-[#888]">Available wallet balance</span><span className="text-[0.88rem] font-medium text-[#1a1a1a]">{isWalletLoading ? "Checking…" : walletBalance === null ? "Unavailable" : formatPaymentCurrency(walletBalance)}</span></div>
        <div className="border-t border-[#ebebeb]" />
        <div className="flex items-center justify-between"><span className="text-[0.8rem] text-[#888]">Deducted from wallet</span><span className="text-[1.25rem] font-bold leading-none text-[#111]">{formatPaymentCurrency(serviceCost)}</span></div>
      </div>
      {walletError && <div role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-700"><p>{walletError}</p><button type="button" onClick={onRefreshWallet} className="mt-2 font-semibold underline">Check wallet again</button></div>}
      {!walletError && !isWalletLoading && walletBalance !== null && !walletHasEnough && <div className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-800"><p>Your wallet balance is too low. Deposit funds in your wallet, then return to fund this escrow.</p><button type="button" onClick={onGoToWallet} className="mt-2 font-semibold underline">Go to wallet</button></div>}
      <button id="pay-to-escrow-btn" type="button" disabled={isProcessing || isWalletLoading || Boolean(walletError) || !walletHasEnough} onClick={onPay} className="mt-6 w-full rounded-full bg-[#016EA6] py-3 text-[0.82rem] font-medium text-white transition hover:bg-[#015a8a] active:scale-[0.98] cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2">{isProcessing ? <><FiLoader className="w-4 h-4 animate-spin" /><span>Funding escrow…</span></> : isWalletLoading ? <span>Checking wallet…</span> : walletError ? <span>Wallet unavailable</span> : !walletHasEnough ? <span>Insufficient balance</span> : <span>Fund escrow from wallet</span>}</button>
      <p className="mt-3 text-center text-[0.68rem] text-[#888]">The agreed project amount is moved from your wallet into this assignment’s escrow. No additional employer fee is charged.</p></aside>
    </main>
  </div>
);
