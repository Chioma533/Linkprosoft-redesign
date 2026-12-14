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

export const getUnreadMessagesCount = (messages) => (messages || []).filter((message) => message.unread).length;

export const getUnreadNotificationsCount = (notifications) =>
  (notifications || []).filter((notification) => notification.unread || !notification.is_read).length;