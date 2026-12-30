/* eslint-disable @typescript-eslint/no-floating-promises */
import { IRequestApprovalsProps } from "../../entities/types";
import { useMemo } from "react";
import { formatDate } from "../../../../shared/utils/TimeFormat";

// Data and state layer for RequestApprovals.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const useRequestApprovals = ({ selectedRow }: IRequestApprovalsProps) => {
  const ceoApproval = useMemo(() => {
    if (!selectedRow?.ApprovalHistory) return null;

    try {
      const history = JSON.parse(selectedRow.ApprovalHistory);

      return history.find((h: any) => h.Position === "CEO") || null;
    } catch {
      return null;
    }
  }, [selectedRow]);

  const managerApproval = useMemo(() => {
    if (!selectedRow?.ApprovalHistory) return null;

    try {
      const history = JSON.parse(selectedRow.ApprovalHistory);

      return history.find((h: any) => h.Position === "Manager") || null;
    } catch {
      return null;
    }
  }, [selectedRow]);

  const managerApprovalDate = selectedRow?.ManagerApprovalDate
    ? formatDate(selectedRow.ManagerApprovalDate)
    : managerApproval?.Date || "N/A";

  const managerApprovedAmount =
    selectedRow?.ApproverAmount ?? managerApproval?.Amount ?? "N/A";
  const managerApprovedBy = managerApproval?.Name || "N/A";
  const managerComments = selectedRow?.ApproverComments || "No Comments";

  const ceoApprovalDate = selectedRow?.CEOApprovalDate
    ? formatDate(selectedRow.CEOApprovalDate)
    : ceoApproval?.Date || "N/A";

  const ceoApprovedAmount =
    selectedRow?.FinalApprovedAmount ?? ceoApproval?.Amount ?? "N/A";

  const ceoApprovedBy =
    ceoApproval?.Name || selectedRow?.FinalApprovalByStringId || "N/A";

  const ceoComments =
    selectedRow?.FinalComments || ceoApproval?.Reason || "N/A";

  return {
    hasManagerApproval: !!managerApproval,
    hasCeoApproval: !!ceoApproval,
    managerApprovalDate,
    managerApprovedAmount,
    managerApprovedBy,
    managerComments,
    ceoApprovalDate,
    ceoApprovedAmount,
    ceoApprovedBy,
    ceoComments,
  };
};

export default useRequestApprovals;
