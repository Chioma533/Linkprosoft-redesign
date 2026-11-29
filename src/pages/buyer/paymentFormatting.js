export const formatPaymentCurrency = (amount) => `₦${Number(amount || 0).toLocaleString()}`;
