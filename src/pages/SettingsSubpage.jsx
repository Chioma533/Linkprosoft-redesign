import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { notificationService } from "../api/services/notificationService";
import mediaService from "../api/services/mediaService";
import { profileService } from "../api/services/profileService";
import {
  Bell,
  ChevronRight,
  CreditCard,
  FileText,
  Headset,
  KeyRound,
  Link2,
  LogOut,
  Mail,
  Monitor,
  ShieldCheck,
  Sun,
  SunMoon,
  Moon,
  UserRound,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import Avatar from "../components/common/Avatar";
import MediaUploader from "../components/common/MediaUploader";
import { useDashboardStore } from "../store/dashboardStore";
import { useTheme } from "../context/useTheme";
import ChangePasswordModal from "../components/settings/ChangePasswordModal";
import LinkedAccountsModal from "../components/settings/LinkedAccountsModal";

const SettingRow = ({ icon: Icon, label, description, statusBadge, onClick, iconClass = "", trailing }) => {
  const contents = (
    <>
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconClass}`}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="flex-1 min-w-0 py-2 text-left">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-[#424242]">{label}</span>
          {statusBadge}
        </div>
        {description && (
          <p className="mt-0.5 text-[10px] leading-snug text-[#7A7A7A]">{description}</p>
        )}
      </div>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex min-h-[45px] w-full items-center gap-3 bg-white px-3 text-left transition-colors hover:bg-[#FCFCFC]"
      >
        {contents}
        {trailing || <ChevronRight className="h-3.5 w-3.5 text-[#777]" />}
      </button>
    );
  }

  return (
    <div className="flex min-h-[45px] items-center gap-3 bg-white px-3">
      {contents}
      {trailing}
    </div>
  );
};

const SettingSection = ({ title, children, id }) => (
  <section id={id}>
    <h2 className="mb-2 px-1 text-[12px] font-medium text-[#222]">{title}</h2>
    <div className="overflow-hidden rounded-xl border border-[var(--app-border)] bg-white divide-y divide-[var(--app-border)]">
      {children}
    </div>
  </section>
);

const NotificationSwitch = ({
  label,
  description,
  channelActive,
  enabled,
  disabled = false,
  onToggle,
  icon: Icon,
  iconClass,
}) => (
  <SettingRow
    icon={Icon}
    label={label}
    description={description}
    statusBadge={
      <span
        className={`rounded-full px-2 py-0.5 text-[9px] font-medium ${
          channelActive
            ? "bg-emerald-50 text-emerald-700"
            : "bg-amber-50 text-amber-700"
        }`}
      >
        {channelActive ? "Active" : "Saved preference · Delivery inactive"}
      </span>
    }
    iconClass={iconClass}
    trailing={
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label={label}
        disabled={disabled}
        onClick={(event) => {
          event.stopPropagation();
          if (!disabled) {
            onToggle(!enabled);
          }
        }}
        className={`relative h-[18px] w-[34px] shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
          enabled ? "bg-[#DCEEF5]" : "bg-[#E4E4E4]"
        }`}
      >
        <span
          className={`absolute top-[3px] h-3 w-3 rounded-full transition-all ${
            enabled ? "left-[16px] bg-[#0879A8]" : "left-[4px] bg-white"
          }`}
        />
      </button>
    }
  />
);

const ThemePreferenceSetting = () => {
  const { preference, setThemePreference } = useTheme();
  const options = [
    { value: "light", label: "Light", Icon: Sun },
    { value: "dark", label: "Dark", Icon: Moon },
    { value: "auto", label: "Default", Icon: Monitor },
  ];

  return (
    <SettingRow
      icon={SunMoon}
      label="Theme"
      iconClass="bg-[#FFF6E8] text-[#D28A21]"
      trailing={
        <div
          role="group"
          aria-label="Theme preference"
          className="flex items-center rounded-full bg-[#F3F4F5] p-0.5"
        >
          {options.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={preference === value}
              aria-label={`${label} theme`}
              title={`${label} theme`}
              onClick={() => setThemePreference(value)}
              className={`flex items-center gap-1 rounded-full px-2 py-1.5 text-[9px] transition-colors ${
                preference === value
                  ? "bg-[#0879A8] text-white"
                  : "text-[#777] hover:bg-white"
              }`}
            >
              <Icon className="h-3 w-3" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      }
    />
  );
};

const SettingsSubpage = () => {
  const { user, logout } = useAuthStore();
  const { setActiveTab } = useDashboardStore();
  const navigate = useNavigate();
  const userId = user?.id || user?.userId;
  const activeUserIdRef = useRef(userId);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [channels, setChannels] = useState({
    inApp: true,
    push: false,
    email: false,
  });
  const [prefsLoading, setPrefsLoading] = useState(true);
  const [prefsError, setPrefsError] = useState(null);
  const [isSavingPrefs, setIsSavingPrefs] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showLinkedAccounts, setShowLinkedAccounts] = useState(false);
  const role = user?.role || "professional";
  const currentMode = role === "employer" ? "Client" : "Professional";
  const name = user?.fullName || user?.full_name || user?.name || "Your account";
  const avatar = user?.avatar || user?.avatarUrl || user?.avatar_url;

  useEffect(() => {
    activeUserIdRef.current = userId;
  }, [userId]);

  const loadPreferences = useCallback(async () => {
    const requestedUserId = activeUserIdRef.current;
    setPrefsLoading(true);
    setPrefsError(null);
    try {
      const remote = await notificationService.getPreferences();
      if (activeUserIdRef.current !== requestedUserId) return;
      setPushEnabled(Boolean(remote.pushEnabled));
      setEmailEnabled(Boolean(remote.emailEnabled));
      setChannels({
        inApp: Boolean(remote.channels?.inApp ?? true),
        push: Boolean(remote.channels?.push ?? false),
        email: Boolean(remote.channels?.email ?? false),
      });
    } catch (err) {
      if (activeUserIdRef.current !== requestedUserId) return;
      setPrefsError(
        err?.response?.data?.message ||
          "Could not load notification preferences from the server."
      );
    } finally {
      if (activeUserIdRef.current === requestedUserId) {
        setPrefsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    setPushEnabled(false);
    setEmailEnabled(false);
    setChannels({ inApp: true, push: false, email: false });
    setPrefsError(null);
    loadPreferences();
  }, [loadPreferences, userId]);

  const handleToggleNotification = async (channel, nextValue) => {
    const requestedUserId = activeUserIdRef.current;
    const prevPrefs = { pushEnabled, emailEnabled };
    const nextPrefs = {
      pushEnabled: channel === "push" ? nextValue : pushEnabled,
      emailEnabled: channel === "email" ? nextValue : emailEnabled,
    };

    setPushEnabled(nextPrefs.pushEnabled);
    setEmailEnabled(nextPrefs.emailEnabled);
    setIsSavingPrefs(true);

    try {
      const saved = await notificationService.updatePreferences(nextPrefs);
      if (activeUserIdRef.current !== requestedUserId) return;
      setPushEnabled(Boolean(saved.pushEnabled));
      setEmailEnabled(Boolean(saved.emailEnabled));
      setChannels({
        inApp: Boolean(saved.channels?.inApp ?? true),
        push: Boolean(saved.channels?.push ?? false),
        email: Boolean(saved.channels?.email ?? false),
      });
      setPrefsError(null);
      toast.success("Notification preference saved to your account.");
    } catch (err) {
      if (activeUserIdRef.current !== requestedUserId) return;
      setPushEnabled(prevPrefs.pushEnabled);
      setEmailEnabled(prevPrefs.emailEnabled);
      toast.error(
        err?.response?.data?.message ||
          "Failed to save notification preferences to the server."
      );
    } finally {
      if (activeUserIdRef.current === requestedUserId) {
        setIsSavingPrefs(false);
      }
    }
  };

  const handleAvatarUploaded = async ({ mediaId }) => {
    try {
      const saved = await profileService.setAvatar(mediaId);
      const avatarUrl = saved?.avatarUrl || (await mediaService.getUrl(mediaId));
      useAuthStore.getState().setUserAvatar({ avatar: avatarUrl, avatarMediaId: mediaId });
      toast.success("Profile photo updated");
    } catch (uploadErr) {
      toast.error(uploadErr?.response?.data?.message || uploadErr?.message || "Could not update profile photo");
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="mx-auto w-full max-w-[900px] space-y-5 pb-8 pt-3">
      <div className="flex min-h-[54px] items-center justify-between gap-3 rounded-xl border border-[var(--app-border)] bg-white px-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E4F1F6] text-[#0879A8]">
            <Avatar
              name={name}
              avatar={avatar}
              imageClassName="h-full w-full object-cover"
              fallback={<span className="text-sm font-semibold">{name.charAt(0).toUpperCase()}</span>}
            />
          </div>
          <div>
            <p className="text-[9px] text-[#8A8A8A]">Account mode</p>
            <p className="mt-0.5 text-xs font-medium text-[#292929]">{currentMode}</p>
          </div>
          <div className="ml-2">
            <MediaUploader
              compact
              purpose="avatar"
              label={avatar ? "Change photo" : "Add photo"}
              onUploaded={handleAvatarUploaded}
            />
          </div>
        </div>
        <div className="flex shrink-0 items-center rounded-full bg-[#F5F5F5] p-0.5">
          {["Client", "Professional"].map((mode) => (
            <button
              key={mode}
              type="button"
              disabled={mode !== currentMode}
              aria-pressed={mode === currentMode}
              title={mode === currentMode ? `${mode} mode` : `${mode} mode is not available for this account`}
              className={`rounded-full px-3 py-1.5 text-[9px] transition-colors ${
                mode === currentMode
                  ? "bg-[#0879A8] text-white"
                  : "cursor-not-allowed text-[#929292]"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <SettingSection title="Account">
        <SettingRow
          icon={UserRound}
          label="Edit profile"
          iconClass="bg-[#EEF4FF] text-[#2876D2]"
          onClick={() => setActiveTab("profile")}
        />
        <SettingRow
          icon={KeyRound}
          label="Change password"
          iconClass="bg-[#FFF6E8] text-[#D28A21]"
          onClick={() => setShowChangePassword(true)}
        />
        <ThemePreferenceSetting />
      </SettingSection>

      <SettingSection title="Notification">
        {prefsError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 bg-red-50 px-3 py-2.5 text-[11px] text-red-700"
          >
            <span>{prefsError}</span>
            <button
              type="button"
              onClick={loadPreferences}
              className="shrink-0 rounded-full border border-red-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-red-700 hover:bg-red-100"
            >
              Retry
            </button>
          </div>
        )}
        <SettingRow
          icon={Bell}
          label="In-app notifications"
          description="Delivered in real time to your dashboard bell and notifications inbox."
          statusBadge={
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-medium text-emerald-700">
              {channels.inApp ? "Active" : "Inactive"}
            </span>
          }
          iconClass="bg-[#E6F4FA] text-[#0879A8]"
          trailing={
            <span className="text-[10px] font-semibold text-[#0879A8]">Always on</span>
          }
        />
        <NotificationSwitch
          icon={Bell}
          label="Push notification preference"
          description={
            channels.push
              ? "Receive browser or device push alerts."
              : "Only in-app notifications are currently delivered. Your choice is saved on your account for future push delivery."
          }
          channelActive={channels.push}
          iconClass="bg-[#FFF4E7] text-[#D8891C]"
          enabled={pushEnabled}
          disabled={prefsLoading || isSavingPrefs}
          onToggle={(val) => handleToggleNotification("push", val)}
        />
        <NotificationSwitch
          icon={Mail}
          label="Email notifications"
          description={
            channels.email
              ? "Opt in to receive emails for selected events (proposals received, application accepted, project invitations). Past notifications are not sent, and turning this off stops pending emails."
              : "Email delivery is not currently active on this server. Your opt-in preference is saved on your account for when it is enabled."
          }
          channelActive={channels.email}
          iconClass="bg-[#EAF5FF] text-[#2980C8]"
          enabled={emailEnabled}
          disabled={prefsLoading || isSavingPrefs}
          onToggle={(val) => handleToggleNotification("email", val)}
        />
      </SettingSection>

      <SettingSection title="Payment">
        <SettingRow
          icon={CreditCard}
          label="Payment method"
          iconClass="bg-[#EEF2FF] text-[#415AC7]"
          onClick={() => setActiveTab("wallet")}
        />
        <SettingRow
          icon={Link2}
          label="Linked accounts"
          iconClass="bg-[#EEF5F8] text-[#5D7E91]"
          onClick={() => setShowLinkedAccounts(true)}
        />
      </SettingSection>

      <SettingSection title="About">
        <SettingRow
          icon={ShieldCheck}
          label="Privacy policy"
          iconClass="bg-[#FFF2E8] text-[#C87937]"
          onClick={() => navigate("/privacy")}
        />
        <SettingRow
          icon={FileText}
          label="Terms and conditions"
          iconClass="bg-[#EEF4FF] text-[#5184D5]"
          onClick={() => navigate("/terms")}
        />
      </SettingSection>

      <SettingSection title="Help and support" id="help-support">
        <SettingRow
          icon={Headset}
          label="Contact support"
          iconClass="bg-[#F1EEFF] text-[#7961D3]"
          onClick={() => setActiveTab(role === "employer" ? "messages" : "chat")}
        />
      </SettingSection>

      <div className="overflow-hidden rounded-xl border border-[var(--app-border)] bg-white">
        <SettingRow
          icon={LogOut}
          label="Log out"
          iconClass="bg-[#FFF0EC] text-[#C4523C]"
          onClick={handleLogout}
        />
      </div>
      <ChangePasswordModal open={showChangePassword} onClose={() => setShowChangePassword(false)} />
      <LinkedAccountsModal open={showLinkedAccounts} onClose={() => setShowLinkedAccounts(false)} />
    </div>
  );
};

export default SettingsSubpage;
