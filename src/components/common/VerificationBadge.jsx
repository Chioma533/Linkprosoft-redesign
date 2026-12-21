import React from "react";
import VerifiedBadge from "../ui/verified-badge";
import { getVerificationBadge } from "../../utils/verificationBadge";

/**
 * Three-tier VerificationBadge component for Linkprosoft.
 *
 * Tiers:
 * 1. Professional: Blue (#016EA6)
 * 2. Company / Employer: Gold (#D69A16)
 * 3. Government Agency: Ash/Grey (#73777D)
 *
 * Strict Rule: Returns null if user is unverified or maintenance has lapsed.
 * Never displays a placeholder, default checkmark, or grey badge for unverified accounts.
 */
const VerificationBadge = ({
  user,
  className = "",
  size = "md",
  showLabel = false,
  variant = "badge", // "badge" (pill) | "avatar" (circular overlay) | "icon" (minimal)
}) => {
  const badge = getVerificationBadge(user);
  if (!badge) return null;

  // Avatar floating overlay variant (e.g. on profile pictures)
  if (variant === "avatar") {
    const avatarBadgeSize =
      size === "lg" ? "lg" : size === "md" ? "sm" : "xs";
    const badgeColor = badge.className.split(" ")[1] || "text-[#016EA6]";

    return (
      <span
        role="status"
        aria-label={badge.ariaLabel}
        title={badge.ariaLabel}
        className={`inline-flex shrink-0 items-center ${className}`}
      >
        <VerifiedBadge
          size={avatarBadgeSize}
          className={`rounded-full bg-white ring-2 ring-white shadow-sm ${badgeColor}`}
          title={badge.ariaLabel}
        />
        <span className="sr-only">{badge.ariaLabel}</span>
      </span>
    );
  }

  const badgeSize = size === "lg" ? "sm" : "xs";
  const badgeColor = badge.className.split(" ")[1] || "text-[#016EA6]";

  return (
    <span
      role="status"
      aria-label={badge.ariaLabel}
      title={badge.ariaLabel}
      className={`inline-flex shrink-0 items-center gap-1 ${badgeColor} ${className}`}
    >
      <VerifiedBadge size={badgeSize} className={badgeColor} title={badge.ariaLabel} />
      {showLabel && (
        <span className="font-semibold capitalize">
          {badge.category}
        </span>
      )}
      <span className="sr-only">{badge.ariaLabel}</span>
    </span>
  );
};

export default VerificationBadge;
