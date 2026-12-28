/* eslint-disable @typescript-eslint/no-floating-promises */
import { constants } from "../../../../config/constants";
import { IRequestApprovalsProps } from "../../entities/types";
import { useState, useMemo } from "react";
import { formatDate } from "../../../../shared/utils/TimeFormat";

// Data and state layer for RequestApprovals.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const useRequestApprovals = ({ selectedRow }: IRequestApprovalsProps) => {
  const [showPaymentActionTables, setShowPaymentActionTables] = useState(false);

  const holdHistory = useMemo(() => {
    if (!selectedRow?.OnHoldPaymentReason) return [];

    try {
      return JSON.parse(selectedRow.OnHoldPaymentReason);
    } catch {
      return [];
    }
  }, [selectedRow]);

  const holdHistoryTableData = holdHistory.map((item: any) => ({
    Id: item.ID,
    Date: item.Date,
    Amount: "-",
    Reference: item.ID,
    Account: "-",
    Remarks: item.Reason,
  }));

  const cancelHistory = useMemo(() => {
    if (!selectedRow?.StopPaymentReason) return [];

    try {
      return JSON.parse(selectedRow.StopPaymentReason);
    } catch {
      return [];
    }
  }, [selectedRow]);

  const cancelHistoryTableData = cancelHistory.map((item: any) => ({
    Id: item.ID,
    Date: item.Date,
    Amount: "-",
    Reference: item.ID,
    Account: "-",
    Remarks: item.Reason,
  }));

  const showHoldTable =
    selectedRow?.PaymentProcess === constants.PaymentProcess.Inprogress &&
    selectedRow?.FinanceTeamAction === constants.FinanceTeamAction.OnHold;

  const showCancelTable =
    selectedRow?.PaymentProcess === constants.PaymentProcess.Completed &&
    selectedRow?.FinanceTeamAction === constants.FinanceTeamAction.CancelPayment;

  const ceoApproval = useMemo(() => {
    if (!selectedRow?.ApprovalHistory) return null;

    try {
      const history = JSON.parse(selectedRow.ApprovalHistory);

      // 👇 THIS is ceoApproval
      return history.find((h: any) => h.Position === "CEO") || history[0];
    } catch {
      return null;
    }
  }, [selectedRow]);

  const managerApproval = useMemo(() => {
    if (!selectedRow?.ApprovalHistory) return null;

    try {
      const history = JSON.parse(selectedRow.ApprovalHistory);

      // 👇 THIS is ceoApproval
      return history.find((h: any) => h.Position === "Manager") || history[0];
    } catch {
      return null;
    }
  }, [selectedRow]);

  const managerApprovalDate = selectedRow?.ManagerApprovalDate
    ? formatDate(selectedRow.ManagerApprovalDate)
    : "N/A";

  const managerApprovedAmount = selectedRow?.ApproverAmount ?? "N/A";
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

  const showPaymentAction =
    (selectedRow?.PaymentProcess === constants.PaymentProcess.Completed &&
      selectedRow?.FinanceTeamAction === constants.FinanceTeamAction.CancelPayment) ||
    (selectedRow?.PaymentProcess === constants.PaymentProcess.Inprogress &&
      selectedRow?.FinanceTeamAction === constants.FinanceTeamAction.OnHold);

  return {
    showPaymentActionTables,
    setShowPaymentActionTables,
    managerApprovalDate,
    managerApprovedAmount,
    managerApprovedBy,
    managerComments,
    ceoApprovalDate,
    ceoApprovedAmount,
    ceoApprovedBy,
    ceoComments,
    showPaymentAction,
  };
};

export default useRequestApprovals;
