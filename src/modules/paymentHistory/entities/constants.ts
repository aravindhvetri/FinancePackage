import { constants } from "../../../config/constants";

export const HISTORY_START_YEAR = 2023;
export const PAYMENT_HISTORY_EXPORT_NAME = "CompletedPayments";
export const PAYEE_PAYMENT_HISTORY_EXPORT_NAME = "PaymentHistory";

export const PAYEE_MONTH_OPTIONS = [
  { label: "All Months", value: "" },
  ...constants.MonthOptions,
];
