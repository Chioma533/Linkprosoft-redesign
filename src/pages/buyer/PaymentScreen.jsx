import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import { paymentService } from "../../api/services/paymentService";
import { walletService } from "../../api/services/walletService";
import { OfferUnavailableView, PaymentCheckoutView, PaymentStatusView } from "./components/PaymentScreenViews";

const CHECKOUT_STORAGE_KEY = "linkprosoft:pending-escrow-checkout";

const readStoredCheckout = () => {
  try {
    const checkout = sessionStorage.getItem(CHECKOUT_STORAGE_KEY);
    return checkout ? JSON.parse(checkout) : null;
  } catch {
    return null;
  }
};

const createCheckoutContext = (job, offer, assignmentId) => ({
  job: { id: job.id, title: job.title, description: job.description, budget: job.budget, createdAt: job.createdAt },
  offer: {
    applicationId: offer.applicationId,
    name: offer.name,
    role: offer.role,
    price: offer.price,
    summary: offer.summary,
    rating: offer.rating,
    reviews: offer.reviews,
  },
  assignmentId,
});

const PaymentScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState("");
  const [verifiedPayment, setVerifiedPayment] = useState(null);
  const [walletSummary, setWalletSummary] = useState(null);
  const [isWalletLoading, setIsWalletLoading] = useState(true);
  const [walletError, setWalletError] = useState("");
  const [checkoutContext, setCheckoutContext] = useState(() => (
    location.state?.job && (location.state?.offer || location.state?.assignmentId)
      ? {
          job: location.state.job,
          offer: location.state.offer || null,
          assignmentId: location.state.assignmentId || null,
        }
      : readStoredCheckout()
  ));
  const searchParams = new URLSearchParams(location.search);
  const paymentReference = searchParams.get("reference") || searchParams.get("trxref");
  const activeJob = checkoutContext?.job || location.state?.job;
  const activeAssignmentId = checkoutContext?.assignmentId || location.state?.assignmentId || null;
  const rawOffer = checkoutContext?.offer || location.state?.offer;
  const parsedPrice = typeof rawOffer?.price === "number"
    ? rawOffer.price
    : Number(String(rawOffer?.price ?? activeJob?.budget ?? "").replace(/,/g, ""));
  const activeOffer = { ...(rawOffer || {}), numericPrice: parsedPrice };
  const serviceCost = activeOffer.numericPrice;
  const requiredMinor = Number.isFinite(serviceCost) ? Math.round(serviceCost * 100) : null;
  const walletHasEnough = Number.isSafeInteger(requiredMinor)
    && Boolean(walletSummary)
    && walletSummary.availableMinor >= requiredMinor;
  const loadEmployerWallet = useCallback(async () => {
    setIsWalletLoading(true);
    setWalletError("");
    try {
      const summary = await walletService.getWalletSummary();
      const availableMinor = Number(summary?.availableMinor);
      if (summary?.currency !== "NGN" || !Number.isSafeInteger(availableMinor) || availableMinor < 0) {
        throw new Error("Your employer wallet balance is unavailable or invalid.");
      }
      setWalletSummary({ availableMinor, currency: summary.currency });
    } catch (error) {
      setWalletSummary(null);
      setWalletError(error.response?.data?.message || error.message || "Unable to load your employer wallet balance.");
    } finally {
      setIsWalletLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEmployerWallet();
  }, [loadEmployerWallet]);

  const verifyPayment = useCallback(async (reference) => {
    setIsVerifying(true);
    setVerificationError("");
    try {
      const payment = await paymentService.verify(reference);
      setVerifiedPayment(payment);
      if (["pending_admin_approval", "held_in_escrow", "released"].includes(payment.status)) {
        sessionStorage.removeItem(CHECKOUT_STORAGE_KEY);
      }
    } catch (error) {
      setVerifiedPayment(null);
      setVerificationError(error.response?.data?.message || error.message || "Unable to verify this payment yet.");
    } finally {
      setIsVerifying(false);
    }
  }, []);

  useEffect(() => {
    if (paymentReference) verifyPayment(paymentReference);
  }, [paymentReference, verifyPayment]);

  const handlePayToEscrow = async () => {
    setIsProcessing(true);
    try {
      let assignmentId = activeAssignmentId;
      if (!activeJob?.id || (!activeOffer?.applicationId && !assignmentId) || !Number.isFinite(serviceCost) || serviceCost <= 0) {
        throw new Error("This offer is missing valid job, assignment, or price details. Return to Manage Jobs and try again.");
      }
      if (!walletSummary) {
        throw new Error(walletError || "Your employer wallet balance is unavailable. Refresh it and try again.");
      }
      if (!Number.isSafeInteger(requiredMinor) || walletSummary.availableMinor < requiredMinor) {
        throw new Error("Your employer wallet does not have enough available funds. Deposit funds before funding this escrow.");
      }
      if (!assignmentId) {
        const response = await axiosInstance.post(API_PATHS.JOBS.ACCEPT_APPLICATION(activeJob.id, activeOffer.applicationId));
        const data = response.data?.data ?? response.data;
        assignmentId = data?.assignment?.id || data?.assignmentId || data?.id;
        if (!assignmentId) throw new Error("The accepted offer did not return an assignment. Please try again or contact support.");
      }
      const nextContext = createCheckoutContext(activeJob, activeOffer, assignmentId);
      setCheckoutContext(nextContext);
      sessionStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(nextContext));
      const result = await walletService.confirmEngagement(assignmentId);
      if (!result?.escrowCreated) {
        throw new Error("Your confirmation was recorded, but escrow was not created. No wallet funds were moved; refresh and try again.");
      }
      sessionStorage.removeItem(CHECKOUT_STORAGE_KEY);
      toast.success("Escrow funded from your employer wallet.");
      navigate("/employer/dashboard", {
        state: { tab: "job-details", jobId: activeJob.id },
      });
    } catch (error) {
      console.error("Payment checkout error:", error);
      toast.error(error.response?.data?.message || error.message || "Unable to fund escrow. Please check your wallet balance and try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGoToDashboard = () => {
    if (!activeJob?.id) {
      navigate("/manage-jobs");
      return;
    }
    navigate("/employer/dashboard", { state: { tab: "job-details", jobId: activeJob.id } });
  };
  const canRetry = Boolean(
    checkoutContext?.assignmentId &&
    checkoutContext?.job?.id &&
    checkoutContext?.offer?.applicationId &&
    verifiedPayment?.status === "payment_rejected",
  );

  if (paymentReference) return <PaymentStatusView paymentReference={paymentReference} isVerifying={isVerifying} verificationError={verificationError} verifiedPayment={verifiedPayment} canRetry={canRetry} isProcessing={isProcessing} onVerify={verifyPayment} onRetryPayment={handlePayToEscrow} onGoToDashboard={handleGoToDashboard} />;
  if (!activeJob?.id || (!rawOffer?.applicationId && !activeAssignmentId) || !Number.isFinite(serviceCost) || serviceCost <= 0) {
    return <OfferUnavailableView onReturn={() => navigate("/manage-jobs")} />;
  }

  return <PaymentCheckoutView
    job={activeJob}
    offer={activeOffer}
    serviceCost={serviceCost}
    walletBalance={walletSummary ? walletSummary.availableMinor / 100 : null}
    walletHasEnough={walletHasEnough}
    isWalletLoading={isWalletLoading}
    walletError={walletError}
    isProcessing={isProcessing}
    onBack={() => navigate(-1)}
    onGoToWallet={() => navigate("/employer/dashboard", { state: { tab: "wallet" } })}
    onRefreshWallet={loadEmployerWallet}
    onPay={handlePayToEscrow}
  />;
};

export default PaymentScreen;
