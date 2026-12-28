/* eslint-disable @typescript-eslint/no-floating-promises */
import { generateExcel } from "../../../shared/utils/generateExcel";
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
  formatCurrency,
  normalizeAmountSearch,
} from "../../../shared/utils/CommonUtils";

// Data and state layer for PaymentHistory.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const usePaymentHistory = (_props: IPaymentHistoryProps) => {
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

  const exportToExcel = () => {
    const exportData: any[] = [];

    mergedData.forEach((row) => {
      const isPartialPayment = row.children?.length > 1;

      // 🔷 Parent Row
      exportData.push({
        Type: "Main Payment",
        "Request Id": row.requestID,
        Date: isPartialPayment ? "-" : row.date || "-",
        "Payment To": row.paymentTo,
        "Taxable Amount": formatCurrency(row.FinalApprovedAmount, row.PaymentCurrency),
        CGST: formatCurrency(row.cgst, row.PaymentCurrency),
        SGST: formatCurrency(row.sgst, row.PaymentCurrency),
        IGST: formatCurrency(row.igst, row.PaymentCurrency),
        "Invoice Amount": formatCurrency(row.FinalApprovedAmount, row.PaymentCurrency),
        TDS: formatCurrency(row.tds, row.PaymentCurrency),
        "Other Deductions": formatCurrency(row.otherDeductions, row.PaymentCurrency),
        "Paid Amount": formatCurrency(row.totalPaid, row.PaymentCurrency),
        Account: isPartialPayment ? "-" : row.accountType || "-",
        "Paid Date": isPartialPayment ? "-" : row.date || "-",
        "Requested By": row.personName,
      });

      // 🔶 Child rows (Partial payments)
      if (isPartialPayment) {
        row.children.forEach((child: any, index: number) => {
          exportData.push({
            Type: "   ↳ Partial Payment",
            "Request Id": "",
            Date: child.date,
            "Payment To": "",
            "Taxable Amount": "",
            CGST: "",
            SGST: "",
            IGST: "",
            "Invoice Amount": "",
            TDS: "",
            "Other Deductions": "",
            "Paid Amount": formatCurrency(child.amount, row.PaymentCurrency),
            Account: child.accountType,
            "Paid Date": child.date,
            "Requested By": "",
          });
        });
      }
    });

    generateExcel(exportData, PAYMENT_HISTORY_EXPORT_NAME, [
      { wch: 18 },
      { wch: 15 },
      { wch: 12 },
      { wch: 22 },
      { wch: 18 },
      { wch: 10 },
      { wch: 10 },
      { wch: 10 },
      { wch: 18 },
      { wch: 8 },
      { wch: 8 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 20 },
    ]);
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
