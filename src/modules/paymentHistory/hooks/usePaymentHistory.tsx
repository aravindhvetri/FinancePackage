/* eslint-disable @typescript-eslint/no-floating-promises */
import {
  generateExcel,
  IExcelColumn,
} from "../../../shared/utils/generateExcel";
import { useToastNotifier } from "../../../context/ToastContext";
import { PAYMENT_HISTORY_EXPORT_NAME } from "../entities/constants";
import { constants } from "../../../config/constants";
import { IPaymentHistoryProps } from "../entities/types";
import { useState, useEffect } from "react";
import {
  setSearch as setSearchFilter,
  setMonth as setMonthFilter,
  setYear as setYearFilter,
  resetPaymentHistoryFilters,
} from "../../../redux/features/PaymentHistoryFilterSlice";
import { useFilterSetter, useModuleFilters } from "../../../shared/hooks/useModuleFilters";
import { IRequestPaymentData } from "../../../types/Types";
import { fetchPaymentRequests, fetchRequestPayment } from "../services/PaymentHistoryServices";
import {
  getCurrencySymbol,
  normalizeAmountSearch,
} from "../../../shared/utils/CommonUtils";

// Data and state layer for PaymentHistory.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const usePaymentHistory = (_props: IPaymentHistoryProps) => {
  const toast = useToastNotifier();
  const [mergedData, setMergedData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const today = new Date();

  const filters = useModuleFilters(
    (state) => state.PaymentHistoryFilter,
    resetPaymentHistoryFilters,
  );

  const selectedMonth = filters.month;
  const setSelectedMonth = useFilterSetter(setMonthFilter);
  const selectedYear = filters.year;
  const setSelectedYear = useFilterSetter(setYearFilter);
  const searchText = filters.search;
  const setSearchText = useFilterSetter(setSearchFilter);

  const [requestPaymentData, setRequestPaymentData] = useState<
    IRequestPaymentData[]
  >([]);

  const [expandedRows, setExpandedRows] = useState<any>(null);

  console.log("Merged data: ", mergedData);

  const monthOptions = constants.MonthOptions;

  const fetchCompletedMonthlyDashboard = async () => {
    setLoading(true);

    try {
      // 1. Fetch both SharePoint lists
      const paymentRes = await fetchPaymentRequests();
      const requestPayRes = await fetchRequestPayment();

      const paymentRequests = paymentRes.data || [];
      const requestPayments = requestPayRes.data || [];

      setRequestPaymentData(requestPayments);

      // 2. Filter completed requests for selected month and year
      const completedRequests = paymentRequests.filter(
        (pr) =>
          pr.PaymentCompletedMonth === selectedMonth &&
          pr.PaymentCompletedYear === selectedYear &&
          (pr.PaymentProcess === constants.PaymentProcess.Completed ||
            (pr.PaymentProcess as any)?.Value === "Completed"),
      );

      // 3. Create lookup map for completed requests
      const paymentRequestMap = new Map(
        completedRequests.map((pr) => [pr.Id, pr]),
      );

      const requestPaymentMap = new Map(
        requestPayments.map((rp) => [rp.Id, rp]),
      );

      // 4. Filter parent RequestPaymentDetails
      const parentPayments = requestPayments.filter((rp) =>
        paymentRequestMap.has(rp.RequestID),
      );

      // 5. Merge both lists
      const merged = parentPayments
        .map((parent) => {
          const children = requestPayments.filter(
            (rp) => rp.ParentReqPayID === parent.Id,
          );

          const pr = paymentRequestMap.get(parent.RequestID);

          if (!pr) return null;

          let paymentTo = "N/A";
          const paymentType = pr.PaymentType;

          if (
            paymentType !== "Employee benefits" &&
            paymentType !== "Reimbursement" &&
            paymentType !== "Freelancer Payment"
          ) {
            if (pr.VendorName?.VendorName) {
              paymentTo = pr.VendorName.VendorName;
            } else if (paymentType === "Salary") {
              paymentTo = pr.PersonName?.Title || "-";
            } else {
              paymentTo = "No selection";
            }
          } else if (
            paymentType === "Employee benefits" ||
            paymentType === "Reimbursement"
          ) {
            paymentTo = pr.PersonName?.Title || "-";
          } else if (paymentType === "Freelancer Payment") {
            paymentTo = pr.PaymentFor?.FreelancerName || "-";
          }

          // Calculate total paid amount
          const totalPaid = children.reduce(
            (sum, c) => sum + Number(c.Amount || 0),
            0,
          );

          // Calculate GST and taxable amount
          const cgst = Number(parent.CGSTAmount || 0);
          const sgst = Number(parent.SGST || 0);
          const igst = Number(parent.IGSTAmount || 0);

          const invoiceAmount = Number(pr.FinalApprovedAmount || 0);

          const totalGST = cgst + sgst + igst;

          const taxableAmount = invoiceAmount - totalGST;

          return {
            Id: parent.Id,
            PaymentCurrency: pr.PaymentCurrency,

            // Request date
            date: pr.Date ? new Date(pr.Date).toLocaleDateString("en-GB") : "",

            // Paid date
            paidDate:
              children.length === 1
                ? children[0].Date
                  ? new Date(children[0].Date).toLocaleDateString("en-GB")
                  : ""
                : children.length === 0
                  ? parent.Date
                    ? new Date(parent.Date).toLocaleDateString("en-GB")
                    : ""
                  : "-",

            // Account
            accountType:
              children.length === 1
                ? children[0].Account || "-"
                : children.length === 0
                  ? parent.Account || "-"
                  : "-",

            requestID: pr.RequestID,
            reqId: parent.RequestID,

            paymentType,
            paymentTo,

            personName: pr.PersonName?.Title || "-",
            personEmail: pr.PersonName?.EMail || "-",

            requestedBy: pr.Author?.Title || "-",

            month: pr.PaymentCompletedMonth,
            year: pr.PaymentCompletedYear,

            FinalApprovedAmount: invoiceAmount,
            invoiceAmount,
            taxableAmount,

            cgst,
            sgst,
            igst,

            tds: Number(parent.TDS || 0),
            otherDeductions: Number(parent.OtherDeductions || 0),
            totalPaid,

            // Child payment details
            children:
              children.length > 0
                ? children.map((child) => ({
                    date: child.Date
                      ? new Date(child.Date).toLocaleDateString("en-GB")
                      : "",
                    amount: Number(child.Amount || 0),
                    accountType: child.Account,
                    reference: child.Reference,
                    remarks: child.Remarks,
                  }))
                : [
                    {
                      date: parent.Date
                        ? new Date(parent.Date).toLocaleDateString("en-GB")
                        : "",
                      amount: Number(parent.Amount || 0),
                      accountType: parent.Account,
                      reference: parent.Reference,
                      remarks: parent.Remarks,
                    },
                  ],
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);

      // 6. Apply search filter
      let finalData = merged;

      if (searchText.trim()) {
        const currencies = Array.from(
          new Set(merged.map((item) => item.PaymentCurrency)),
        );

        // Normalize values before comparing
        const normalize = (value: any): string =>
          normalizeAmountSearch(value, currencies);

        const search = normalize(searchText);

        // Match text and numeric values
        const matchesSearch = (value: any): boolean => {
          if (value === null || value === undefined) {
            return false;
          }

          const normalizedValue = normalize(value);

          if (normalizedValue.includes(search)) {
            return true;
          }

          // Also match amounts when one has decimal places
          const searchNumber = Number(search);
          const valueNumber = Number(normalizedValue);

          if (search !== "" && !isNaN(searchNumber) && !isNaN(valueNumber)) {
            return searchNumber === valueNumber;
          }

          return false;
        };

        finalData = merged.filter((item) => {
          // Search child payment details
          const childMatch =
            item.children?.some((child: any) => {
              return (
                matchesSearch(child.date) ||
                matchesSearch(child.amount) ||
                matchesSearch(child.accountType) ||
                matchesSearch(child.reference) ||
                matchesSearch(child.remarks)
              );
            }) ?? false;

          return (
            // Main table columns
            matchesSearch(item.requestID) ||
            matchesSearch(item.reqId) ||
            matchesSearch(item.date) ||
            matchesSearch(item.paymentTo) ||
            matchesSearch(item.taxableAmount) ||
            matchesSearch(item.cgst) ||
            matchesSearch(item.sgst) ||
            matchesSearch(item.igst) ||
            matchesSearch(item.invoiceAmount) ||
            matchesSearch(item.tds) ||
            matchesSearch(item.otherDeductions) ||
            matchesSearch(item.totalPaid) ||
            matchesSearch(item.accountType) ||
            matchesSearch(item.paidDate) ||
            matchesSearch(item.requestedBy) ||
            // Additional searchable fields
            matchesSearch(item.paymentType) ||
            matchesSearch(item.personName) ||
            matchesSearch(item.personEmail) ||
            // Child payment details
            childMatch
          );
        });
      }

      // 7. Update table data
      setMergedData(finalData);
    } catch (error) {
      console.error("Error loading monthly completed dashboard", error);
    } finally {
      setLoading(false);
    }
  };

  // Each payment in one row; partial payments follow it as collapsible rows.
  const exportToExcel = (): void => {
    const exportRows = mergedData.flatMap((row) => {
      const isPartial = row.children?.length > 1;
      const single = row.children?.[0];
      const main = {
        isDetail: false,
        currency: row.PaymentCurrency,
        type: "Main Payment",
        requestId: row.requestID,
        date: isPartial ? "-" : row.date || "-",
        paymentTo: row.paymentTo,
        taxable: row.taxableAmount,
        cgst: row.cgst || "-",
        sgst: row.sgst || "-",
        igst: row.igst || "-",
        invoice: row.invoiceAmount,
        tds: row.tds || "-",
        otherDeductions: row.otherDeductions || "-",
        paid: row.totalPaid,
        account: isPartial ? "-" : row.accountType || "-",
        paidDate: row.paidDate || "-",
        reference: isPartial ? "-" : single?.reference || "-",
        remarks: isPartial ? "-" : single?.remarks || "-",
        requestedBy: row.personName,
      };
      if (!isPartial) return [main];

      const details = row.children.map((child: any) => ({
        isDetail: true,
        currency: row.PaymentCurrency,
        type: "   ↳ Partial Payment",
        requestId: "",
        date: "",
        paymentTo: "",
        taxable: "",
        cgst: "",
        sgst: "",
        igst: "",
        invoice: "",
        tds: "",
        otherDeductions: "",
        paid: child.amount,
        account: child.accountType || "-",
        paidDate: child.date || "-",
        reference: child.reference || "-",
        remarks: child.remarks || "-",
        requestedBy: "",
      }));
      return [main, ...details];
    });
    type ExportRow = (typeof exportRows)[number];
    const amount = (
      header: string,
      key: keyof ExportRow,
    ): IExcelColumn<ExportRow> => ({
      header,
      value: (row) => row[key] as string | number,
      type: "amount",
      hasTotal: true,
    });
    const monthName = monthOptions.find(
      (month) => month.value === selectedMonth,
    )?.label;

    generateExcel<ExportRow>({
      fileName: PAYMENT_HISTORY_EXPORT_NAME,
      title: "Payment History",
      subtitle: `${monthName} ${selectedYear}`,
      rows: exportRows,
      getSymbol: (row) => getCurrencySymbol(row.currency),
      isDetailRow: (row) => row.isDetail,
      columns: [
        { header: "Type", value: (row) => row.type },
        { header: "Request Id", value: (row) => row.requestId },
        { header: "Date", value: (row) => row.date, type: "date" },
        { header: "Payment To", value: (row) => row.paymentTo },
        amount("Taxable Amount", "taxable"),
        amount("CGST", "cgst"),
        amount("SGST", "sgst"),
        amount("IGST", "igst"),
        amount("Invoice Amount", "invoice"),
        amount("TDS", "tds"),
        amount("Other Deductions", "otherDeductions"),
        amount("Paid Amount", "paid"),
        { header: "Account", value: (row) => row.account },
        { header: "Paid Date", value: (row) => row.paidDate, type: "date" },
        { header: "Reference", value: (row) => row.reference },
        { header: "Remarks", value: (row) => row.remarks },
        { header: "Requested By", value: (row) => row.requestedBy },
      ],
    }).catch((error) => {
      console.error("Excel export failed:", error);
      toast.error("Failed to export Excel");
    });
  };

  const handleRefresh = async () => {
    // Reset filters to default values
    setSelectedMonth(today.getMonth() + 1);
    setSelectedYear(today.getFullYear());
    setSearchText("");

    // Collapse all expanded rows
    setExpandedRows(null);
  };

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    fetchCompletedMonthlyDashboard();
  }, [selectedMonth, selectedYear, searchText]);

  console.log("mergedDataaa", mergedData);

  return {
    mergedData,
    loading,
    today,
    selectedMonth,
    setSelectedMonth,
    selectedYear,
    setSelectedYear,
    searchText,
    setSearchText,
    requestPaymentData,
    expandedRows,
    setExpandedRows,
    monthOptions,
    exportToExcel,
    handleRefresh,
  };
};

export default usePaymentHistory;
