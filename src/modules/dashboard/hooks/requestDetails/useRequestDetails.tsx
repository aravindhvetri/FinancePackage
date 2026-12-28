/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import { constants } from "../../../../config/constants";
import { IRequestDetailsProps } from "../../entities/types";
import { useState } from "react";
import { deleteMyRequest } from "../../services/DashboardServices";
import { useToastNotifier } from "../../../../context/ToastContext";

// Data and state layer for RequestDetails.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const useRequestDetails = ({ selectedRow, onClose, onCloneRequest }: IRequestDetailsProps) => {
  const toast = useToastNotifier();
  const [activeEditTab, setActiveEditTab] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [showHistoryPopup, setShowHistoryPopup] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const showPaymentAction =
    (selectedRow?.PaymentProcess === constants.PaymentProcess.Completed &&
      selectedRow?.FinanceTeamAction === constants.FinanceTeamAction.CancelPayment) ||
    (selectedRow?.PaymentProcess === constants.PaymentProcess.Inprogress &&
      selectedRow?.FinanceTeamAction === constants.FinanceTeamAction.OnHold);

  const editTabs = [
    { id: 0, label: "Info" },
    { id: 1, label: "Attachments" },
    { id: 2, label: "Approvals" },
    { id: 3, label: "Payments" },
    ...(showPaymentAction ? [{ id: 4, label: "Payment Action" }] : []),
  ];

  const approvalHistoryData = React.useMemo(() => {
    if (!selectedRow?.ApprovalHistory) return [];

    try {
      return JSON.parse(selectedRow.ApprovalHistory);
    } catch {
      return [];
    }
  }, [selectedRow]);

  const approvalHistoryTableData = approvalHistoryData.map(
    (item: any, index: number) => ({
      Id: item.ID ?? index,
      Name: item.Name,
      Email: item.Email,
      Position: item.Position,
      Status: item.Status,
      Amount: item.Amount,
      Reason: item.Reason,
      Date: item.Date,
    }),
  );

  const handleDeleteRequest = async () => {
    if (!selectedRow?.Id) {
      toast.error("Invalid request");
      return;
    }

    const { data, error } = await deleteMyRequest(selectedRow.Id);

    if (data) {
      toast.success("Request deleted successfully");

      setShowDeleteConfirm(false);

      onClose(); // close Edit modal

      // optional: refresh dashboard data
      window.location.reload();
    } else {
      toast.error("Failed to delete request");
      console.error(error);
    }
  };

  const handleCloneRequest = () => {
    onClose(); // close Edit modal first

    // open AddRequest modal with selectedRow
    onCloneRequest?.(selectedRow);
  };

  return {
    activeEditTab,
    setActiveEditTab,
    isEditing,
    setIsEditing,
    showHistoryPopup,
    setShowHistoryPopup,
    showDeleteConfirm,
    setShowDeleteConfirm,
    editTabs,
    approvalHistoryTableData,
    handleDeleteRequest,
    handleCloneRequest,
  };
};

export default useRequestDetails;
