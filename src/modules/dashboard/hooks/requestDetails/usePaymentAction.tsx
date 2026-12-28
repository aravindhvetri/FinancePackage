/* eslint-disable @typescript-eslint/no-floating-promises */
import { constants } from "../../../../config/constants";
import { IPaymentActionProps } from "../../entities/types";
import { useMemo } from "react";

// Data and state layer for PaymentAction.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const usePaymentAction = ({ selectedRow }: IPaymentActionProps) => {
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

  const showPaymentAction =
    (selectedRow?.PaymentProcess === constants.PaymentProcess.Completed &&
      selectedRow?.FinanceTeamAction === constants.FinanceTeamAction.CancelPayment) ||
    (selectedRow?.PaymentProcess === constants.PaymentProcess.Inprogress &&
      selectedRow?.FinanceTeamAction === constants.FinanceTeamAction.OnHold);

  return {
    holdHistoryTableData,
    cancelHistoryTableData,
    showHoldTable,
    showCancelTable,
  };
};

export default usePaymentAction;
