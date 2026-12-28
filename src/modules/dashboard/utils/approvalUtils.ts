export const getManagerApprovalStatus = (
  row: any,
  isManager: boolean,
): string => {
  if (!row) return "-";

  // 👉 If user is manager → N/A
  if (isManager) {
    return "N/A";
  }

  // 👉 Not manager → check approval
  if (row.ApproverStatus === true) {
    return "Approved";
  }

  if (row.RejectedBy?.EMail) {
    return "Rejected";
  }

  return "Pending";
};

export const getCeoApprovalStatus = (
  row: any,
): string => {
  if (!row) return "-";

  if (row.CEOStatus === true) {
    return "Approved";
  }

  if (row.FinalRejectedBy?.EMail) {
    return "Rejected";
  }

  return "Pending";
};
