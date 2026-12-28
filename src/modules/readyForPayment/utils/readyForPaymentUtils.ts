import { IPaymentRequestData } from "../../../types/Types";

export function isSelectedAll(data: IPaymentRequestData[]) {
  if (data.length === 0) return false;
  return data.every((row) => row.selected);
}

export function formatDate(dateValue: string | Date) {
  if (!dateValue) return "-";

  const date = new Date(dateValue);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
}
