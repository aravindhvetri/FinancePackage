import { formatCurrency } from "../../../shared/utils/CommonUtils";
import { ICurrencyData } from "../../../types/Types";

export const renderAmountOrDash = (
  value: number | undefined | null,
  currency?: ICurrencyData,
): string => (value ? formatCurrency(value, currency) : "-");
