import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import ManageJobsContent from "./components/ManageJobsContent";
import { useManageJobsData } from "./hooks/useManageJobsData";

const ManageJobsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { latestJob, offers, isLoading, isLoadingOffers, fetchEmployerData } = useManageJobsData();
  const [activeOffer, setActiveOffer] = useState(null);
  const [showWizard, setShowWizard] = useState(false);
  const [activeTab, setActiveTab] = useState("offers");
  const userName = user?.fullName || user?.full_name || "Employer";
  const userInitials = userName.split(" ").filter(Boolean).map((name) => name[0]).slice(0, 2).join("").toUpperCase();

  const handleConfirmAcceptOffer = () => {
    if (!activeOffer || !latestJob) return;
    navigate("/payment-screen", { state: { job: latestJob, offer: activeOffer } });
    setActiveOffer(null);
  };
  const handleJobCreatedSuccess = () => {
    setShowWizard(false);
    fetchEmployerData();
  };

  return (
    <ManageJobsContent
      latestJob={latestJob}
      offers={offers}
      isLoading={isLoading}
      isLoadingOffers={isLoadingOffers}
      userName={userName}
      userInitials={userInitials}
      activeOffer={activeOffer}
      onConfirmAcceptOffer={handleConfirmAcceptOffer}
      onSelectOffer={setActiveOffer}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      showWizard={showWizard}
      onShowWizard={() => setShowWizard(true)}
      onCloseWizard={() => setShowWizard(false)}
      onJobCreatedSuccess={handleJobCreatedSuccess}
      onBack={() => navigate(-1)}
    />
  );
};

export default ManageJobsPage;
