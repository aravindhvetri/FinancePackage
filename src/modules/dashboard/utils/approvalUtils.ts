import { constants } from "../../../config/constants";

// "Approved" when the history has an approved Manager entry, otherwise "N/A".
export const getManagerApprovalStatus = (row: any): string => {
  if (!row) return "-";

  try {
    const history = JSON.parse(row.ApprovalHistory || "[]");

    return history.some(
      (entry: any) =>
        entry.Position === "Manager" &&
        entry.Status === constants.RequestStatus.Approved,
    )
      ? "Approved"
      : "N/A";
  } catch {
    return "N/A";
  }
};

// "Pending" while waiting for the CEO, "Approved" once approved, otherwise "N/A".
export const getCeoApprovalStatus = (row: any): string => {
  if (!row) return "-";

  if (
    row.Status === constants.RequestStatus.Inprogress &&
    row.ApproverStatus === true &&
    row.CEOStatus === false
  ) {
    return "Pending";
  }

  return row.CEOStatus === true ? "Approved" : "N/A";
};
