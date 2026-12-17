export const getUserRole = (user) => user?.role || "professional";

export const isUserVerified = (user) =>
  Boolean(
    user?.isVerified ||
    user?.is_verified ||
    user?.account_verified ||
    user?.verified === true ||
    user?.verified === "verified" ||
    user?.verificationStatus === "verified" ||
    user?.verificationStatus === "approved" ||
    user?.verification_status === "verified" ||
    user?.verification_status === "approved" ||
    user?.verification?.status === "verified" ||
    user?.verification?.status === "approved"
  );

export const getUserDisplayName = (user, role, professionalFallback = "Queen Michael") =>
  user?.fullName || user?.full_name || (role === "employer" ? "Employer User" : professionalFallback);

export const getUnreadMessagesCount = (messages, threads) => {
  if (Array.isArray(threads) && threads.length > 0) {
    return threads.reduce((total, thread) => total + Math.max(0, Number(thread?.unreadCount || 0)), 0);
  }
  return (messages || []).filter((message) => Boolean(message?.unread) || Number(message?.unreadCount || 0) > 0).length;
};

export const getUnreadNotificationsCount = (notifications, authoritativeUnreadCount) => {
  if (typeof authoritativeUnreadCount === "number" && Number.isFinite(authoritativeUnreadCount)) {
    return Math.max(0, Math.floor(authoritativeUnreadCount));
  }
  return (notifications || []).filter((notification) => {
    if (typeof notification?.isRead === "boolean") return !notification.isRead;
    if (typeof notification?.unread === "boolean") return notification.unread;
    return !notification?.is_read;
  }).length;
};

export const formatUnreadBadgeCount = (count) => {
  const numeric = Number(count);
  if (!Number.isFinite(numeric) || numeric <= 0) return "";
  const whole = Math.floor(numeric);
  return whole > 99 ? "99+" : String(whole);
};

export const getNotificationBellAriaLabel = (count) => {
  const numeric = Number(count);
  if (!Number.isFinite(numeric) || numeric <= 0) return "Notifications";
  return `Notifications, ${Math.floor(numeric)} unread`;
};