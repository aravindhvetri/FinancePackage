import { constants } from "../../../config/constants";
import { IPaymentRequestData, IRequestPaymentData } from "../../../types/Types";

export function isSelectedAll(data: IPaymentRequestData[]) {
  if (data.length === 0) return false;
  return data.every((row) => row.selected);
}

// Name shown in "Payment To", used by both the table and the Excel export.
export function getPaymentTo(row: IPaymentRequestData): string {
  switch (row.PaymentType) {
    case "Employee benefits":
    case "Reimbursement":
      return row.PersonName?.Title || "-";
    case "Freelancer Payment":
      return row.PaymentFor?.FreelancerName || "-";
    default:
      if (row.VendorName?.VendorName) return row.VendorName.VendorName;
      if (row.PaymentType === "Salary") return row.PersonName?.Title || "-";
      return row.PaymentFor?.FreelancerName || "No selection";
  }
}

// Status shown in the table and the Excel export.
export function getPaymentStatus(
  row: IPaymentRequestData,
  payments: IRequestPaymentData[],
): "Payment Completed" | "Partially Paid" | "To be Paid" {
  if (row.PaymentProcess === constants.PaymentProcess.Completed) {
    return "Payment Completed";
  }

  const record = payments.find((item) => item.RequestID === row.Id);
  const isPartiallyPaid =
    row.PaymentProcess === constants.PaymentProcess.Inprogress &&
    !!record &&
    payments.some((item) => item.ParentReqPayID === record.Id);

  return isPartiallyPaid ? "Partially Paid" : "To be Paid";
}

export function formatDate(dateValue: string | Date) {
  if (!dateValue) return "-";

  const date = new Date(dateValue);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
}
