export const toTaxAmountInput = (value: number | null | undefined): string =>
  value ? String(value) : "";

export const formatCurrency = (value: number | null | undefined) => {
  if (!value || value <= 0) return "0";

  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};
