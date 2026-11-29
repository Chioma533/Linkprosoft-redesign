export const formatEmployerJobCurrency = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace("NGN", "₦");

export const getEmployerJobStatusStyle = (status) => {
  if (status === "In Progress") return "bg-orange-50 text-orange-500";
  if (status === "Awaiting Escrow") return "bg-sky-50 text-[#016EA6]";
  if (status === "Awaiting Offers") return "bg-amber-50 text-amber-600";
  if (status === "Completed") return "bg-green-50 text-green-600";
  return "bg-red-50 text-red-500";
};
