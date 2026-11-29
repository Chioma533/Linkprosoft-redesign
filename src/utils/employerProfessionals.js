export const getProfessionalName = (professional) =>
  professional?.name ||
  professional?.fullName ||
  professional?.full_name ||
  professional?.user?.name ||
  professional?.user?.fullName ||
  [
    professional?.firstName || professional?.first_name,
    professional?.lastName || professional?.last_name,
  ]
    .filter(Boolean)
    .join(" ") ||
  "Professional";

export const getProfessionalInitials = (name) => {
  if (!name || typeof name !== "string") return "P";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "P";
  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

export const formatProfessionalCurrency = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace("NGN", "₦");
