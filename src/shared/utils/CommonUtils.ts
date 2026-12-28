import { constants } from "../../config/constants";
import { ICurrencyData } from "../../types/Types";

// Returns the symbol of a currency, falling back to INR.
export function getCurrencySymbol(currency?: ICurrencyData | null): string {
  return currency?.Symbol || constants.DefaultCurrency.Symbol;
}

// Removes currency symbols, commas and spaces for amount searches.
export function normalizeAmountSearch(
  value: unknown,
  currencies: (ICurrencyData | undefined)[] = [],
): string {
  let text = String(value ?? "").toLowerCase();
  [constants.DefaultCurrency.Symbol, ...currencies.map(getCurrencySymbol)].forEach(
    (symbol) => {
      text = text.split(symbol.toLowerCase()).join("");
    },
  );
  return text.replace(/[,\s]/g, "");
}

export function formatCurrency(
  value: number | string,
  currency?: ICurrencyData | null,
): string {
  const numberValue = typeof value === "string" ? parseFloat(value) : value;
  if (numberValue === null || numberValue === undefined) return numberValue;

  const formatted = numberValue.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const symbol = getCurrencySymbol(currency);
  return formatted.startsWith("-")
    ? `-${symbol}${formatted.slice(1)}`
    : `${symbol}${formatted}`;
}
