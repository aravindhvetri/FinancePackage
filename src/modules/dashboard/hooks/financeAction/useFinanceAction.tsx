/* eslint-disable @typescript-eslint/no-floating-promises */
import { constants } from "../../../../config/constants";
import { toTaxAmountInput, formatCurrency } from "../../utils/financeActionUtils";
import {
  IFinanceActionProps,
  IOnHoldHistory,
  IStopPaymentHistory,
} from "../../entities/types";
import { IRequestPaymentData, IAccountCategoryData } from "../../../../types/Types";
import { useState, useEffect } from "react";
import {
  fetchAccountChoices,
  fetchRequestPayment,
  updateRequest,
  updateRequestPaymentDetails,
  addNewRequestPaymentDetails,
} from "../../services/DashboardServices";
import { useToastNotifier } from "../../../../context/ToastContext";

// Data and state layer for FinanceAction.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const useFinanceAction = ({ selectedRow, onClose, refreshData }: IFinanceActionProps) => {
  const toast = useToastNotifier();
  const [holdDescription, setHoldDescription] = useState("");
  const [cancelDescription, setCancelDescription] = useState("");
  const [scheduleDate, setScheduleDate] = useState<Date | null>(null);
  const [onHoldHistory, setOnHoldHistory] = useState<IOnHoldHistory[]>([]);
  const [showRightSection, setShowRightSection] = useState(false);

  const [stopPaymentHistory, setStopPaymentHistory] = useState<
    IStopPaymentHistory[]
  >([]);

  const [checked, setChecked] = useState(false);
  const [tds, setTds] = useState("");
  const [otherDeduction, setOtherDeduction] = useState("");
  const [finalPayment, setFinalPayment] = useState<number>(0);
  const [invoice, setInvoice] = useState(selectedRow?.InvoiceNumber ?? "");
  const [igst, setIgst] = useState("");
  const [cgst, setCgst] = useState("");
  const [sgst, setSgst] = useState("");
  const [paidAmount, setPaidAmount] = useState("");
  const [reference, setReference] = useState("");
  const [remarks, setRemarks] = useState("");
  const [accounts, setAccounts] = useState<IAccountCategoryData[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<any>(null);
  const [previousAmount, setPreviousAmount] = useState(0);
  const [balanceAmount, setBalanceAmount] = useState(0);
  const [isRightEnabled, setIsRightEnabled] = useState(false);

  const [currentPaymentItem, setCurrentPaymentItem] =
    useState<IRequestPaymentData | null>(null);

  const [isEditMode, setIsEditMode] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);

  useEffect(() => {
    const loadAccountCategories = async () => {
      const { data, error } = await fetchAccountChoices();
      if (data) {
        setAccounts(data);
      } else {
        toast.error("Failed to load roles");
      }
    };
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadAccountCategories();
  }, []);

  useEffect(() => {
    if (!selectedRow?.OnHoldPaymentReason) {
      setOnHoldHistory([]);
      return;
    }

    try {
      const history = JSON.parse(selectedRow.OnHoldPaymentReason);
      setOnHoldHistory(history);
    } catch (err) {
      console.error("Invalid OnHoldPaymentReason JSON");
      setOnHoldHistory([]);
    }
  }, [selectedRow]);

  const handleOnHold = async () => {
    if (!holdDescription) {
      toast.warn("Please enter the reason for holding the payment.");
      return;
    }

    try {
      // Copy old history
      const history = [...onHoldHistory];

      // Get next ID
      const lastId =
        history.length > 0 ? Math.max(...history.map((h) => h.ID)) : 0;

      // Add new reason
      history.push({
        Reason: holdDescription,
        Date: new Date().toLocaleDateString("en-GB"),
        ID: lastId + 1,
      });

      // Convert to JSON
      const historyJson = JSON.stringify(history);

      // Update SharePoint
      await updateRequest(selectedRow.ID, {
        FinanceTeamAction: constants.FinanceTeamAction.OnHold,
        IsScheduled: false,
        PaymentScheduledDate: null,
        OnHoldPaymentReason: historyJson,
      });

      toast.success("Request updated successfully");
      await refreshData();
      onClose();
    } catch (error) {
      console.error(error);
    }
  };

  ////////////////////////////////////////////////////

  useEffect(() => {
    if (!selectedRow?.StopPaymentReason) {
      setStopPaymentHistory([]);
      return;
    }

    try {
      const parsedHistory = JSON.parse(selectedRow.StopPaymentReason);
      setStopPaymentHistory(parsedHistory);
    } catch (error) {
      console.error("Invalid StopPaymentReason JSON");
      setStopPaymentHistory([]);
    }
  }, [selectedRow]);

  const handleCancelPayment = async () => {
    if (!cancelDescription) {
      toast.warn("Please enter the reason for canceling the payment.");
      return;
    }

    try {
      const history = [...stopPaymentHistory];

      const lastId =
        history.length > 0 ? Math.max(...history.map((h) => h.ID)) : 0;

      history.push({
        Reason: cancelDescription,
        Date: new Date().toLocaleDateString("en-GB"),
        ID: lastId + 1,
      });

      const historyJson = JSON.stringify(history);

      await updateRequest(selectedRow.ID, {
        FinanceTeamAction: constants.FinanceTeamAction.CancelPayment,
        PaymentProcess: constants.PaymentProcess.Completed,
        StopPaymentReason: historyJson,
        IsScheduled: false,
      });

      toast.success("Request updated successfully");
      await refreshData();
      onClose();
    } catch (error) {
      console.error("Error cancelling payment:", error);
    }
  };

  ////////////////////////////////////////////////////////////

  const handleSchedulePayment = async () => {
    // Validation 1: Empty date
    if (!scheduleDate) {
      toast.warn("Please select the schedule date before submit.");
      return;
    }

    // Validation 2: Past date
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (scheduleDate < today) {
      toast.error("You cannot select a past date. Please choose a valid date.");
      return;
    }

    try {
      await updateRequest(selectedRow.ID, {
        FinanceTeamAction: constants.FinanceTeamAction.SchedulePayment,
        PaymentScheduledDate: scheduleDate,
        IsScheduled: true,
      });

      toast.success("Request updated successfully");
      await refreshData();
      onClose();
    } catch (error) {
      console.error("Error scheduling payment:", error);
    }
  };

  const handleUpdate = async () => {
    const finalApproved = Number(selectedRow?.FinalApprovedAmount || 0);

    const tdsVal = Number(tds || 0);
    const otherVal = Number(otherDeduction || 0);

    const igstVal = Number(igst || 0);
    const cgstVal = Number(cgst || 0);
    const sgstVal = Number(sgst || 0);
    const igstToSave = igst.trim() ? igstVal : null;
    const cgstToSave = cgst.trim() ? cgstVal : null;
    const sgstToSave = sgst.trim() ? sgstVal : null;

    const finalAmount = finalApproved - tdsVal - otherVal;

    // validations
    if (finalAmount <= 0) {
      toast.warn("Please enter valid amounts");
      return;
    }

    if (checked && igstVal <= 0 && cgstVal <= 0 && sgstVal <= 0) {
      toast.warn("Please enter IGST Amount");
      return;
    }

    if (cgstVal > 0 && sgstVal <= 0) {
      toast.warn("Please enter SGST Amount");
      return;
    }

    if (sgstVal > 0 && cgstVal <= 0) {
      toast.warn("Please enter CGST Amount");
      return;
    }

    if (igstVal > 0 && (cgstVal > 0 || sgstVal > 0)) {
      toast.warn("Enter either IGST OR CGST + SGST");
      return;
    }

    try {
      // fetch previous payments
      const response = await fetchRequestPayment();

      const previousPayments =
        response.data?.filter(
          (item) => item.ParentReqPayID === currentPaymentItem?.ID,
        ) || [];

      const alreadyPaidAmount = previousPayments.reduce(
        (acc, curr) => acc + (curr.Amount || 0),
        0,
      );

      if (alreadyPaidAmount > finalAmount) {
        toast.error("Already paid more than final amount");
        return;
      }

      // CASE 1: UPDATE existing finance record
      // if (currentPaymentItem?.ID) {
      console.log("currentPaymentItem before update:", currentPaymentItem);
      if (currentPaymentItem && !currentPaymentItem.ParentReqPayID) {
        await updateRequestPaymentDetails(currentPaymentItem.ID, {
          // AprvdAmount: finalApproved,
          AprvdAmount: Number(selectedRow.FinalApprovedAmount),
          //FinalAmount: finalAmount,
          TDS: tdsVal,
          OtherDeductions: otherVal,
          GSTIN: checked,
          IGSTAmount: igstToSave,
          CGSTAmount: cgstToSave,
          SGST: sgstToSave,
          InvoiceNumber: invoice,
          RequestID: selectedRow.ID,
        });
      }
      // CASE 2: CREATE new finance record
      else {
        await addNewRequestPaymentDetails({
          AprvdAmount: Number(selectedRow.FinalApprovedAmount),
          RequestID: selectedRow.ID,
          //FinalAmount: finalAmount,
          TDS: tdsVal,
          OtherDeductions: otherVal,
          GSTIN: checked,
          IGSTAmount: igstToSave,
          CGSTAmount: cgstToSave,
          SGST: sgstToSave,
          InvoiceNumber: invoice,
        });
      }

      // update invoice in main request list if changed
      if (selectedRow.InvoiceNumber !== invoice || !selectedRow.InvoiceNumber) {
        await updateRequest(selectedRow.ID, {
          InvoiceNumber: invoice,
          InvoiceNotApplicable: invoice ? false : true,
        });
      }

      // check if fully paid
      const balance = finalAmount - alreadyPaidAmount;

      if (balance === 0) {
        await updateRequest(selectedRow.ID, {
          PaymentProcess: constants.PaymentProcess.Completed,
          PaymentCompletedDate: new Date(),
          FinanceTeamAction: constants.FinanceTeamAction.ProceedPayment,
          IsScheduled: false,
        });
      }

      toast.success("Updated successfully");

      const refreshed = await fetchRequestPayment();

      if (refreshed.data) {
        const updatedFinanceRow = refreshed.data.find(
          (item) => item.RequestID === selectedRow.ID && !item.ParentReqPayID,
        );

        setCurrentPaymentItem(updatedFinanceRow ?? null);

        const previousPayments = refreshed.data.filter(
          (item) => item.ParentReqPayID === updatedFinanceRow?.ID,
        );

        const totalPreviousAmount = previousPayments.reduce(
          (acc, curr) => acc + Number(curr.Amount || 0),
          0,
        );

        setPreviousAmount(totalPreviousAmount);

        const baseAmount =
          updatedFinanceRow?.FinalAmount ??
          selectedRow.FinalApprovedAmount ??
          0;

        setBalanceAmount(baseAmount - totalPreviousAmount);
      }

      // enable right container automatically
      setIsEditMode(false);
      setIsRightEnabled(true);
      setShowRightSection(true);
      setIsNewRecord(false);
    } catch (error) {
      console.error(error);
      toast.error("Update failed");
    }
  };

  const handleProceedPayment = async () => {
    const amount = Number(paidAmount || 0);

    if (!scheduleDate) {
      toast.warn("Please select date");
      return;
    }

    if (!amount || amount <= 0) {
      toast.warn("Please enter valid amount");
      return;
    }

    if (amount > balanceAmount) {
      toast.warn("Amount is greater than Approved Amount");
      return;
    }

    if (!selectedAccount) {
      toast.warn("Please select account");
      return;
    }

    try {
      if (!currentPaymentItem?.ID) {
        toast.error("Payment header record missing");
        return;
      }

      // STEP 1 — Insert payment record
      await addNewRequestPaymentDetails({
        Date: scheduleDate,
        Amount: amount,
        Reference: reference,
        Remarks: remarks,
        ParentReqPayID: currentPaymentItem.ID,
        //AccountId: selectedAccount.ID
        Account: selectedAccount?.name,
      });

      toast.success("Payment Details added successfully");

      // STEP 2 — Refresh SharePoint dataset
      const refreshed = await fetchRequestPayment();

      if (refreshed.data) {
        const updatedFinanceRow = refreshed.data.find(
          (item) => item.RequestID === selectedRow.ID && !item.ParentReqPayID,
        );

        const previousPayments = refreshed.data.filter(
          (item) => item.ParentReqPayID === updatedFinanceRow?.ID,
        );

        const totalPaid = previousPayments.reduce(
          (acc, curr) => acc + Number(curr.Amount || 0),
          0,
        );

        const finalAmount =
          updatedFinanceRow?.FinalAmount ??
          selectedRow.FinalApprovedAmount ??
          0;

        // STEP 3 — Update balance UI
        setPreviousAmount(totalPaid);
        setBalanceAmount(finalAmount - totalPaid);

        // STEP 4 — Only mark completed if fully paid
        if (finalAmount - totalPaid <= 0) {
          await updateRequest(selectedRow.ID, {
            PaymentProcess: constants.PaymentProcess.Completed,
            PaymentCompletedDate: new Date(),
            PaymentCompletedMonth: new Date().getMonth() + 1,
            PaymentCompletedYear: new Date().getFullYear(),
            IsScheduled: false,
            FinanceTeamAction: constants.FinanceTeamAction.ProceedPayment,
          });
        }
      }

      // STEP 5 — Reset form
      setPaidAmount("");
      setReference("");
      setRemarks("");
      setScheduleDate(null);
      await refreshData();
      onClose();
    } catch (error) {
      console.error(error);
      //toast.error("Failed to process payment");
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setInvoice(selectedRow?.InvoiceNumber ?? "");
      setIgst("");
      setCgst("");
      setSgst("");
      const response = await fetchRequestPayment();

      if (response.error || !response.data) return;

      const allPayments = response.data;

      const paymentItem = allPayments.find(
        (item) => item.RequestID === selectedRow.ID && !item.ParentReqPayID,
      );

      setInvoice(
        paymentItem?.InvoiceNumber ?? selectedRow?.InvoiceNumber ?? "",
      );
      setCurrentPaymentItem(paymentItem ?? null);

      let balance = 0;
      let totalPreviousAmount = 0;

      if (paymentItem) {
        const previousPayments = allPayments.filter(
          (item) => item.ParentReqPayID === paymentItem.ID,
        );

        totalPreviousAmount = previousPayments.reduce(
          (acc, curr) => acc + Number(curr.Amount || 0),
          0,
        );

        //balance = Number(paymentItem.FinalAmount || 0) - totalPreviousAmount;
        const baseAmount =
          paymentItem?.FinalAmount ?? selectedRow?.FinalApprovedAmount ?? 0;

        balance = baseAmount - totalPreviousAmount;
      }

      setPreviousAmount(Number(totalPreviousAmount.toFixed(2)));
      setBalanceAmount(Number(balance.toFixed(2)));

      // preserve your panel logic
      if (paymentItem?.ID) {
        setIsRightEnabled(true);
        setIsNewRecord(false);
        setIsEditMode(false);
        setShowRightSection(true);
      } else {
        setIsRightEnabled(false);
        setShowRightSection(false);
        setIsNewRecord(true);
        setIsEditMode(true);
      }
    };

    if (selectedRow) {
      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      loadData();
    }
  }, [selectedRow]);

  useEffect(() => {
    const total = Number(selectedRow?.FinalApprovedAmount || 0);
    const tdsVal = Number(tds || 0);
    const otherVal = Number(otherDeduction || 0);

    const result = total - tdsVal - otherVal;

    setFinalPayment(result > 0 ? result : 0);
  }, [tds, otherDeduction, selectedRow]);

  useEffect(() => {
    if (!currentPaymentItem && !selectedRow) return;

    const gstValue = currentPaymentItem?.GSTIN ?? selectedRow?.GSTIN ?? false;

    setChecked(gstValue);
  }, [currentPaymentItem, selectedRow]);



  const hasIgstAmount = (currentPaymentItem?.IGSTAmount ?? 0) > 0;

  const igstValue = hasIgstAmount
    ? formatCurrency(currentPaymentItem?.IGSTAmount ?? 0)
    : "";

  const cgstValue =
    !hasIgstAmount && (currentPaymentItem?.CGSTAmount ?? 0) > 0
      ? formatCurrency(currentPaymentItem?.CGSTAmount ?? 0)
      : "";

  const sgstValue = !hasIgstAmount
    ? (currentPaymentItem?.SGST ?? 0) > 0
      ? formatCurrency(currentPaymentItem?.SGST ?? 0)
      : ""
    : "";

  const restoreOriginalValues = () => {
    if (!currentPaymentItem) return;

    setTds(
      Number(currentPaymentItem.TDS) === 0
        ? ""
        : String(currentPaymentItem.TDS ?? ""),
    );
    setOtherDeduction(
      Number(currentPaymentItem.OtherDeductions) === 0
        ? ""
        : String(currentPaymentItem.OtherDeductions ?? ""),
    );
    setInvoice(currentPaymentItem.InvoiceNumber ?? "");
    setIgst(toTaxAmountInput(currentPaymentItem.IGSTAmount));
    setCgst(toTaxAmountInput(currentPaymentItem.CGSTAmount));
    setSgst(toTaxAmountInput(currentPaymentItem.SGST));
    setChecked(currentPaymentItem.GSTIN ?? false);
  };

  useEffect(() => {
    if (currentPaymentItem) {
      setTds(
        Number(currentPaymentItem.TDS) === 0
          ? ""
          : String(currentPaymentItem.TDS ?? ""),
      );
      setOtherDeduction(
        Number(currentPaymentItem.OtherDeductions) === 0
          ? ""
          : String(currentPaymentItem.OtherDeductions ?? ""),
      );
    }
  }, [currentPaymentItem]);

  return {
    holdDescription,
    setHoldDescription,
    cancelDescription,
    setCancelDescription,
    scheduleDate,
    setScheduleDate,
    onHoldHistory,
    showRightSection,
    setShowRightSection,
    stopPaymentHistory,
    checked,
    setChecked,
    tds,
    setTds,
    otherDeduction,
    setOtherDeduction,
    finalPayment,
    invoice,
    setInvoice,
    igst,
    setIgst,
    cgst,
    setCgst,
    sgst,
    setSgst,
    paidAmount,
    setPaidAmount,
    reference,
    setReference,
    remarks,
    setRemarks,
    accounts,
    selectedAccount,
    setSelectedAccount,
    balanceAmount,
    isRightEnabled,
    currentPaymentItem,
    isEditMode,
    setIsEditMode,
    isNewRecord,
    handleOnHold,
    handleCancelPayment,
    handleSchedulePayment,
    handleUpdate,
    handleProceedPayment,
    formatCurrency,
    igstValue,
    cgstValue,
    sgstValue,
    restoreOriginalValues,
  };
};

export default useFinanceAction;
