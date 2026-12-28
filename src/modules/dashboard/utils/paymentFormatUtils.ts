import { ICurrencyData } from "../../../types/Types";
import {
  formatCurrency,
  getCurrencySymbol,
} from "../../../shared/utils/CommonUtils";

export const formatCurrencyINR = (value?: number, currency?: ICurrencyData) => {
 if (value === null || value === undefined) return `${getCurrencySymbol(currency)} 0.00`;

return formatCurrency(value, currency);
};

export const formatDateDDMMYY = (date?: string | Date) => {
if (!date) return "-";

const d = new Date(date);

const mm = String(d.getMonth() + 1).padStart(2, "0");
const dd = String(d.getDate()).padStart(2, "0");
const yy = String(d.getFullYear()).slice(-2);

return `${dd}/${mm}/${yy}`;
};

export const formatCGST = (
  cgst?: number,
  isGST?: boolean,
  currency?: ICurrencyData,
) => {
if (!isGST) return `${getCurrencySymbol(currency)} 0.00`;

if (cgst === null || cgst === undefined || cgst <= 0) {
  return `${getCurrencySymbol(currency)} 0.00`;
}

return formatCurrency(cgst, currency);
};
