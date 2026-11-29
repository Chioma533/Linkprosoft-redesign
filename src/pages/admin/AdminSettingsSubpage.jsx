import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { adminService } from "../../api/services/adminService";
import { DEFAULT_VERIFICATION_CONFIG } from "../../utils/verificationConfig";
import AdminSettingsForms from "./components/AdminSettingsForms";
import AdminAdministratorRoster from "./components/AdminAdministratorRoster";

const initialSettings = {
  commissionRate: 10,
  payoutMin: 50,
  sessionExpiry: 24,
  minRating: DEFAULT_VERIFICATION_CONFIG.ratingPathway.minAverageRating,
  minJobs: DEFAULT_VERIFICATION_CONFIG.ratingPathway.minCompletedJobs,
  minReviews: DEFAULT_VERIFICATION_CONFIG.ratingPathway.minGenuineReviews,
  fraudProtection: DEFAULT_VERIFICATION_CONFIG.ratingPathway.fraudProtectionEnabled,
  gracePeriodDays: DEFAULT_VERIFICATION_CONFIG.subscriptionMaintenance.gracePeriodDays,
  enforceProSubscription: true,
  enforceCompanySubscription: true,
};

const AdminSettingsSubpage = () => {
  const [settings, setSettings] = useState(initialSettings);
  const [adminList, setAdminList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [adminForm, setAdminForm] = useState({ name: "", email: "", password: "", role: "Support Staff" });

  useEffect(() => {
    let active = true;
    const loadSettings = async () => {
      setIsLoading(true);
      try {
        const [settingsResponse, adminsResponse] = await Promise.all([
          adminService.getCommissionSettings(),
          adminService.getAdmins(),
        ]);
        if (!active) return;
        const data = settingsResponse?.data || settingsResponse || {};
        setSettings({
          commissionRate: Number(data.standard_commission_percentage ?? data.standardCommissionPercentage ?? 10),
          payoutMin: Number(data.minimum_wallet_payout ?? data.minimumWalletPayout ?? 50),
          sessionExpiry: Number(data.admin_session_expiry_hours ?? data.adminSessionExpiryHours ?? 24),
          minRating: Number(data.rating_min_average ?? data.ratingMinAverage ?? 4.5),
          minJobs: Number(data.rating_min_completed_jobs ?? data.ratingMinCompletedJobs ?? 10),
          minReviews: Number(data.rating_min_genuine_reviews ?? data.ratingMinGenuineReviews ?? 5),
          fraudProtection: Boolean(data.fraud_protection_enabled ?? data.fraudProtectionEnabled ?? true),
          enforceProSubscription: Boolean(data.subscription_professional_enabled ?? data.subscriptionProfessionalEnabled ?? true),
          enforceCompanySubscription: Boolean(data.subscription_company_enabled ?? data.subscriptionCompanyEnabled ?? true),
          gracePeriodDays: Number(data.subscription_grace_period_days ?? data.subscriptionGracePeriodDays ?? 7),
        });
        const admins = adminsResponse?.data || adminsResponse || [];
        setAdminList(Array.isArray(admins) ? admins.map((admin) => ({
          id: String(admin.id),
          name: admin.full_name || admin.name || "Administrator",
          email: admin.email,
          role: admin.role || "Support Staff",
          lastActive: admin.updated_at ? new Date(admin.updated_at).toLocaleString() : "Never",
          active: admin.account_status !== "suspended" && admin.is_active !== false,
        })) : []);
      } catch (error) {
        toast.error(error?.response?.data?.message || "Failed to load admin settings.");
      } finally {
        if (active) setIsLoading(false);
      }
    };
    loadSettings();
    return () => { active = false; };
  }, []);

  const updateSetting = (key, value) => setSettings((current) => ({ ...current, [key]: value }));
  const handleSaveConfigs = async () => {
    setIsSaving(true);
    try {
      await adminService.updateCommissionSettings({
        standardCommissionPercentage: settings.commissionRate,
        tieredCommissionEnabled: false,
        automaticPayoutsEnabled: false,
        minimumWalletPayout: settings.payoutMin,
        adminSessionExpiryHours: settings.sessionExpiry,
        ratingMinAverage: settings.minRating,
        ratingMinCompletedJobs: settings.minJobs,
        ratingMinGenuineReviews: settings.minReviews,
        fraudProtectionEnabled: settings.fraudProtection,
        subscriptionProfessionalEnabled: settings.enforceProSubscription,
        subscriptionCompanyEnabled: settings.enforceCompanySubscription,
        subscriptionGracePeriodDays: settings.gracePeriodDays,
        tiers: [],
      });
      toast.success("Platform settings and verification thresholds saved successfully!");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to save platform settings.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddAdmin = async (event) => {
    event.preventDefault();
    if (!adminForm.name.trim() || !adminForm.email.trim() || !adminForm.password) {
      toast.error("Please fill in name, email, and password fields.");
      return;
    }
    try {
      const response = await adminService.createAdmin(adminForm);
      const admin = response?.data || response;
      setAdminList((current) => [...current, {
        id: String(admin.id),
        name: admin.full_name || adminForm.name,
        email: admin.email || adminForm.email,
        role: admin.role || adminForm.role,
        lastActive: "Never",
        active: true,
      }]);
      setAdminForm({ name: "", email: "", password: "", role: "Support Staff" });
      setShowAddModal(false);
      toast.success(`${adminForm.name} added as an Administrator.`);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to add administrator.");
    }
  };

  const handleDeleteAdmin = async (id, name) => {
    try {
      await adminService.revokeAdmin(id);
      setAdminList((current) => current.filter((admin) => admin.id !== id));
      toast.success(`${name} account access revoked.`);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to revoke administrator access.");
    }
  };

  return (
    <div className="space-y-6">
      <header><h1 className="text-2xl font-bold text-gray-900 tracking-tight">System Configuration</h1><p className="text-sm text-gray-500 mt-1">Manage global fee rates, verification badge criteria, rating thresholds, and administrator access.</p></header>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <AdminSettingsForms values={settings} onChange={updateSetting} onSave={handleSaveConfigs} isLoading={isLoading} isSaving={isSaving} />
        <AdminAdministratorRoster admins={adminList} isLoading={isLoading} onDelete={handleDeleteAdmin} showAddModal={showAddModal} onShowAddModal={() => setShowAddModal(true)} onCloseAddModal={() => setShowAddModal(false)} form={adminForm} onFormChange={(key, value) => setAdminForm((current) => ({ ...current, [key]: value }))} onSubmit={handleAddAdmin} />
      </div>
    </div>
  );
};

export default AdminSettingsSubpage;
